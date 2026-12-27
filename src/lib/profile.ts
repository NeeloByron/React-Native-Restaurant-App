import { authClient } from "./authClient";

export type CustomerProfile = {
  firstName: string;
  surname: string;
  phone: string;
  deliveryAddress: string;

  // optional map coordinates for the delivery address.
  deliveryLocation?: {
    latitude: number;
    longtitude: number;
  } | null;

  demoCardBrand: "Visa" | "Mastercard";
  demoCardLast4: string;
  demoCardExpiryMonth: number;
  demoCardExpiryYear: number;
};

async function profileRequest(path: string, init?: RequestInit) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Could not check your sign-in.");
  const token = data?.session?.token;
  if (!token) throw new Error("Please sign in to view or update your profile.");

  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Could not update your profile.");
  return result;
}

export async function getProfile() {
  return profileRequest("/api/profile") as Promise<{ profile: CustomerProfile | null }>;
}

export async function saveProfile(profile: CustomerProfile) {
  return profileRequest("/api/profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  }) as Promise<{ profile: CustomerProfile }>;
}
