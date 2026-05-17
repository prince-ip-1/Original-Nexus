import { fPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp } from "lucide-react";
import Skeleton from "@/components/Skeleton";

// ── Stat Card ──────────────────────────────────────────────────────────── */
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  change: number;
  loading: boolean;
  accent?: string;
}


const GOLD = '#C6A15B';
// const OLIVE = '#6E7A5A';
const MUTED = 'rgba(229,211,179,0.45)';


export default function StatCard({ icon, label, value, change, loading, accent = GOLD }: StatCardProps) {
  const up = change >= 0;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="p-2.5 rounded-xl" style={{ background: accent + '18', border: `1px solid ${accent}28` }}>
          {icon}
        </div>
        {!loading && (
          <span className={cn('flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg',
            up ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'
          )}>
            {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {fPercent(change)}
          </span>
        )}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-8 w-24 mb-1" />
          <Skeleton className="h-4 w-32" />
        </>
      ) : (
        <>
          <p className="text-3xl font-black text-ivory mb-0.5" style={{ fontFamily: 'Outfit,sans-serif' }}>{value}</p>
          <p className="text-xs" style={{ color: MUTED }}>{label}</p>
        </>
      )}
    </div>
  );
}