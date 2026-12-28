import { authClient } from "./authClient";
import type { CartItem } from "../features/cart/cartSlice";

type OrderCustomization = {
  side?: string;
  drink?: string;
  extras?: string[];
  removedIngredients?: string[];
};

export type SavedOrder = {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  deliveryAddress: string;
  paymentMethod: string;
  items: { 
           id: string; 
           name: string; 
           price: number; 
           quantity: number;
           customization?: OrderCustomization; 
 }[];
}

async function authorizedFetch(path: string, init?: RequestInit) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Could not check your sign-in.");
  const token = data?.session?.token;
  if (!token) throw new Error("Please sign in before placing or viewing orders.");

  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "The request could not be completed.");
  return result;
 }

export async function placeOrder(
  items: CartItem[],
  deliveryAddress: string,
  paymentChoice: "demo-card" | "cash",
  deliveryLocation: { latitude: number; longitude: number } | null = null,
) {
  return authorizedFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      items: items.map(({ id, quantity, customization }) => ({ id, quantity, customization })),
      deliveryAddress,
      deliveryLocation,
      paymentChoice,
    }),
  }) as Promise<{ order: Omit<SavedOrder, "items"> }>;
}

export async function getOrders() {
  return authorizedFetch("/api/orders") as Promise<{ orders: SavedOrder[] }>;
}
