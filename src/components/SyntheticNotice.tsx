import { Flask, ShieldCheck } from '@phosphor-icons/react';

export function SyntheticNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] ${compact ? 'rounded-full px-3 py-2 text-xs' : 'rounded-2xl px-4 py-3 text-sm'}`}>
      {compact ? <Flask size={16} className="shrink-0 text-[var(--accent-strong)]" /> : <ShieldCheck size={20} weight="fill" className="shrink-0 text-[var(--accent-strong)]" />}
      <span><strong className="font-semibold text-[var(--text)]">Synthetic demonstration.</strong> No real personnel or operational records.</span>
    </div>
  );
}
