import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function whatsappUrl(phone: string) {
    const digits = phone.replace(/\D/g, "")
    const local = !phone.trim().startsWith("+") && digits.length === 10
    return `https://wa.me/${local ? "91" : ""}${digits}`
}
