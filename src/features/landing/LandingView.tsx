import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BellSimpleRinging,
  ChartLineUp,
  CirclesThreePlus,
  HandHeart,
  LockKey,
  ShieldCheck,
} from '@phosphor-icons/react';
import heroImage from '../../assets/aegis-hero.jpg';
import type { ViewName } from '../../types/api';
import { PrivacyFirewall } from '../marketing/PrivacyFirewall';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const capabilities = [
  {
    title: 'Predict collective strain',
    copy: 'Spot meaningful unit-level changes across workload, leave, transfers, and duty patterns before they compound.',
  },
  {
    title: 'Explain every alert',
    copy: 'Show welfare officers which aggregate signals changed, how far they moved, and which baseline was used.',
  },
  {
    title: 'Plan the response',
    copy: 'Turn a reviewed signal into voluntary support capacity, roster adjustments, and measured follow-up.',
  },
];

const workflow = [
  ['Observe', 'Administrative signals are compared with each person’s established pattern inside the private analysis tier.'],
  ['Protect', 'The firewall suppresses small cohorts and removes names before any result reaches command.'],
  ['Support', 'A private buddy nudge or voluntary welfare route creates care without disciplinary escalation.'],
];

export function LandingView({ onNavigate }: { onNavigate: (view: ViewName) => void }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    gsap.utils.toArray<HTMLElement>('.media-reveal').forEach((element) => {
      gsap.fromTo(element, { scale: 0.88, opacity: 0.45 }, {
        scale: 1,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top 92%', end: 'center 55%', scrub: true },
      });
    });
    gsap.utils.toArray<HTMLElement>('.stack-card').forEach((element, index) => {
      gsap.from(element, {
        y: 70 + index * 18,
        opacity: 0.4,
        scrollTrigger: { trigger: element, start: 'top 90%', end: 'top 42%', scrub: true },
      });
    });
  }, { scope: root });

  return (
    <div ref={root}>
      <section id="top" className="relative min-h-[100dvh] px-4 pb-12 pt-24 sm:px-6 lg:px-10">
        <div id="main-content" className="mx-auto grid min-h-[calc(100dvh-9rem)] max-w-[1400px] items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative z-10 py-8 lg:py-0">
            <p className="hero-enter text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">Privacy-first welfare intelligence</p>
            <h1 className="hero-enter mt-6 max-w-3xl text-5xl font-medium leading-[0.96] tracking-[-0.06em] text-[var(--text)] sm:text-6xl lg:text-7xl">See strain sooner. Protect dignity.</h1>
            <p className="hero-enter mt-7 max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg">Kavach finds administrative friction early, routes private support, and gives commanders only anonymized unit-level evidence.</p>
            <div className="hero-enter mt-9 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => onNavigate('dashboard')} className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#101811] active:scale-[0.98]">Open officer demo <ArrowRight className="transition-transform group-hover:translate-x-1" /></button>
              <button onClick={() => onNavigate('checkin')} className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-6 py-3.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--soft)] active:scale-[0.98]">Try personnel check-in</button>
            </div>
          </div>
          <div className="hero-enter relative h-[48vh] min-h-[390px] overflow-hidden rounded-2xl lg:h-[calc(100dvh-9rem)] lg:max-h-[780px]">
            <img src={heroImage} alt="Personnel overlooking a calm mountain landscape" width={1586} height={992} fetchPriority="high" className="h-full w-full object-cover object-[78%_center] transition-transform duration-700 hover:scale-105" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,17,15,.28),transparent_48%)]" />
            <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/10 bg-[#07110f]/75 p-4 text-sm text-[#dfe9e3] backdrop-blur-md sm:left-auto sm:max-w-xs"><span className="flex items-center gap-2 font-medium text-[#bddf62]"><LockKey weight="fill" /> Privacy boundary active</span><p className="mt-2 leading-5 text-[#a9bbb2]">Names and individual scores stop before the command view.</p></div>
          </div>
        </div>
      </section>

      <section id="mission" className="px-4 py-28 sm:px-6 md:py-36 lg:px-10">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="max-w-6xl text-4xl font-medium leading-[1.02] tracking-[-0.055em] text-[var(--text)] sm:text-6xl lg:text-7xl">Signals should reveal pressure, <span className="text-[var(--faint)]">not people.</span></h2>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--muted)]">The system looks for collective changes in workload, duty variance, leave, transfers, training, and peer activity—then provides enough context for a measured welfare response.</p>
          <div className="mt-16 grid gap-4 md:grid-cols-[1.25fr_.75fr]">
            <div className="media-reveal overflow-hidden rounded-2xl"><img src="https://picsum.photos/seed/welfare-conversation/1400/900" alt="Quiet welfare consultation space" loading="lazy" className="h-[420px] w-full object-cover grayscale contrast-110 transition-transform duration-700 hover:scale-105 md:h-[560px]" /></div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1">
              <div className="flex min-h-52 flex-col justify-between rounded-2xl bg-[var(--accent)] p-7 text-[#101811]"><LockKey size={28} weight="light" /><p className="max-w-sm text-2xl font-medium tracking-[-0.03em]">No names. No individual rankings. No hidden diagnoses.</p></div>
              <div className="media-reveal overflow-hidden rounded-2xl"><img src="https://picsum.photos/seed/field-rest/900/700" alt="Calm operational rest environment" loading="lazy" className="h-64 w-full object-cover grayscale contrast-110 transition-transform duration-700 hover:scale-105 md:h-full" /></div>
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="px-4 py-28 sm:px-6 md:py-36 lg:px-10">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="max-w-4xl text-4xl font-medium tracking-[-0.05em] text-[var(--text)] sm:text-6xl">From early signal to measured support.</h2>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--muted)]">One privacy-first workflow connects detection, explanation, and welfare planning.</p>
          <div className="mt-16 grid grid-flow-dense gap-4 lg:grid-cols-12 lg:grid-rows-2">
            <article className="relative overflow-hidden rounded-2xl bg-[#0c1815] p-7 text-[#eef4f0] lg:col-span-7 lg:row-span-2 lg:p-10">
              <ChartLineUp size={30} className="text-[#bddf62]" />
              <h3 className="mt-24 max-w-lg text-3xl font-medium tracking-[-0.04em] sm:text-4xl">{capabilities[0].title}</h3>
              <p className="mt-5 max-w-lg leading-7 text-[#a9bbb2]">{capabilities[0].copy}</p>
              <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex h-36 items-end gap-2" aria-label="Illustrative aggregate signal pattern">{[42, 50, 46, 59, 65, 61, 72, 78, 66, 82, 88, 76].map((height, index) => <span key={`${height}-${index}`} className="flex-1 rounded-t-sm bg-[#bddf62] opacity-80" style={{ height: `${height}%` }} />)}</div>
                <p className="mt-4 text-xs text-[#81968c]">Illustrative unit-level pattern</p>
              </div>
            </article>
            <article className="rounded-2xl bg-[var(--accent)] p-7 text-[#101811] lg:col-span-5 lg:row-span-1 lg:p-9"><CirclesThreePlus size={28} /><h3 className="mt-14 text-2xl font-medium tracking-[-0.035em]">{capabilities[1].title}</h3><p className="mt-3 max-w-md leading-6 text-[#344228]">{capabilities[1].copy}</p></article>
            <article className="relative overflow-hidden rounded-2xl bg-[var(--surface)] p-7 lg:col-span-5 lg:row-span-1 lg:p-9"><div className="absolute right-0 top-0 h-full w-2/5 bg-[url('https://picsum.photos/seed/resource-planning/700/700')] bg-cover bg-center opacity-25 grayscale" /><HandHeart size={28} className="relative text-[var(--accent-strong)]" /><h3 className="relative mt-14 text-2xl font-medium tracking-[-0.035em]">{capabilities[2].title}</h3><p className="relative mt-3 max-w-sm leading-6 text-[var(--muted)]">{capabilities[2].copy}</p></article>
          </div>
        </div>
      </section>

      <section id="approach" className="px-4 py-28 sm:px-6 md:py-36 lg:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[.7fr_1.3fr]">
          <div className="lg:sticky lg:top-32 lg:h-fit"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">Careful by design</p><h2 className="mt-5 max-w-xl text-4xl font-medium tracking-[-0.05em] sm:text-6xl">Evidence moves. Identity does not.</h2><p className="mt-6 max-w-lg leading-7 text-[var(--muted)]">The model works inside a strict boundary, where the useful operational pattern can travel without the person behind it.</p></div>
          <div className="space-y-6 pb-16">
            {workflow.map(([title, copy], index) => (
              <article key={title} style={{ top: `${118 + index * 22}px` }} className="stack-card sticky min-h-[300px] rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-7 shadow-[0_-12px_40px_rgba(0,0,0,.08)] sm:p-10">
                <div className="flex items-start justify-between gap-8"><h3 className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl">{title}</h3><span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent)] text-[#101811]">{index === 0 ? <ChartLineUp /> : index === 1 ? <LockKey /> : <BellSimpleRinging />}</span></div>
                <p className="mt-16 max-w-xl text-lg leading-8 text-[var(--muted)]">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PrivacyFirewall />

      <section className="px-4 py-28 sm:px-6 md:py-36 lg:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-4 md:grid-cols-[1.15fr_.85fr]">
          <div className="rounded-2xl bg-[var(--surface)] p-7 sm:p-10 lg:p-14"><h2 className="max-w-4xl text-4xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-6xl">Administrative friction is an operational welfare signal.</h2><p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)]">Denied leave patterns, unstable rotations, and duty spikes can reveal system pressure without profiling a person.</p></div>
          <div className="media-reveal overflow-hidden rounded-2xl"><img src="https://picsum.photos/seed/administrative-friction/1000/1000" alt="Operational planning materials on a desk" loading="lazy" className="h-full min-h-96 w-full object-cover grayscale contrast-110 transition-transform duration-700 hover:scale-105" /></div>
        </div>
      </section>

      <section id="access" className="px-4 pb-8 pt-28 sm:px-6 md:pt-36 lg:px-10">
        <div className="mx-auto max-w-[1400px] rounded-2xl bg-[var(--accent)] p-7 text-[#101811] sm:p-10 lg:p-16">
          <ShieldCheck size={34} weight="fill" />
          <h2 className="mt-10 max-w-5xl text-4xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-6xl">Explore the complete privacy-first prototype.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#344228]">Review anonymized unit analytics as a Welfare Officer, or experience the consent-led check-in from the personnel side.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row"><button onClick={() => onNavigate('dashboard')} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#101811] px-6 py-3.5 text-sm font-semibold text-[#eef4f0]">Open officer demo <ArrowRight /></button><button onClick={() => onNavigate('checkin')} className="rounded-full border border-[#101811]/25 px-6 py-3.5 text-sm font-semibold">Open private check-in</button></div>
        </div>
      </section>

      <footer className="px-4 py-12 sm:px-6 lg:px-10"><div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-8 border-t border-[var(--line)] pt-8 text-sm text-[var(--muted)] sm:flex-row sm:items-center"><div className="flex items-center gap-3 font-semibold tracking-[0.08em] text-[var(--text)]"><ShieldCheck className="text-[var(--accent-strong)]" /> KAVACH</div><p>SIH26186 · Synthetic personnel welfare intelligence prototype.</p><div className="flex gap-6"><a href="#privacy" className="hover:text-[var(--text)]">Privacy</a><button onClick={() => onNavigate('dashboard')} className="hover:text-[var(--text)]">Officer view</button></div></div></footer>
    </div>
  );
}
