import { MessageCircle } from "lucide-react"
import { whatsappUrl } from "@/lib/utils"

export function WhatsAppButton({ phone }: { phone: string }) {
    return (
        <a href={whatsappUrl(phone)} target="_blank" rel="noopener noreferrer"
            aria-label="Open WhatsApp" className="inline-flex p-2 rounded-lg text-emerald-600 hover:bg-emerald-500/10">
            <MessageCircle className="h-4 w-4" />
        </a>
    )
}
