import { authClient } from "./authClient";
import type { CartItem } from "../features/cart/cartSlice";

export type SavedOrder = {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  deliveryAddress: string;
  paymentMethod: string;
  items: { id: string; name: string; price: number; quantity: number }[];
};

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
) {
  return authorizedFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      items: items.map(({ id, quantity }) => ({ id, quantity })),
      deliveryAddress,
      paymentChoice,
    }),
  }) as Promise<{ order: Omit<SavedOrder, "items"> }>;
}

export async function getOrders() {
  return authorizedFetch("/api/orders") as Promise<{ orders: SavedOrder[] }>;
}
