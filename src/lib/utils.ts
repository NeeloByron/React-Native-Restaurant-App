import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Combine NativeWind classes and resolve conflicting styles.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}