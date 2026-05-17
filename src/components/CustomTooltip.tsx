import { fCurrency } from "@/lib/format";

export default function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{name: string; value: number; color: string}>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-xl text-xs" style={{ background: '#1A1D24', border: '1px solid rgba(198,161,91,0.2)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
      <p className="font-semibold text-ivory mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' && p.name.includes('Revenue') ? fCurrency(p.value) : p.value}</p>
      ))}
    </div>
  );
}
