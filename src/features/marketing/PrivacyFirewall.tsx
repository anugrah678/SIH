import { ArrowDown, ArrowRight, BellSimpleRinging, Buildings, LockKey, ShieldChevron, UsersThree } from '@phosphor-icons/react';

const safeguards = [
  ['Minimum cohort thresholds', 'Small groups are suppressed before analysis.'],
  ['Aggregate command views', 'Officers see trends and unit context only.'],
  ['Human authorization', 'Every response remains a welfare decision.'],
  ['Auditable access', 'Sensitive actions are role-scoped and reviewable.'],
];

export function PrivacyFirewall() {
  return (
    <section id="privacy" className="px-4 py-28 sm:px-6 md:py-36 lg:px-10">
      <div className="mx-auto max-w-[1400px] rounded-2xl border border-white/10 bg-[#0c1815] px-6 py-16 text-[#eef4f0] shadow-[inset_0_1px_0_rgba(255,255,255,.07)] sm:px-10 lg:px-16 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Two-tier privacy firewall</p>
        <h2 className="mt-6 max-w-5xl text-4xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">Support reaches people. Surveillance does not.</h2>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-[#a9bbb2]">Administrative friction can trigger support without sending an individual stress score into the chain of command.</p>

        <div className="mt-16 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <article className="rounded-2xl border border-white/10 bg-white/[0.05] p-7 sm:p-9">
            <div className="flex items-center justify-between gap-5"><span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent)] text-[#101811]"><UsersThree size={23} weight="fill" /></span><span className="text-sm font-semibold text-[var(--accent)]">Tier 1</span></div>
            <h3 className="mt-12 text-3xl font-medium tracking-[-0.04em]">Private welfare response</h3>
            <p className="mt-4 leading-7 text-[#a9bbb2]">A threshold breach creates a private peer-to-peer nudge or voluntary support prompt.</p>
            <div className="mt-8 flex items-start gap-3 rounded-xl bg-white/[0.05] p-4 text-sm leading-6 text-[#a9bbb2]"><BellSimpleRinging size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" />Buddy nudges remain outside disciplinary reporting.</div>
          </article>

          <div className="flex items-center justify-center py-2 text-[var(--accent)] lg:px-3">
            <ArrowDown size={24} className="lg:hidden" />
            <div className="hidden flex-col items-center gap-3 lg:flex"><LockKey size={22} /><ShieldChevron size={34} weight="fill" /><ArrowRight size={24} /></div>
          </div>

          <article className="rounded-2xl border border-white/10 bg-white/[0.05] p-7 sm:p-9">
            <div className="flex items-center justify-between gap-5"><span className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-[var(--accent)]"><Buildings size={23} weight="fill" /></span><span className="text-sm font-semibold text-[var(--accent)]">Tier 2</span></div>
            <h3 className="mt-12 text-3xl font-medium tracking-[-0.04em]">Anonymized command insight</h3>
            <p className="mt-4 leading-7 text-[#a9bbb2]">Welfare Officers receive only unit-level drift, control limits, and aggregate resource demand.</p>
            <div className="mt-8 flex items-start gap-3 rounded-xl bg-white/[0.05] p-4 text-sm leading-6 text-[#a9bbb2]"><LockKey size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" />Names are never attached to a stress score.</div>
          </article>
        </div>

        <div className="mt-14 grid gap-x-12 gap-y-8 border-t border-white/10 pt-10 md:grid-cols-2 lg:grid-cols-4">
          {safeguards.map(([title, copy]) => <div key={title}><h3 className="font-medium">{title}</h3><p className="mt-2 text-sm leading-6 text-[#81968c]">{copy}</p></div>)}
        </div>
      </div>
    </section>
  );
}
