import { Flame, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { Deal } from "@/types/deal";

interface HotSpotProps {
  deals: Deal[];
}

export function HotSpot({ deals }: HotSpotProps) {
  const counts: Record<string, number> = {};
  for (const d of deals) {
    if (d.soldOut) continue;
    counts[d.neighborhood] = (counts[d.neighborhood] ?? 0) + 1;
  }

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;

  const [topNeighborhood, topCount] = entries[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-2xl border border-orange-200/60 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-3.5 shadow-sm"
      data-testid="hotspot-banner"
    >
      <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-orange-200/30 blur-2xl" />
      <div className="relative flex items-center gap-3">
        <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 shadow-md">
          <Flame className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-700/80 mb-0.5">
            Hot Neighborhood Right Now
          </p>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-orange-700 flex-shrink-0" />
            <span className="font-bold text-[15px] text-foreground truncate" data-testid="text-hotspot-name">
              {topNeighborhood}
            </span>
            <span className="text-xs text-muted-foreground flex-shrink-0">
              · {topCount} active {topCount === 1 ? "deal" : "deals"}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
