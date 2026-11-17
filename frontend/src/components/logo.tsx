import { MapPin } from "lucide-react";
import { site } from "@/lib/site";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-sea text-white">
        <MapPin className="size-5" aria-hidden="true" />
      </span>
      <span
        className={`text-lg font-extrabold tracking-tight ${inverted ? "text-white" : "text-ink"}`}
      >
        {site.name}
      </span>
    </span>
  );
}
