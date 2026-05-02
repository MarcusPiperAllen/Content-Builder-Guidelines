import { Link } from "wouter";
import { Leaf, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-border/60"
      style={{
        background: "rgba(255,255,255,0.82)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <div className="max-w-2xl mx-auto flex items-center justify-between px-4 h-14">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
            <Leaf className="w-4 h-4 text-primary" />
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-foreground">
            WasteNot <span className="text-primary">Alexandria</span>
          </span>
        </Link>
        <Link href="/add">
          <Button size="sm" className="h-8 gap-1.5 px-3 text-xs font-medium" data-testid="button-add-deal-nav">
            <Plus className="w-3.5 h-3.5" />
            Add Deal
          </Button>
        </Link>
      </div>
    </header>
  );
}
