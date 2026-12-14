
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, BarChart3, BrainCircuit, Check, CircleHelp,
  Clock3, Code2, Cpu, Database, Plus, Sparkles, Trash2,
  Zap, TrendingDown, TrendingUp, RefreshCw
} from 'lucide-react'
import {
  models,
  providers as providerNames,
  type Provider
} from './data/pricing'
import {
  calculatePortfolio,
  type WorkloadInput
} from './lib/costEngine'

type Workload = WorkloadInput

const getFirstModel = (provider: Provider) =>
  models.find(m => m.provider === provider)!

const initialWorkload: Workload = {
  id: 1,
  provider: 'OpenAI',
  model: getFirstModel('OpenAI').name,
  requests: '40000',
  inputTokens: '2000',
  outputTokens: '500',
  task: 'Chat',
  quality: 'Good enough is fine',
  cache: '60',
  batch: '20',
  committed: '0',
}

const currency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)

function App() {
  const [workloads, setWorkloads] = useState<Workload[]>(() => {
    try {
      const saved = localStorage.getItem('meterline_workloads')
      if (!saved) return [initialWorkload]

      const parsed = JSON.parse(saved) as Workload[]
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return [initialWorkload]
      }

      return parsed.map(item => {
        const provider: Provider = providerNames.includes(
          item.provider as Provider
        ) ? item.provider as Provider : 'OpenAI'

        const availableModels = models.filter(
          m => m.provider === provider
        )

        const selectedModel = availableModels.find(
          m => m.name === item.model
        )

        return {
          ...item,
          provider,
          model: selectedModel?.name ?? availableModels[0].name,
          committed: item.committed ?? '0',
        }
      })
    } catch {
      return [initialWorkload]
    }
  })

  const [description, setDescription] = useState('')
  const [activeTab, setActiveTab] = useState<'calculator' | 'results'>('calculator')
  const [hasAnalyzed, setHasAnalyzed] = useState(false)

  useEffect(() => {
    localStorage.setItem('meterline_workloads', JSON.stringify(workloads))
  }, [workloads])

  const portfolio = useMemo(
    () => calculatePortfolio(workloads),
    [workloads]
  )

  const updateWorkload = (
    id: number,
    key: keyof Workload,
    value: string
  ) => {
    setWorkloads(current =>
      current.map(item => {
        if (item.id !== id) return item

        const updated = { ...item, [key]: value }

        if (key === 'provider') {
          const firstModel = models.find(m => m.provider === value)
          if (firstModel) updated.model = firstModel.name
        }

        return updated
      })
    )
    setHasAnalyzed(false)
  }

  const addWorkload = () => {
    setWorkloads(current => [
      ...current,
      {
        ...initialWorkload,
        id: Math.max(0, ...current.map(w => w.id)) + 1,
        requests: '',
        inputTokens: '',
        outputTokens: '',
      },
    ])
    setHasAnalyzed(false)
  }

  const removeWorkload = (id: number) => {
    setWorkloads(current => current.filter(w => w.id !== id))
    setHasAnalyzed(false)
  }

  const analyseWorkloads = () => {
    const hasInvalidWorkload = workloads.some(w =>
      !w.requests.trim() ||
      !w.inputTokens.trim() ||
      !w.outputTokens.trim() ||
      !Number.isFinite(Number(w.requests)) ||
      !Number.isFinite(Number(w.inputTokens)) ||
      !Number.isFinite(Number(w.outputTokens)) ||
      Number(w.requests) < 0 ||
      Number(w.inputTokens) < 0 ||
      Number(w.outputTokens) < 0 ||
      Number(w.cache) < 0 ||
      Number(w.cache) > 100 ||
      Number(w.batch) < 0 ||
      Number(w.batch) > 100 ||
      Number(w.committed ?? '0') < 0 ||
      Number(w.committed ?? '0') > 100
    )

    if (hasInvalidWorkload) {
      alert('Please enter valid workload values. Percentages must be between 0 and 100.')
      return
    }

    setHasAnalyzed(true)
    setActiveTab('results')
    window.setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 100)
  }

  const resetAnalysis = () => {
    setHasAnalyzed(false)
    setActiveTab('calculator')
    document.getElementById('calculator')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  const fieldClass =
    'w-full rounded-xl border border-white/10 bg-[#101722] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-violet-400/70 focus:ring-2 focus:ring-violet-400/10'

  const labelClass =
    'mb-2 block text-xs font-medium tracking-wide text-slate-400'

  const positiveSavings = portfolio.monthlySavings >= 0

  return (
    <div className="min-h-screen bg-[#080b12] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#080b12]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/20">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight">
                meterline<span className="text-violet-400">.</span>
              </div>
              <div className="text-[10px] tracking-[0.2em] text-slate-500">
                COST OPTIMIZER
              </div>
            </div>
          </a>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <button onClick={resetAnalysis} className="transition hover:text-white">
              Calculator
            </button>
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Free analysis
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-12 lg:px-8 lg:pt-16">
        <section className="mx-auto mb-12 max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-4 py-2 text-xs font-medium text-violet-300">
            <Sparkles size={14} /> MAKE EVERY TOKEN COUNT
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Your AI bill can be
            <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              a lot smaller.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Find cheaper models, smarter routing and hidden savings in your LLM workload.
            Get a clear cost breakdown before changing a single line of code.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <Check size={14} className="text-emerald-400" /> No signup required
            </span>
            <span className="flex items-center gap-2">
              <Check size={14} className="text-emerald-400" /> Multi-provider analysis
            </span>
            <span className="flex items-center gap-2">
              <Check size={14} className="text-emerald-400" /> Transparent estimates
            </span>
          </div>
        </section>

        <section id="calculator" className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/[0.09] bg-[#0e141e] p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <BrainCircuit size={17} className="text-violet-400" />
                    Describe your workload
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Describe your AI usage. You can also enter everything manually below.
                  </p>
                </div>
                <span className="rounded-lg border border-violet-400/20 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-violet-300">
                  MANUAL + AI READY
                </span>
              </div>

              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                maxLength={2000}
                placeholder="Example: We run a support chatbot using an LLM for 40,000 conversations a month..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#080e18] p-4 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:border-violet-400/60"
              />

              <button
                onClick={() => alert('Natural-language AI intake is not connected yet. Please use the manual workload form below.')}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-400"
              >
                <Sparkles size={14} /> Structure my workload <ArrowRight size={14} />
              </button>

              <p className="mt-2 text-[11px] text-slate-600">
                Manual entry is available below. AI intake is not connected in this version.
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.09] bg-[#0e141e] p-5 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <BarChart3 size={17} className="text-cyan-400" />
                    Your workloads
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Add each distinct use case to get a more accurate estimate.
                  </p>
                </div>
                <span className="rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-slate-400">
                  {workloads.length} workload{workloads.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-5">
                {workloads.map((workload, index) => (
                  <div key={workload.id} className="rounded-xl border border-white/[0.08] bg-[#0a1019] p-4 sm:p-5">
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/15 text-xs text-violet-300">
                          {index + 1}
                        </span>
                        Workload {index + 1}
                      </div>

                      {workloads.length > 1 && (
                        <button
                          onClick={() => removeWorkload(workload.id)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-400/10 hover:text-red-300"
                          aria-label="Remove workload"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label>
                        <span className={labelClass}>CURRENT PROVIDER</span>
                        <select
                          className={fieldClass}
                          value={workload.provider}
                          onChange={e => updateWorkload(workload.id, 'provider', e.target.value)}
                        >
                          {providerNames.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        <span className={labelClass}>CURRENT MODEL</span>
                        <select
                          className={fieldClass}
                          value={workload.model}
                          onChange={e => updateWorkload(workload.id, 'model', e.target.value)}
                        >
                          {models.filter(m => m.provider === workload.provider).map(m => (
                            <option key={m.id} value={m.name}>{m.name}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        <span className={labelClass}>MONTHLY REQUESTS</span>
                        <input
                          className={fieldClass}
                          type="number"
                          min="0"
                          value={workload.requests}
                          onChange={e => updateWorkload(workload.id, 'requests', e.target.value)}
                          placeholder="e.g. 40000"
                        />
                      </label>

                      <label>
                        <span className={labelClass}>AVG. INPUT TOKENS / REQUEST</span>
                        <input
                          className={fieldClass}
                          type="number"
                          min="0"
                          value={workload.inputTokens}
                          onChange={e => updateWorkload(workload.id, 'inputTokens', e.target.value)}
                          placeholder="e.g. 2000"
                        />
                      </label>

                      <label>
                        <span className={labelClass}>AVG. OUTPUT TOKENS / REQUEST</span>
                        <input
                          className={fieldClass}
                          type="number"
                          min="0"
                          value={workload.outputTokens}
                          onChange={e => updateWorkload(workload.id, 'outputTokens', e.target.value)}
                          placeholder="e.g. 500"
                        />
                      </label>

                      <label>
                        <span className={labelClass}>TASK TYPE</span>
                        <select
                          className={fieldClass}
                          value={workload.task}
                          onChange={e => updateWorkload(workload.id, 'task', e.target.value)}
                        >
                          {[
                            'Chat',
                            'Classification / extraction',
                            'Summarisation',
                            'Code generation',
                            'RAG / Q&A',
                            'Agentic / multi-step',
                          ].map(t => <option key={t}>{t}</option>)}
                        </select>
                      </label>

                      <label className="sm:col-span-2">
                        <span className={labelClass}>QUALITY REQUIREMENT</span>
                        <select
                          className={fieldClass}
                          value={workload.quality}
                          onChange={e => updateWorkload(workload.id, 'quality', e.target.value)}
                        >
                          {[
                            'Must stay frontier',
                            'Good enough is fine',
                            'Cheapest that works',
                          ].map(q => <option key={q}>{q}</option>)}
                        </select>
                      </label>

                      <label>
                        <span className={labelClass}>REPEATED INPUT PREFIX</span>
                        <div className="relative">
                          <input
                            className={fieldClass}
                            type="number"
                            min="0"
                            max="100"
                            value={workload.cache}
                            onChange={e => updateWorkload(workload.id, 'cache', e.target.value)}
                          />
                          <span className="absolute right-3 top-3 text-xs text-slate-500">%</span>
                        </div>
                        <span className="mt-1 block text-[10px] text-slate-600">
                          Shared system prompt or context
                        </span>
                      </label>

                      <label>
                        <span className={labelClass}>CAN WAIT UP TO 24 HOURS</span>
                        <div className="relative">
                          <input
                            className={fieldClass}
                            type="number"
                            min="0"
                            max="100"
                            value={workload.batch}
                            onChange={e => updateWorkload(workload.id, 'batch', e.target.value)}
                          />
                          <span className="absolute right-3 top-3 text-xs text-slate-500">%</span>
                        </div>
                        <span className="mt-1 block text-[10px] text-slate-600">
                          Potential batch-eligible requests
                        </span>
                      </label>

                      <label className="sm:col-span-2">
                        <span className={labelClass}>METERLINE COMMITTED CAPACITY</span>
                        <div className="relative">
                          <input
                            className={fieldClass}
                            type="number"
                            min="0"
                            max="100"
                            value={workload.committed ?? '0'}
                            onChange={e => updateWorkload(workload.id, 'committed', e.target.value)}
                          />
                          <span className="absolute right-3 top-3 text-xs text-slate-500">%</span>
                        </div>
                        <span className="mt-1 block text-[10px] text-slate-600">
                          Share of non-batch spend eligible for an assumed 20% commitment discount
                        </span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addWorkload}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-3 text-sm font-medium text-slate-400 transition hover:border-violet-400/50 hover:bg-violet-400/[0.04] hover:text-violet-300"
              >
                <Plus size={16} /> Add another workload
              </button>

              <button
                onClick={analyseWorkloads}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/15 transition hover:brightness-110"
              >
                Analyse my AI spend <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.12] to-[#111827] p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles size={16} className="text-violet-300" />
                What you'll discover
              </div>

              <div className="mt-6 space-y-5">
                {[
                  { icon: BarChart3, title: 'Your current spend', desc: 'Understand what your workload costs today.' },
                  { icon: Cpu, title: 'Cheaper model choices', desc: 'Compare quality tiers and model trade-offs.' },
                  { icon: Database, title: 'Hidden pricing levers', desc: 'Explore caching, batching and commitment assumptions.' },
                  { icon: Clock3, title: 'Annual savings', desc: 'See the potential impact over 12 months.' },
                ].map(item => (
                  <div key={item.title} className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-violet-300">
                      <item.icon size={17} />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{item.title}</div>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CircleHelp size={16} className="text-cyan-300" />
                Built for engineering teams
              </div>
              <p className="mt-3 text-xs leading-6 text-slate-400">
                Transparent assumptions. Indicative pricing snapshot. No guaranteed savings.
                You stay in control of every recommendation.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {providerNames.map(name => (
                  <span key={name} className="rounded-lg border border-white/[0.08] px-2.5 py-1.5 text-[10px] text-slate-400">
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 py-2 text-[11px] text-slate-600">
              <Code2 size={13} /> Built for teams that ship with AI
            </div>
          </aside>
        </section>

        {hasAnalyzed && activeTab === 'results' && (
          <section id="results" className="mt-12 scroll-mt-24 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-violet-300">
                  <BarChart3 size={17} /> ANALYSIS RESULTS
                </div>
                <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                  Your LLM cost breakdown
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Deterministic estimates based on your entered workload and the local pricing catalogue.
                </p>
              </div>
              <button
                onClick={resetAnalysis}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs text-slate-300 transition hover:bg-white/[0.05]"
              >
                <RefreshCw size={14} /> Edit workloads
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5">
                <div className="text-xs text-slate-500">CURRENT MONTHLY SPEND</div>
                <div className="mt-3 text-2xl font-semibold tabular-nums">
                  {currency(portfolio.currentSpend)}
                </div>
                <div className="mt-2 text-xs text-slate-500">Before optimization</div>
              </div>

              <div className="rounded-2xl border border-violet-400/20 bg-violet-500/[0.07] p-5">
                <div className="text-xs text-violet-300">OPTIMIZED MONTHLY SPEND</div>
                <div className="mt-3 text-2xl font-semibold tabular-nums">
                  {currency(portfolio.optimizedSpend)}
                </div>
                <div className="mt-2 text-xs text-slate-500">After selected recommendations</div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5">
                <div className="text-xs text-slate-500">
                  {positiveSavings ? 'ESTIMATED MONTHLY SAVINGS' : 'ESTIMATED MONTHLY INCREASE'}
                </div>
                <div className={`mt-3 text-2xl font-semibold tabular-nums ${positiveSavings ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {currency(Math.abs(portfolio.monthlySavings))}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {portfolio.savingsPercent.toFixed(1)}% of current spend
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5">
                <div className="text-xs text-slate-500">ANNUAL IMPACT</div>
                <div className={`mt-3 text-2xl font-semibold tabular-nums ${positiveSavings ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {currency(Math.abs(portfolio.annualSavings))}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {positiveSavings ? 'Potential annual savings' : 'Potential annual increase'}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5 sm:p-7">
              <h3 className="text-sm font-semibold">Monthly spend comparison</h3>
              <p className="mt-1 text-xs text-slate-500">
                Current estimated spend compared with the recommended configuration.
              </p>

              <div className="mt-6 space-y-5">
                {[
                  { label: 'Current spend', amount: portfolio.currentSpend, color: 'bg-slate-500' },
                  { label: 'Optimized spend', amount: portfolio.optimizedSpend, color: 'bg-violet-500' },
                ].map(item => {
                  const max = Math.max(
                    portfolio.currentSpend,
                    portfolio.optimizedSpend,
                    1
                  )
                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-400">{item.label}</span>
                        <span className="font-semibold tabular-nums">{currency(item.amount)}</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${Math.max(0, Math.min(100, item.amount / max * 100))}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5 sm:p-7">
              <h3 className="text-sm font-semibold">Portfolio savings breakdown</h3>
              <p className="mt-1 text-xs text-slate-500">
                Estimated savings from the recommended models and selected pricing levers.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Cache savings', value: portfolio.cacheSavings },
                  { label: 'Batch savings', value: portfolio.batchSavings },
                  { label: 'Committed capacity', value: portfolio.committedSavings },
                ].map(item => (
                  <div key={item.label} className="rounded-xl bg-white/[0.03] p-4">
                    <div className="text-xs text-slate-500">{item.label}</div>
                    <div className="mt-2 text-lg font-semibold text-emerald-300">
                      {currency(item.value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#0e141e] p-5 sm:p-7">
              <div className="mb-5">
                <h3 className="text-sm font-semibold">Workload recommendations</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Individual model recommendations and estimated monthly costs.
                </p>
              </div>

              <div className="space-y-5">
                {portfolio.results.map((result, index) => (
                  <div key={result.id} className="rounded-xl border border-white/[0.08] bg-[#0a1019] p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/15 text-xs text-violet-300">
                          {index + 1}
                        </span>
                        Workload {index + 1}
                      </div>
                      <div className={`flex items-center gap-1.5 text-xs ${result.savings >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                        {result.savings >= 0
                          ? <TrendingDown size={14} />
                          : <TrendingUp size={14} />}
                        {result.savings >= 0 ? 'Potential savings' : 'Cost increase'}: {currency(Math.abs(result.savings))}
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl bg-white/[0.03] p-4">
                        <div className="text-[10px] tracking-wider text-slate-500">CURRENT MODEL</div>
                        <div className="mt-2 text-sm font-semibold">{result.currentModel.name}</div>
                        <div className="mt-1 text-xs text-slate-500">{result.currentModel.provider}</div>
                        <div className="mt-3 text-lg font-semibold tabular-nums">
                          {currency(result.currentCost)}
                          <span className="ml-1 text-[10px] font-normal text-slate-500">/ month</span>
                        </div>
                      </div>

                      <div className="rounded-xl border border-violet-400/20 bg-violet-500/[0.05] p-4">
                        <div className="text-[10px] tracking-wider text-violet-300">RECOMMENDED MODEL</div>
                        <div className="mt-2 text-sm font-semibold">{result.recommendedModel.name}</div>
                        <div className="mt-1 text-xs text-slate-500">{result.recommendedModel.provider}</div>
                        <div className="mt-3 text-lg font-semibold tabular-nums">
                          {currency(result.optimizedCost)}
                          <span className="ml-1 text-[10px] font-normal text-slate-500">/ month</span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-6 text-slate-400">
                      {result.reason}
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-500">CACHE SAVINGS</div>
                        <div className="mt-1 text-sm font-semibold text-emerald-300">
                          {currency(result.cacheSavings)}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-500">BATCH SAVINGS</div>
                        <div className="mt-1 text-sm font-semibold text-emerald-300">
                          {currency(result.batchSavings)}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white/[0.03] p-3">
                        <div className="text-[10px] text-slate-500">COMMITTED CAPACITY</div>
                        <div className="mt-1 text-sm font-semibold text-emerald-300">
                          {currency(result.committedSavings)}
                        </div>
                        <div className="mt-1 text-[10px] text-slate-500">
                          Assumed 20% discount
                        </div>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="mb-3 text-xs font-semibold text-slate-300">
                        Top eligible model alternatives
                      </div>
                      {result.alternatives.length > 0 ? (
                        <div className="space-y-2">
                          {result.alternatives.map((alternative, altIndex) => (
                            <div key={alternative.model.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] px-3 py-3">
                              <div className="flex items-center gap-3">
                                <span className="text-xs text-slate-500">#{altIndex + 1}</span>
                                <div>
                                  <div className="text-xs font-medium">{alternative.model.name}</div>
                                  <div className="mt-1 text-[10px] text-slate-500">
                                    {alternative.model.provider}
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs font-semibold tabular-nums">
                                {currency(alternative.monthlyCost)} / mo
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-amber-300">
                          No eligible alternative is available in the current catalogue.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <CircleHelp size={16} /> Important estimate limitations
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-5 text-slate-400">
                <li>Results depend on the model names and rates in the local pricing catalogue. Verify these against official provider pricing before making purchasing decisions.</li>
                <li>Quality tiers are planning heuristics, not guaranteed benchmark equivalence. Task-specific benchmark evaluation is not implemented.</li>
                <li>Cache and batch savings assume the entered percentages are eligible. Actual provider eligibility and pricing rules may differ.</li>
                <li>Meterline commitment assumes a 20% discount on the selected share of non-batch spend. Actual contract eligibility and discount terms must be confirmed.</li>
                <li>Model routing is a catalogue-based cost heuristic, not live intelligent request routing.</li>
              </ul>
            </div>
          </section>
        )}

        <footer id="about" className="mt-16 border-t border-white/[0.07] pt-7 text-center text-xs text-slate-600">
          <p>© 2026 Meterline Cost Optimizer · Make every token count.</p>
          <p className="mt-2">
            Estimates are based on the local pricing catalogue and stated workload assumptions.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App
