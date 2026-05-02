import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Camera, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ScanDialogProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

export function ScanDialog({ open, onOpenChange }: ScanDialogProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"scanning" | "result">("scanning");

  useEffect(() => {
    if (!open) {
      setProgress(0);
      setPhase("scanning");
      return;
    }
    setProgress(0);
    setPhase("scanning");
    const start = Date.now();
    const duration = 2000;
    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase("result");
      }
    };
    let rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-auto rounded-2xl" data-testid="dialog-scan">
        <DialogHeader>
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 mx-auto mb-3 relative">
            {phase === "scanning" ? (
              <>
                <Camera className="w-6 h-6 text-primary" />
                <motion.div
                  className="absolute inset-0 rounded-2xl border-2 border-primary/40"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                />
              </>
            ) : (
              <Sparkles className="w-6 h-6 text-primary" />
            )}
          </div>
          <DialogTitle className="text-center">
            {phase === "scanning" ? "Scanning..." : "AI Vision Beta"}
          </DialogTitle>
          <DialogDescription className="text-center text-sm">
            {phase === "scanning"
              ? "Reading sticker text and pricing..."
              : "AI Vision beta coming soon. Please enter the deal manually for now."}
          </DialogDescription>
        </DialogHeader>

        {phase === "scanning" && (
          <div className="px-1 pt-2">
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-emerald-400"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear" }}
                data-testid="scan-progress-bar"
              />
            </div>
            <p className="text-center text-[11px] font-medium text-muted-foreground mt-2 tabular-nums" data-testid="scan-progress-text">
              {progress}%
            </p>
          </div>
        )}

        {phase === "result" && (
          <div className="flex flex-col gap-2 pt-2">
            <Link href="/add">
              <Button className="w-full" onClick={() => onOpenChange(false)} data-testid="button-scan-to-manual">
                Enter Deal Manually
              </Button>
            </Link>
            <Button variant="ghost" className="w-full" onClick={() => onOpenChange(false)} data-testid="button-scan-cancel">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
