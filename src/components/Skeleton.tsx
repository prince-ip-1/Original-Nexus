import { cn } from "@/lib/utils";

// ── Skeleton ────────────────────────────────────────────────────────────── */
export default function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />;
}