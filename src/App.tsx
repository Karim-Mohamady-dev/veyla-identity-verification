import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowCounterClockwise,
  ArrowLeft,
  Check,
  CheckCircle,
  Clock,
  GearSix,
  Globe,
  IdentificationCard,
  ListChecks,
  MagnifyingGlass,
  ShieldCheck,
  SlidersHorizontal,
  SquaresFour,
  Timer,
  TrendDown,
  TrendUp,
  Users,
  Warning,
  X,
  XCircle,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type DocType = 'passport' | 'nationalId' | 'driversLicense'
type Flag = 'blurry' | 'mismatch' | 'expired'
type Outcome = 'approved' | 'rejected'
type Filter = 'all' | 'pending' | 'flagged' | 'clear'
type View = 'overview' | 'checks' | 'rules' | 'team' | 'settings'
type NavId = View | 'queue'

interface QueueItem {
  id: string
  name: string
  docType: DocType
  country: string
  submitted: string
  flags: Flag[]
  docNumber: string
  birthYear: number
}

interface Decision {
  id: string
  outcome: Outcome
  at: number
}

interface Persisted {
  decisions: Decision[]
  checksEnabled: Record<string, boolean>
  rulesEnabled: Record<string, boolean>
}

const STORE_KEY = 'veyla-state-v1'
const BASE_CHECKS = 1248
const BASE_APPROVED = 965 // 965 / 1248 = 77.3%
const BASE_RATE = 77.3
const AVG_TIME_SECONDS = 33

const QUEUE_ITEMS: QueueItem[] = [
  { id: 'v-001', name: 'Maya Haddad', docType: 'passport', country: 'Lebanon', submitted: '08:12', flags: [], docNumber: 'P •••• 4821', birthYear: 1994 },
  { id: 'v-002', name: 'Jonas Lindqvist', docType: 'nationalId', country: 'Sweden', submitted: '08:19', flags: ['blurry'], docNumber: 'N •••• 7734', birthYear: 1988 },
  { id: 'v-003', name: 'Amara Okafor', docType: 'passport', country: 'Nigeria', submitted: '08:24', flags: [], docNumber: 'P •••• 1190', birthYear: 2001 },
  { id: 'v-004', name: 'Sofia Marino', docType: 'driversLicense', country: 'Italy', submitted: '08:31', flags: ['mismatch'], docNumber: 'D •••• 5526', birthYear: 1990 },
  { id: 'v-005', name: "Liam O'Connor", docType: 'passport', country: 'Ireland', submitted: '08:38', flags: [], docNumber: 'P •••• 9043', birthYear: 1997 },
  { id: 'v-006', name: 'Yuki Tanaka', docType: 'nationalId', country: 'Japan', submitted: '08:45', flags: [], docNumber: 'N •••• 3318', birthYear: 1992 },
  { id: 'v-007', name: 'Omar El-Sayed', docType: 'passport', country: 'Egypt', submitted: '08:52', flags: ['expired'], docNumber: 'P •••• 6652', birthYear: 1985 },
  { id: 'v-008', name: 'Elena Petrova', docType: 'driversLicense', country: 'Bulgaria', submitted: '09:03', flags: [], docNumber: 'D •••• 2077', birthYear: 1999 },
  { id: 'v-009', name: 'Carlos Mendez', docType: 'passport', country: 'Mexico', submitted: '09:11', flags: ['blurry', 'mismatch'], docNumber: 'P •••• 4489', birthYear: 1991 },
  { id: 'v-010', name: 'Aisha Bello', docType: 'nationalId', country: 'Kenya', submitted: '09:18', flags: [], docNumber: 'N •••• 8812', birthYear: 1996 },
  { id: 'v-011', name: 'Noah Dubois', docType: 'passport', country: 'France', submitted: '09:26', flags: [], docNumber: 'P •••• 1295', birthYear: 2000 },
  { id: 'v-012', name: 'Freya Andersen', docType: 'driversLicense', country: 'Denmark', submitted: '09:34', flags: ['blurry'], docNumber: 'D •••• 7640', birthYear: 1989 },
  { id: 'v-013', name: 'Ravi Patel', docType: 'passport', country: 'India', submitted: '09:41', flags: [], docNumber: 'P •••• 5031', birthYear: 1993 },
  { id: 'v-014', name: 'Zara Ahmed', docType: 'nationalId', country: 'Pakistan', submitted: '09:49', flags: ['mismatch'], docNumber: 'N •••• 9264', birthYear: 1998 },
  { id: 'v-015', name: 'Lucas Weber', docType: 'passport', country: 'Germany', submitted: '09:57', flags: [], docNumber: 'P •••• 3178', birthYear: 1987 },
  { id: 'v-016', name: 'Ingrid Bergström', docType: 'driversLicense', country: 'Norway', submitted: '10:05', flags: [], docNumber: 'D •••• 6405', birthYear: 1995 },
  { id: 'v-017', name: 'Diego Ferreira', docType: 'passport', country: 'Brazil', submitted: '10:12', flags: ['expired'], docNumber: 'P •••• 2859', birthYear: 1990 },
  { id: 'v-018', name: 'Hana Kim', docType: 'nationalId', country: 'South Korea', submitted: '10:20', flags: [], docNumber: 'N •••• 7436', birthYear: 2002 },
  { id: 'v-019', name: 'Tomas Novak', docType: 'passport', country: 'Czechia', submitted: '10:28', flags: [], docNumber: 'P •••• 5913', birthYear: 1986 },
  { id: 'v-020', name: 'Leila Mansour', docType: 'driversLicense', country: 'Morocco', submitted: '10:35', flags: ['blurry'], docNumber: 'D •••• 1782', birthYear: 1994 },
  { id: 'v-021', name: 'Ethan Clarke', docType: 'passport', country: 'United Kingdom', submitted: '10:43', flags: [], docNumber: 'P •••• 8547', birthYear: 1999 },
  { id: 'v-022', name: 'Nadia Rahman', docType: 'nationalId', country: 'Bangladesh', submitted: '10:51', flags: ['mismatch'], docNumber: 'N •••• 4206', birthYear: 1991 },
  { id: 'v-023', name: 'Mateo Silva', docType: 'passport', country: 'Portugal', submitted: '10:58', flags: [], docNumber: 'P •••• 6371', birthYear: 1997 },
]

const CHECK_TYPES = [
  { id: 'authenticity', label: 'Document authenticity' },
  { id: 'faceMatch', label: 'Face match' },
  { id: 'liveness', label: 'Liveness detection' },
  { id: 'address', label: 'Address verification' },
  { id: 'sanctions', label: 'Sanctions screening' },
]

const RULES = [
  { id: 'autoApprove', label: 'Auto-approve clear passports' },
  { id: 'flagExpired', label: 'Flag expired documents' },
  { id: 'manualMismatch', label: 'Require manual review for name mismatches' },
  { id: 'blockHighRisk', label: 'Block high-risk countries automatically' },
]

const TEAM = [
  { name: 'Ines Haddad', role: 'Review lead', online: true },
  { name: 'Marcus Webb', role: 'Senior reviewer', online: true },
  { name: 'Priya Nair', role: 'Reviewer', online: false },
  { name: 'Tom Becker', role: 'Risk analyst', online: true },
  { name: 'Sara Lind', role: 'Reviewer', online: false },
]

const DEFAULTS: Persisted = {
  decisions: [],
  checksEnabled: { authenticity: true, faceMatch: true, liveness: true, address: false, sanctions: true },
  rulesEnabled: { autoApprove: false, flagExpired: true, manualMismatch: true, blockHighRisk: false },
}

function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return DEFAULTS
    const parsed = JSON.parse(raw) as Partial<Persisted>
    return {
      decisions: parsed.decisions ?? DEFAULTS.decisions,
      checksEnabled: { ...DEFAULTS.checksEnabled, ...(parsed.checksEnabled ?? {}) },
      rulesEnabled: { ...DEFAULTS.rulesEnabled, ...(parsed.rulesEnabled ?? {}) },
    }
  } catch {
    return DEFAULTS
  }
}

function fmtTime(ts: number): string {
  const d = new Date(ts)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [state, setState] = useState<Persisted>(() => loadState())
  const [view, setView] = useState<View>('overview')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state))
    } catch {
      // storage unavailable
    }
  }, [state])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('veyla-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(id)
  }, [toast])

  const decidedIds = useMemo(() => new Set(state.decisions.map((d) => d.id)), [state.decisions])
  const pending = useMemo(() => QUEUE_ITEMS.filter((item) => !decidedIds.has(item.id)), [decidedIds])
  const approvals = useMemo(() => state.decisions.filter((d) => d.outcome === 'approved').length, [state.decisions])
  const checksToday = BASE_CHECKS + state.decisions.length
  const successRate = ((BASE_APPROVED + approvals) / checksToday) * 100
  const rateDelta = successRate - BASE_RATE

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return pending.filter((item) => {
      if (filter === 'flagged' && item.flags.length === 0) return false
      if (filter === 'clear' && item.flags.length > 0) return false
      if (q && !item.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [pending, filter, query])

  const selected = selectedId ? QUEUE_ITEMS.find((i) => i.id === selectedId) ?? null : null

  function decide(id: string, outcome: Outcome) {
    const item = QUEUE_ITEMS.find((i) => i.id === id)
    if (!item || decidedIds.has(id)) return
    setState((s) => ({ ...s, decisions: [...s.decisions, { id, outcome, at: Date.now() }] }))
    setSelectedId(null)
    setToast(`${outcome === 'approved' ? t('toast.approved') : t('toast.rejected')} — ${item.name}`)
  }

  function resetDemo() {
    setState(DEFAULTS)
    setSelectedId(null)
    setQuery('')
    setFilter('all')
    setToast(t('toast.reset'))
  }

  const todayLabel = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const navItems: { id: NavId; label: string; icon: ReactNode; badge?: number }[] = [
    { id: 'overview', label: t('nav.overview'), icon: <SquaresFour size={20} /> },
    { id: 'queue', label: t('nav.queue'), icon: <ListChecks size={20} />, badge: pending.length },
    { id: 'checks', label: t('nav.checks'), icon: <ShieldCheck size={20} /> },
    { id: 'rules', label: t('nav.rules'), icon: <SlidersHorizontal size={20} /> },
    { id: 'team', label: t('nav.team'), icon: <Users size={20} /> },
    { id: 'settings', label: t('nav.settings'), icon: <GearSix size={20} /> },
  ]

  function goTo(v: NavId) {
    setView(v === 'queue' ? 'overview' : v)
    setSelectedId(null)
  }

  const queueView = view === 'overview'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white border-e border-slate-200 min-h-screen sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-5 pt-6 pb-5">
          <div className="w-10 h-10 rounded-xl bg-[#4F46E5] flex items-center justify-center text-white font-extrabold text-xl shadow-sm">V</div>
          <div>
            <p className="font-extrabold text-lg leading-none text-slate-900">{t('app.name')}</p>
            <p className="text-xs text-slate-500 mt-1">{t('app.tagline')}</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 px-3 mt-2">
          {navItems.map((item) => {
            const active = item.id === 'queue' ? queueView : view === item.id
            return (
              <button
                key={item.id}
                onClick={() => goTo(item.id)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-200 text-start ${
                  active ? 'bg-indigo-50 text-[#4F46E5]' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className={active ? 'text-[#4F46E5]' : 'text-slate-400'}>{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="min-w-6 h-6 px-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto px-4 pb-5">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 text-[#4F46E5] font-bold flex items-center justify-center">I</div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">Ines Haddad</p>
              <p className="text-xs text-emerald-600 font-semibold">● Online — Reviewer</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t('header.greeting')}</h1>
              <p className="text-sm text-slate-500 mt-1">
                {todayLabel} · {t('header.subtitle')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-3 py-1.5">
                <Warning size={14} weight="fill" />
                {t('app.demoBadge')}
              </span>
              <button
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 text-sm font-bold text-slate-700 px-3 py-1.5 hover:border-indigo-300 hover:text-[#4F46E5] transition-colors duration-200"
              >
                <Globe size={16} />
                {t('header.langToggle')}
              </button>
            </div>
          </header>

          {/* Mobile nav */}
          <div className="md:hidden flex gap-2 overflow-x-auto mt-5 pb-1">
            {navItems.map((item) => {
              const active = item.id === 'queue' ? queueView : view === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => goTo(item.id)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition-colors duration-200 ${
                    active ? 'bg-[#4F46E5] text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {item.label}
                  {typeof item.badge === 'number' && item.badge > 0 ? ` (${item.badge})` : ''}
                </button>
              )
            })}
          </div>

          {queueView && (
            <div key={`queue-${selectedId ?? 'list'}`} className="animate-fade-slide">
              {/* Stat cards */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('stats.successRate')}</p>
                  <div className="flex items-end gap-2 mt-2">
                    <p className="text-3xl font-extrabold text-slate-900">{successRate.toFixed(1)}%</p>
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-bold pb-1 ${
                        rateDelta > 0.05 ? 'text-emerald-600' : rateDelta < -0.05 ? 'text-red-600' : 'text-slate-500'
                      }`}
                    >
                      {rateDelta > 0.05 ? <TrendUp size={14} /> : rateDelta < -0.05 ? <TrendDown size={14} /> : null}
                      {rateDelta > 0.05 ? '+' : ''}
                      {Math.abs(rateDelta) < 0.05 ? '0.0' : rateDelta.toFixed(1)} pts
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {rateDelta > 0.05 ? t('stats.trendUp') : rateDelta < -0.05 ? t('stats.trendDown') : t('stats.trendFlat')}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('stats.avgTime')}</p>
                  <div className="flex items-end gap-1.5 mt-2">
                    <Timer size={22} className="text-[#4F46E5] mb-1" />
                    <p className="text-3xl font-extrabold text-slate-900">
                      {AVG_TIME_SECONDS}
                      {t('misc.sec')}
                    </p>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{t('stats.timeHint')}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('stats.checksToday')}</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">{checksToday.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</p>
                  <p className="text-xs text-slate-400 mt-1">{t('stats.checksHint')}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('stats.queue')}</p>
                  <p className="text-3xl font-extrabold text-[#4F46E5] mt-2">{pending.length}</p>
                  <p className="text-xs text-slate-400 mt-1">{t('stats.queueHint')}</p>
                </div>
              </section>

              {selected ? (
                /* Detail view */
                <section className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100">
                    <h2 className="text-lg font-extrabold text-slate-900">{t('detail.title')}</h2>
                    <button
                      onClick={() => setSelectedId(null)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#4F46E5] transition-colors duration-200"
                    >
                      <ArrowLeft size={16} />
                      {t('actions.back')}
                    </button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6 p-5 sm:p-6">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 text-[#4F46E5] font-extrabold text-lg flex items-center justify-center">
                          {selected.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xl font-extrabold text-slate-900">{selected.name}</p>
                          <p className="text-sm text-slate-500">{selected.country}</p>
                        </div>
                      </div>
                      <dl className="mt-6 space-y-3 text-sm">
                        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                          <dt className="text-slate-500 font-semibold">{t('queue.docType')}</dt>
                          <dd className="font-bold text-slate-800">{t(`doc.${selected.docType}`)}</dd>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                          <dt className="text-slate-500 font-semibold">{t('detail.docNumber')}</dt>
                          <dd className="font-bold text-slate-800 tracking-wide">{selected.docNumber}</dd>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                          <dt className="text-slate-500 font-semibold">{t('detail.dob')}</dt>
                          <dd className="font-bold text-slate-800">
                            {selected.birthYear} <span className="text-xs font-semibold text-slate-400">({t('detail.dobYearOnly')})</span>
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                          <dt className="text-slate-500 font-semibold">{t('detail.submittedAt')}</dt>
                          <dd className="font-bold text-slate-800">{selected.submitted}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt className="text-slate-500 font-semibold">{t('detail.riskFlags')}</dt>
                          <dd>
                            {selected.flags.length === 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1">
                                <CheckCircle size={13} weight="fill" />
                                {t('flags.none')}
                              </span>
                            ) : (
                              <span className="flex flex-wrap gap-1.5 justify-end">
                                {selected.flags.map((f) => (
                                  <span key={f} className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold px-2.5 py-1">
                                    <Warning size={13} weight="fill" />
                                    {t(`flags.${f}`)}
                                  </span>
                                ))}
                              </span>
                            )}
                          </dd>
                        </div>
                      </dl>
                      <div className="flex gap-3 mt-6">
                        <button
                          onClick={() => decide(selected.id, 'approved')}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white font-bold py-2.5 px-4 hover:bg-emerald-700 active:scale-[0.98] transition-all duration-200"
                        >
                          <Check size={18} weight="bold" />
                          {t('actions.approve')}
                        </button>
                        <button
                          onClick={() => decide(selected.id, 'rejected')}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 text-white font-bold py-2.5 px-4 hover:bg-red-700 active:scale-[0.98] transition-all duration-200"
                        >
                          <X size={18} weight="bold" />
                          {t('actions.reject')}
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700 mb-2">{t('detail.docPreview')}</p>
                      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 aspect-[4/3] flex flex-col items-center justify-center gap-3 text-center p-6">
                        <IdentificationCard size={56} className="text-slate-300" weight="duotone" />
                        <p className="font-bold text-slate-600">{t(`doc.${selected.docType}`)}</p>
                        <p className="font-mono text-sm text-slate-500 tracking-widest">{selected.docNumber}</p>
                        <p className="text-xs text-slate-400 max-w-xs">{t('detail.previewHint')}</p>
                      </div>
                    </div>
                  </div>
                </section>
              ) : (
                /* Queue */
                <section className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-100">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {t('queue.title')} <span className="text-[#4F46E5]">({pending.length})</span>
                    </h2>
                    <div className="relative">
                      <MagnifyingGlass size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t('queue.searchPlaceholder')}
                        className="w-56 sm:w-64 rounded-full border border-slate-200 bg-slate-50 py-2 ps-9 pe-3 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-[#4F46E5] transition-all duration-200"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 px-5 sm:px-6 py-3 border-b border-slate-100 overflow-x-auto">
                    {(['all', 'pending', 'flagged', 'clear'] as Filter[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors duration-200 ${
                          filter === f ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {t(`queue.filter${f === 'all' ? 'All' : f === 'pending' ? 'Pending' : f === 'flagged' ? 'Flagged' : 'Clear'}`)}
                      </button>
                    ))}
                  </div>
                  {filtered.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <ShieldCheck size={40} className="mx-auto text-emerald-500" weight="duotone" />
                      <p className="font-bold text-slate-800 mt-3">{pending.length === 0 ? t('misc.allCaughtUp') : t('queue.empty')}</p>
                      {pending.length > 0 && <p className="text-sm text-slate-500 mt-1">{t('queue.emptyHint')}</p>}
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {filtered.map((item) => (
                        <li key={item.id} className="px-5 sm:px-6 py-4 flex flex-wrap items-center gap-3 hover:bg-slate-50 transition-colors duration-150">
                          <button
                            onClick={() => setSelectedId(item.id)}
                            className="flex items-center gap-3 min-w-0 flex-1 text-start group"
                          >
                            <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-100 text-[#4F46E5] font-extrabold flex items-center justify-center">
                              {item.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate group-hover:text-[#4F46E5] transition-colors duration-150">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {t(`doc.${item.docType}`)} · {item.country} · {t('queue.submitted')} {item.submitted}
                              </p>
                            </div>
                          </button>
                          <div className="hidden sm:flex items-center gap-1.5">
                            {item.flags.length === 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1">
                                <CheckCircle size={13} weight="fill" />
                                {t('flags.none')}
                              </span>
                            ) : (
                              item.flags.map((f) => (
                                <span key={f} className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold px-2.5 py-1">
                                  <Warning size={13} weight="fill" />
                                  {t(`flags.${f}`)}
                                </span>
                              ))
                            )}
                          </div>
                          <div className="flex gap-2 ms-auto">
                            <button
                              onClick={() => decide(item.id, 'approved')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white text-sm font-bold px-3 py-2 hover:bg-emerald-700 active:scale-95 transition-all duration-150"
                            >
                              <Check size={15} weight="bold" />
                              {t('actions.approve')}
                            </button>
                            <button
                              onClick={() => decide(item.id, 'rejected')}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-600 text-white text-sm font-bold px-3 py-2 hover:bg-red-700 active:scale-95 transition-all duration-150"
                            >
                              <X size={15} weight="bold" />
                              {t('actions.reject')}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {/* Recent decisions */}
              <section className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100">
                  <h2 className="text-lg font-extrabold text-slate-900">{t('decisions.title')}</h2>
                  <Clock size={18} className="text-slate-400" />
                </div>
                {state.decisions.length === 0 ? (
                  <p className="px-6 py-6 text-sm text-slate-500">{t('decisions.empty')}</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {[...state.decisions].reverse().slice(0, 8).map((d) => {
                      const item = QUEUE_ITEMS.find((i) => i.id === d.id)
                      if (!item) return null
                      return (
                        <li key={`${d.id}-${d.at}`} className="px-5 sm:px-6 py-3 flex items-center gap-3">
                          {d.outcome === 'approved' ? (
                            <CheckCircle size={20} className="text-emerald-600 shrink-0" weight="fill" />
                          ) : (
                            <XCircle size={20} className="text-red-600 shrink-0" weight="fill" />
                          )}
                          <p className="font-bold text-slate-800 flex-1 truncate">{item.name}</p>
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              d.outcome === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {d.outcome === 'approved' ? t('decisions.approved') : t('decisions.rejected')}
                          </span>
                          <span className="text-xs text-slate-400 font-semibold">{fmtTime(d.at)}</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            </div>
          )}

          {view === 'checks' && (
            <section key="checks" className="animate-fade-slide mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <h2 className="text-lg font-extrabold text-slate-900 px-5 sm:px-6 py-4 border-b border-slate-100">{t('nav.checks')}</h2>
              <ul className="divide-y divide-slate-100">
                {CHECK_TYPES.map((c) => (
                  <li key={c.id} className="px-5 sm:px-6 py-4 flex items-center gap-3">
                    <ShieldCheck size={20} className="text-[#4F46E5]" />
                    <p className="font-bold text-slate-800 flex-1">{c.label}</p>
                    <button
                      role="switch"
                      aria-checked={state.checksEnabled[c.id]}
                      onClick={() =>
                        setState((s) => ({ ...s, checksEnabled: { ...s.checksEnabled, [c.id]: !s.checksEnabled[c.id] } }))
                      }
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ${
                        state.checksEnabled[c.id] ? 'bg-[#4F46E5]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          state.checksEnabled[c.id] ? 'translate-x-5 rtl:-translate-x-5' : ''
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {view === 'rules' && (
            <section key="rules" className="animate-fade-slide mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <h2 className="text-lg font-extrabold text-slate-900 px-5 sm:px-6 py-4 border-b border-slate-100">{t('nav.rules')}</h2>
              <ul className="divide-y divide-slate-100">
                {RULES.map((r) => (
                  <li key={r.id} className="px-5 sm:px-6 py-4 flex items-center gap-3">
                    <SlidersHorizontal size={20} className="text-[#4F46E5]" />
                    <p className="font-bold text-slate-800 flex-1">{r.label}</p>
                    <button
                      role="switch"
                      aria-checked={state.rulesEnabled[r.id]}
                      onClick={() =>
                        setState((s) => ({ ...s, rulesEnabled: { ...s.rulesEnabled, [r.id]: !s.rulesEnabled[r.id] } }))
                      }
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ${
                        state.rulesEnabled[r.id] ? 'bg-[#4F46E5]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          state.rulesEnabled[r.id] ? 'translate-x-5 rtl:-translate-x-5' : ''
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {view === 'team' && (
            <section key="team" className="animate-fade-slide mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <h2 className="text-lg font-extrabold text-slate-900 px-5 sm:px-6 py-4 border-b border-slate-100">{t('nav.team')}</h2>
              <ul className="divide-y divide-slate-100">
                {TEAM.map((m) => (
                  <li key={m.name} className="px-5 sm:px-6 py-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-[#4F46E5] font-extrabold flex items-center justify-center">
                      {m.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 truncate">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.role}</p>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        m.online ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {m.online ? '● Online' : '○ Offline'}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {view === 'settings' && (
            <section key="settings" className="animate-fade-slide mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <h2 className="text-lg font-extrabold text-slate-900 px-5 sm:px-6 py-4 border-b border-slate-100">{t('nav.settings')}</h2>
              <div className="p-5 sm:p-6 space-y-6">
                <div>
                  <p className="text-sm font-bold text-slate-700 mb-2">Language</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setLang('en')}
                      className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors duration-200 ${
                        lang === 'en' ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      English
                    </button>
                    <button
                      onClick={() => setLang('ar')}
                      className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors duration-200 ${
                        lang === 'ar' ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      العربية
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-700 mb-2">{t('actions.reset')}</p>
                  <button
                    onClick={resetDemo}
                    className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold py-2.5 px-4 hover:border-red-300 hover:text-red-600 transition-colors duration-200"
                  >
                    <ArrowCounterClockwise size={17} />
                    {t('actions.reset')}
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 animate-fade-slide">
          <div className="flex items-center gap-2 rounded-full bg-slate-900 text-white text-sm font-bold px-4 py-2.5 shadow-lg">
            <CheckCircle size={18} className="text-emerald-400" weight="fill" />
            {toast}
          </div>
        </div>
      )}
    </div>
  )
}
