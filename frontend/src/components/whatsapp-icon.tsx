import { MessageCircle } from "lucide-react";

// lucide has no brand icons; a chat bubble keeps the stroke style consistent (brief: lucide only, no emoji).
export function WhatsAppIcon({ className }: { className?: string }) {
  return <MessageCircle className={className} aria-hidden="true" />;
}
