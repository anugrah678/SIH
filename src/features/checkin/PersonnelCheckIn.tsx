import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  HandHeart,
  LockKey,
  ShieldCheck,
  WarningCircle,
} from '@phosphor-icons/react';
import { SyntheticNotice } from '../../components/SyntheticNotice';
import { apiGet, apiPost } from '../../lib/api';
import type { CheckInQuestions, CheckInResult } from '../../types/api';

interface Metadata {
  units: string[];
}

const contactOptions = ['Secure message', 'Phone call', 'In-person'] as const;

export function PersonnelCheckIn() {
  const [content, setContent] = useState<CheckInQuestions | null>(null);
  const [units, setUnits] = useState<string[]>([]);
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [buddy, setBuddy] = useState(false);
  const [outreach, setOutreach] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [unit, setUnit] = useState('');
  const [contact, setContact] = useState<(typeof contactOptions)[number]>('Secure message');
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [questions, metadata] = await Promise.all([
          apiGet<CheckInQuestions>('/check-in/questions'),
          apiGet<Metadata>('/meta'),
        ]);
        setContent(questions);
        setUnits(metadata.units);
        setUnit(metadata.units[0] ?? '');
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Could not load the check-in.');
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  function chooseAnswer(questionId: string, value: number) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    window.setTimeout(() => setStep((current) => current + 1), 180);
  }

  async function submit() {
    if (outreach && !displayName.trim()) {
      setError('Choose a display name for the voluntary outreach queue.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const response = await apiPost<CheckInResult>('/check-in', {
        answers,
        request_buddy_check_in: buddy,
        request_officer_outreach: outreach,
        display_name: outreach ? displayName.trim() : null,
        unit: outreach ? unit : null,
        preferred_contact: contact,
      });
      setResult(response);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not submit the check-in.');
    } finally {
      setSubmitting(false);
    }
  }

  function restart() {
    setStep(-1);
    setAnswers({});
    setBuddy(false);
    setOutreach(false);
    setDisplayName('');
    setResult(null);
    setError('');
  }

  if (loading) {
    return <section className="grid min-h-[80dvh] place-items-center px-4 pt-28"><p className="text-[var(--muted)]">Preparing your private check-in…</p></section>;
  }

  if (!content) {
    return (
      <section className="grid min-h-[80dvh] place-items-center px-4 pt-28"><div className="max-w-md rounded-2xl bg-[var(--surface)] p-8 text-center"><WarningCircle size={32} className="mx-auto text-rose-400" /><h1 className="mt-5 text-3xl font-medium">Check-in unavailable</h1><p className="mt-3 text-[var(--muted)]">{error || 'Start the API service and refresh this page.'}</p></div></section>
    );
  }

  const supportStep = step >= content.questions.length;
  const progress = step < 0 ? 0 : Math.min(((step + 1) / (content.questions.length + 1)) * 100, 100);
  const question = step >= 0 && step < content.questions.length ? content.questions[step] : null;

  return (
    <section className="relative min-h-[100dvh] overflow-hidden px-4 pb-24 pt-28 sm:px-6">
      <div className="pointer-events-none absolute left-1/2 top-20 h-[540px] w-[540px] -translate-x-1/2 rounded-full bg-[var(--accent)]/10 blur-[130px]" />
      <div className="relative mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
        <aside className="lg:sticky lg:top-28">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">Personnel space</p>
          <h1 className="mt-5 max-w-xl text-4xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-6xl">A pause that stays yours.</h1>
          <p className="mt-6 max-w-lg leading-7 text-[var(--muted)]">Reflect on recent work and recovery. Choose whether anyone is contacted; private responses never appear in the command dashboard.</p>
          <div className="mt-8"><SyntheticNotice /></div>
          <div className="mt-8 space-y-4 text-sm text-[var(--muted)]">
            <div className="flex gap-3"><LockKey size={19} className="mt-0.5 shrink-0 text-[var(--accent-strong)]" /><span>Non-clinical and voluntary. This does not provide a diagnosis.</span></div>
            <div className="flex gap-3"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-[var(--accent-strong)]" /><span>Command sees only unit aggregates, never your answers.</span></div>
          </div>
        </aside>

        <div className="min-h-[640px] overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] shadow-[0_30px_100px_rgba(0,0,0,.12)]">
          <div className="h-1 bg-[var(--soft)]"><div className="h-full bg-[var(--accent)] transition-[width] duration-500" style={{ width: `${progress}%` }} /></div>

          {result ? (
            <div className="flex min-h-[639px] flex-col justify-between p-7 sm:p-12">
              <div>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--accent)] text-[#101811]"><CheckCircle size={30} weight="fill" /></span>
                <h2 className="mt-10 text-4xl font-medium tracking-[-0.05em] sm:text-5xl">Your check-in is complete.</h2>
                <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--muted)]">{result.message}</p>
                <div className="mt-9 space-y-0">
                  {result.pipeline.map((item, index) => (
                    <div key={item} className="flex gap-4">
                      <div className="flex flex-col items-center"><span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-[#101811]"><Check size={17} weight="bold" /></span>{index < result.pipeline.length - 1 && <span className="h-12 w-px bg-[var(--line-strong)]" />}</div>
                      <div className="pt-2"><p className="font-medium">{item}</p>{index === result.pipeline.length - 1 && <p className="mt-1 text-sm text-[var(--muted)]">You remain in control of the next step.</p>}</div>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={restart} className="mt-10 inline-flex w-fit items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 py-3 text-sm font-semibold hover:bg-[var(--soft)]">Start another synthetic check-in <ArrowRight /></button>
            </div>
          ) : step < 0 ? (
            <div className="flex min-h-[639px] flex-col justify-between p-7 sm:p-12">
              <div>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--accent)] text-[#101811]"><HandHeart size={30} weight="fill" /></span>
                <h2 className="mt-10 max-w-xl text-4xl font-medium tracking-[-0.05em] sm:text-5xl">Check in with the last two weeks.</h2>
                <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--muted)]">Five short prompts help you notice changes in rest, energy, focus, and connection. There are no right answers.</p>
                <div className="mt-8 rounded-2xl bg-[var(--soft)] p-5 text-sm leading-6 text-[var(--muted)]"><strong className="text-[var(--text)]">Before you begin:</strong> {content.notice}</div>
              </div>
              <button onClick={() => setStep(0)} className="mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-4 font-semibold text-[#101811] sm:w-fit">Begin private check-in <ArrowRight /></button>
            </div>
          ) : question ? (
            <div className="flex min-h-[639px] flex-col p-7 sm:p-12">
              <div className="flex items-center justify-between text-sm text-[var(--muted)]"><button onClick={() => setStep((current) => Math.max(-1, current - 1))} className="inline-flex items-center gap-2 hover:text-[var(--text)]"><ArrowLeft /> Back</button><span>{step + 1} of {content.questions.length}</span></div>
              <div className="my-auto py-12">
                <h2 className="max-w-2xl text-3xl font-medium leading-tight tracking-[-0.045em] sm:text-5xl">{question.prompt}</h2>
                <p className="mt-5 text-[var(--muted)]">Thinking about the past two weeks, choose what feels closest.</p>
                <div className="mt-10 grid gap-3 sm:grid-cols-2">
                  {content.scale.map((label, value) => (
                    <button key={label} onClick={() => chooseAnswer(question.id, value)} className={`group flex min-h-24 items-center justify-between rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] ${answers[question.id] === value ? 'border-[var(--accent)] bg-[var(--accent)] text-[#101811]' : 'border-[var(--line)] bg-[var(--page)] text-[var(--text)]'}`}>
                      <span className="font-medium">{label}</span><span className={`grid h-8 w-8 place-items-center rounded-full border ${answers[question.id] === value ? 'border-[#101811]/30' : 'border-[var(--line-strong)]'}`}>{value + 1}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : supportStep ? (
            <div className="flex min-h-[639px] flex-col p-7 sm:p-12">
              <button onClick={() => setStep(content.questions.length - 1)} className="inline-flex w-fit items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--text)]"><ArrowLeft /> Back</button>
              <div className="mt-10">
                <h2 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">Would support help?</h2>
                <p className="mt-4 max-w-xl leading-7 text-[var(--muted)]">Both choices are optional. Selecting neither saves a private check-in only.</p>
                <div className="mt-8 grid gap-3">
                  <button onClick={() => setBuddy((value) => !value)} className={`flex items-start gap-4 rounded-2xl border p-5 text-left ${buddy ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--line)] bg-[var(--page)]'}`}><span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border ${buddy ? 'border-[var(--accent)] bg-[var(--accent)] text-[#101811]' : 'border-[var(--line-strong)]'}`}>{buddy && <Check size={15} weight="bold" />}</span><span><strong className="font-medium">Send a buddy check-in nudge</strong><span className="mt-1 block text-sm leading-6 text-[var(--muted)]">Prepare a private prompt for someone you already trust.</span></span></button>
                  <button onClick={() => setOutreach((value) => !value)} className={`flex items-start gap-4 rounded-2xl border p-5 text-left ${outreach ? 'border-[var(--accent)] bg-[var(--accent)]/10' : 'border-[var(--line)] bg-[var(--page)]'}`}><span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border ${outreach ? 'border-[var(--accent)] bg-[var(--accent)] text-[#101811]' : 'border-[var(--line-strong)]'}`}>{outreach && <Check size={15} weight="bold" />}</span><span><strong className="font-medium">Ask a Welfare Officer to contact me</strong><span className="mt-1 block text-sm leading-6 text-[var(--muted)]">Your chosen display name and contact preference enter the consent-only queue. Your answers and model data do not.</span></span></button>
                </div>

                {outreach && (
                  <div className="mt-5 grid gap-4 rounded-2xl bg-[var(--soft)] p-5 sm:grid-cols-2">
                    <label className="text-sm"><span className="mb-2 block text-[var(--muted)]">Display name</span><input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} placeholder="How should we address you?" className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--text)] placeholder:text-[var(--faint)]" /></label>
                    <label className="text-sm"><span className="mb-2 block text-[var(--muted)]">Synthetic unit</span><select value={unit} onChange={(event) => setUnit(event.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--text)]">{units.map((item) => <option key={item}>{item}</option>)}</select></label>
                    <label className="text-sm sm:col-span-2"><span className="mb-2 block text-[var(--muted)]">Preferred contact</span><div className="flex flex-wrap gap-2">{contactOptions.map((item) => <button type="button" key={item} onClick={() => setContact(item)} className={`rounded-full border px-4 py-2.5 ${contact === item ? 'border-[var(--accent)] bg-[var(--accent)] text-[#101811]' : 'border-[var(--line)] bg-[var(--surface)]'}`}>{item}</button>)}</div></label>
                  </div>
                )}
                {error && <p role="alert" className="mt-4 text-sm text-rose-400">{error}</p>}
                <button disabled={submitting} onClick={() => void submit()} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-4 font-semibold text-[#101811] disabled:opacity-60">{submitting ? 'Saving privately…' : 'Complete check-in'} <ArrowRight /></button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
