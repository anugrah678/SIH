import { useCallback, useEffect, useState } from 'react';
import {
  ArrowClockwise,
  ArrowRight,
  BellRinging,
  CaretDown,
  ChartLine,
  CheckCircle,
  LockKey,
  ShieldCheck,
  UsersThree,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SyntheticNotice } from '../../components/SyntheticNotice';
import { apiGet, apiPatch } from '../../lib/api';
import type { DashboardSummary, Escalation, Evaluation, TrendPoint, UnitAnalytics } from '../../types/api';

const statusStyles = {
  Stable: 'bg-[#bddd62]/12 text-[var(--accent-strong)]',
  Watch: 'bg-amber-400/12 text-amber-500',
  Review: 'bg-rose-400/12 text-rose-400',
};

const nextStatus: Record<string, string> = {
  'Request received': 'Buddy notified',
  'Buddy notified': 'Welfare officer review',
  'Welfare officer review': 'Referral offered',
  'Referral offered': 'Closed by volunteer',
};

export function WelfareDashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [units, setUnits] = useState<UnitAnalytics[]>([]);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [selectedUnit, setSelectedUnit] = useState('all');
  const [detail, setDetail] = useState<UnitAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryData, unitData, trendData, evaluationData, escalationData] = await Promise.all([
        apiGet<DashboardSummary>('/analytics/summary'),
        apiGet<UnitAnalytics[]>('/analytics/units'),
        apiGet<TrendPoint[]>(`/analytics/trend?unit=${encodeURIComponent(selectedUnit)}`),
        apiGet<Evaluation>('/evaluation'),
        apiGet<Escalation[]>('/escalations'),
      ]);
      setSummary(summaryData);
      setUnits(unitData);
      setTrend(trendData);
      setEvaluation(evaluationData);
      setEscalations(escalationData);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The analytics service is unavailable.');
    } finally {
      setLoading(false);
    }
  }, [selectedUnit]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function advanceEscalation(item: Escalation) {
    const status = nextStatus[item.status];
    if (!status) return;
    try {
      const updated = await apiPatch<Escalation>(`/escalations/${item.id}`, { status });
      setEscalations((current) => current.map((entry) => entry.id === updated.id ? updated : entry));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update the request.');
    }
  }

  if (loading) {
    return (
      <section className="grid min-h-[80dvh] place-items-center px-4 pt-28">
        <div className="text-center"><ArrowClockwise size={30} className="mx-auto animate-spin text-[var(--accent-strong)]" /><p className="mt-4 text-[var(--muted)]">Building aggregate command view…</p></div>
      </section>
    );
  }

  if (error && !summary) {
    return (
      <section className="grid min-h-[80dvh] place-items-center px-4 pt-28">
        <div className="max-w-lg rounded-2xl border border-rose-400/25 bg-[var(--surface)] p-8 text-center">
          <WarningCircle size={34} className="mx-auto text-rose-400" />
          <h1 className="mt-5 text-3xl font-medium tracking-[-0.04em]">Analytics service is offline</h1>
          <p className="mt-3 text-[var(--muted)]">Start the FastAPI server on port 8000, then reconnect. No data has been cached in the browser.</p>
          <button onClick={() => void loadDashboard()} className="mt-7 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#101811]">Try again</button>
        </div>
      </section>
    );
  }

  const statCards = [
    { label: 'Synthetic personnel', value: summary?.personnel_count ?? 0, icon: UsersThree },
    { label: 'Aggregate units', value: summary?.unit_count ?? 0, icon: ShieldCheck },
    { label: 'Units above baseline', value: summary?.units_above_baseline ?? 0, icon: ChartLine },
    { label: 'Voluntary requests', value: summary?.voluntary_requests ?? 0, icon: BellRinging },
  ];

  return (
    <section className="px-4 pb-24 pt-28 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-strong)]">Welfare officer overview</p>
            <h1 className="mt-4 max-w-4xl text-4xl font-medium tracking-[-0.055em] sm:text-6xl">Unit pressure, without personal exposure.</h1>
            <p className="mt-5 max-w-2xl leading-7 text-[var(--muted)]">Operational changes are compared against each person’s own baseline internally, then released here only as cohort-level evidence.</p>
          </div>
          <SyntheticNotice />
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map(({ label, value, icon: Icon }) => (
            <article key={label} className="bg-[var(--surface)] p-6 sm:p-7">
              <div className="flex items-center justify-between"><p className="text-sm text-[var(--muted)]">{label}</p><Icon size={20} className="text-[var(--accent-strong)]" /></div>
              <p className="mt-7 text-4xl font-medium tracking-[-0.05em]">{value}</p>
            </article>
          ))}
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_.75fr]">
          <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div><h2 className="text-xl font-medium">Behavioral drift control chart</h2><p className="mt-2 text-sm text-[var(--muted)]">Mean anonymous deviation index with three-sigma unit control limits.</p></div>
              <label className="relative">
                <span className="sr-only">Filter chart by unit</span>
                <select value={selectedUnit} onChange={(event) => setSelectedUnit(event.target.value)} className="appearance-none rounded-full border border-[var(--line)] bg-[var(--soft)] py-2.5 pl-4 pr-10 text-sm text-[var(--text)]">
                  <option value="all">All units</option>
                  {units.map((unit) => <option key={unit.unit} value={unit.unit}>{unit.unit}</option>)}
                </select>
                <CaretDown size={15} className="pointer-events-none absolute right-4 top-3.5" />
              </label>
            </div>
            <div className="mt-8 h-[330px] w-full" aria-label="Behavioral drift control chart">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: 'var(--muted)', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: '#0d1a17', border: '1px solid rgba(255,255,255,.12)', borderRadius: 14, color: '#eef4f0' }} />
                  <Line type="monotone" dataKey="upper_control" name="Upper control" stroke="#e4a84a" strokeDasharray="5 5" dot={false} strokeWidth={1.5} />
                  <Line type="monotone" dataKey="lower_control" name="Lower control" stroke="#6f847a" strokeDasharray="5 5" dot={false} strokeWidth={1.5} />
                  <Line type="monotone" dataKey="value" name="Deviation index" stroke="#bddf62" dot={{ fill: '#bddf62', r: 3 }} activeDot={{ r: 6 }} strokeWidth={3} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="flex flex-col rounded-2xl bg-[#0c1815] p-6 text-[#eef4f0] sm:p-7">
            <div className="flex items-center justify-between"><LockKey size={24} className="text-[#bddf62]" /><span className="rounded-full border border-[#bddf62]/25 px-3 py-1 text-xs text-[#bddf62]">Privacy firewall active</span></div>
            <h2 className="mt-12 text-3xl font-medium tracking-[-0.04em]">What command cannot see</h2>
            <div className="mt-7 space-y-4 text-sm leading-6 text-[#a9bbb2]">
              {['Individual stress scores', 'Names behind model flags', 'Private check-in answers', 'Buddy-to-buddy conversations'].map((item) => <div key={item} className="flex gap-3"><X size={18} className="mt-0.5 shrink-0 text-[#bddf62]" />{item}</div>)}
            </div>
            <p className="mt-auto border-t border-white/10 pt-7 text-sm leading-6 text-[#81968c]">Only a person’s explicit outreach request can enter the separate consent queue below.</p>
          </article>
        </div>

        <article className="mt-5 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] p-6 sm:flex-row sm:items-center sm:px-7">
            <div><h2 className="text-xl font-medium">Unit aggregate roster</h2><p className="mt-1 text-sm text-[var(--muted)]">Minimum displayed cohort: 12 synthetic personnel.</p></div>
            <p className="text-xs text-[var(--muted)]">Select a row to inspect its aggregate explanation</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead className="text-xs uppercase tracking-[0.11em] text-[var(--faint)]">
                <tr>{['Unit', 'Cohort', 'Deviation', 'Baseline change', 'Workload', 'Leave average', 'Status', ''].map((heading) => <th key={heading} className="border-b border-[var(--line)] px-6 py-4 font-medium">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {units.map((unit) => (
                  <tr key={unit.unit} className="group border-b border-[var(--line)] last:border-0 hover:bg-[var(--soft)]">
                    <td className="px-6 py-5 font-medium">{unit.unit}</td>
                    <td className="px-6 py-5 text-[var(--muted)]">{unit.cohort_size}</td>
                    <td className="px-6 py-5">{unit.deviation_index}</td>
                    <td className={`px-6 py-5 ${unit.change_from_baseline > 4 ? 'text-rose-400' : 'text-[var(--muted)]'}`}>{unit.change_from_baseline > 0 ? '+' : ''}{unit.change_from_baseline}</td>
                    <td className="px-6 py-5 text-[var(--muted)]">{unit.workload_index}</td>
                    <td className="px-6 py-5 text-[var(--muted)]">{unit.leave_days_average} days</td>
                    <td className="px-6 py-5"><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[unit.status]}`}>{unit.status}</span></td>
                    <td className="px-6 py-5"><button onClick={() => setDetail(unit)} aria-label={`Explain ${unit.unit} alert`} className="rounded-full p-2 text-[var(--accent-strong)] hover:bg-[var(--page)]"><ArrowRight /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
          <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div><h2 className="text-xl font-medium">Voluntary welfare queue</h2><p className="mt-2 text-sm text-[var(--muted)]">Identity appears here only after explicit outreach consent. Model scores are excluded.</p></div>
              <span className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[#101811]">Consent only</span>
            </div>
            <div className="mt-7 space-y-3">
              {escalations.map((item) => (
                <div key={item.id} className="grid gap-5 rounded-2xl bg-[var(--soft)] p-5 md:grid-cols-[1fr_auto] md:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h3 className="font-medium">{item.display_name}</h3><span className="text-xs text-[var(--faint)]">{item.unit}</span><span className="flex items-center gap-1 text-xs text-[var(--accent-strong)]"><CheckCircle weight="fill" /> consent confirmed</span></div>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{item.request_note}</p>
                    <p className="mt-2 text-xs text-[var(--faint)]">Preferred contact: {item.preferred_contact}</p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-sm font-medium">{item.status}</p>
                    {nextStatus[item.status] && <button onClick={() => void advanceEscalation(item)} className="mt-3 rounded-full border border-[var(--line-strong)] px-4 py-2 text-xs font-semibold hover:bg-[var(--surface)]">Move to {nextStatus[item.status]}</button>}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7">
            <h2 className="text-xl font-medium">Synthetic model check</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Per-person Isolation Forest evaluated against injected drift labels held back from officer analytics.</p>
            <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[var(--line)]">
              <div className="bg-[var(--soft)] p-5"><p className="text-xs text-[var(--muted)]">Precision</p><p className="mt-2 text-3xl font-medium">{evaluation ? Math.round(evaluation.precision * 100) : 0}%</p></div>
              <div className="bg-[var(--soft)] p-5"><p className="text-xs text-[var(--muted)]">Recall</p><p className="mt-2 text-3xl font-medium">{evaluation ? Math.round(evaluation.recall * 100) : 0}%</p></div>
            </div>
            <p className="mt-5 text-xs leading-5 text-[var(--faint)]">{evaluation?.label}</p>
          </article>
        </div>
      </div>

      <div className="fixed bottom-4 right-4 z-40 hidden items-center gap-2 rounded-full border border-[#bddf62]/25 bg-[#0c1815]/95 px-4 py-2.5 text-xs text-[#bddf62] shadow-xl backdrop-blur sm:flex"><LockKey weight="fill" /> Aggregate privacy mode</div>

      {detail && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-[#020907]/75 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && setDetail(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="anomaly-title" className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0d1a17] p-6 text-[#eef4f0] shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-5"><div><p className="text-xs uppercase tracking-[0.14em] text-[#bddf62]">Aggregate explanation</p><h2 id="anomaly-title" className="mt-3 text-3xl font-medium tracking-[-0.04em]">Why {detail.unit} changed</h2></div><button onClick={() => setDetail(null)} aria-label="Close explanation" className="rounded-full border border-white/10 p-2 hover:bg-white/5"><X /></button></div>
            <p className="mt-5 leading-7 text-[#a9bbb2]">The unit’s current deviation index is {detail.deviation_index}, {Math.abs(detail.change_from_baseline)} points {detail.change_from_baseline >= 0 ? 'above' : 'below'} its established baseline.</p>
            <div className="mt-7 space-y-3">
              {detail.explanation.map((reason) => <div key={reason} className="flex gap-3 rounded-xl bg-white/[0.05] p-4 text-sm leading-6 text-[#c7d3cd]"><ChartLine size={19} className="mt-0.5 shrink-0 text-[#bddf62]" />{reason}</div>)}
            </div>
            <div className="mt-7 rounded-xl border border-[#bddf62]/20 bg-[#bddf62]/5 p-4 text-sm leading-6 text-[#a9bbb2]"><strong className="text-[#eef4f0]">Privacy note:</strong> this explanation is calculated from a {detail.cohort_size}-person synthetic cohort. No person, private answer, or individual score can be opened from this view.</div>
          </div>
        </div>
      )}
    </section>
  );
}
