import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSerial(serialNumber?: number, fallback = 1): string {
  const n = serialNumber ?? fallback;
  return `#${String(n).padStart(6, "0")}`;
}
