import { MapPin } from "lucide-react";
import { site } from "@/lib/site";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-display text-[22px] leading-none font-semibold tracking-tight whitespace-nowrap ${
        inverted ? "text-white" : "text-ink"
      }`}
    >
      <MapPin
        className={`size-5 shrink-0 ${inverted ? "text-wheat" : "text-leaf"}`}
        strokeWidth={2.25}
        aria-hidden="true"
      />
      {site.name}
    </span>
  );
}
