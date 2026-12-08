import { useEffect, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  CircleDollarSign,
  Compass,
  ExternalLink,
  Gauge,
  Layers3,
  Menu,
  ReceiptText,
  RefreshCw,
  SlidersHorizontal,
  TrendingUp,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { useSolanaWallet } from './wallet'

type MarketPrice = {
  id: string
  prices: Record<string, number | null>
  change24h: Record<string, number | null>
  lastUpdatedAt: string | null
}

type MarketState = {
  prices: Record<string, MarketPrice>
  fetchedAt: string | null
  loading: boolean
  error: string | null
  refresh: () => void
}

const spendOrder = [
  {
    id: 'usd-coin',
    rank: '01',
    symbol: 'USDC',
    name: 'USD Coin',
    action: 'Use first',
    reason: 'Stable value and deep liquidity make this the cleanest asset for your next expense.',
    liquidity: 'Very high',
    liquidityWidth: '96%',
    volatility: 'Low',
    volatilityTone: 'low',
    tone: 'stable',
  },
  {
    id: 'solana',
    rank: '02',
    symbol: 'SOL',
    name: 'Solana',
    action: 'Use after USDC',
    reason: 'Liquid enough for everyday spending, but its price movement can change your runway.',
    liquidity: 'High',
    liquidityWidth: '78%',
    volatility: 'Medium',
    volatilityTone: 'medium',
    tone: 'sol',
  },
  {
    id: 'jupiter-exchange-solana',
    rank: '03',
    symbol: 'JUP',
    name: 'Jupiter',
    action: 'Hold for now',
    reason: 'A meaningful unrealised gain is better preserved until a planned expense needs it.',
    liquidity: 'Medium',
    liquidityWidth: '54%',
    volatility: 'Medium',
    volatilityTone: 'medium',
    tone: 'jup',
  },
  {
    id: 'bonk',
    rank: '04',
    symbol: 'BONK',
    name: 'Bonk',
    action: 'Avoid selling',
    reason: 'Lower liquidity and higher volatility could create unnecessary price impact.',
    liquidity: 'Low',
    liquidityWidth: '29%',
    volatility: 'High',
    volatilityTone: 'high',
    tone: 'bonk',
  },
] as const

type Expense = { id: string; label: string; date: string; amount: string; amountValue: number; offsetDays: number; asset: string; tone: 'stable' | 'sol'; recurrence: 'once' | 'monthly' }

const defaultExpenses: Expense[] = [
  { id: 'rent-demo', label: 'Rent', date: '12 Dec', amount: '€900', amountValue: 900, offsetDays: 8, asset: 'USDC', tone: 'stable', recurrence: 'once' },
  { id: 'groceries-demo', label: 'Groceries', date: '15 Dec', amount: '€140', amountValue: 140, offsetDays: 11, asset: 'USDC', tone: 'stable', recurrence: 'once' },
  { id: 'internet-demo', label: 'Internet', date: '18 Dec', amount: '€42', amountValue: 42, offsetDays: 14, asset: 'SOL', tone: 'sol', recurrence: 'once' },
]

const marketIds = spendOrder.map(asset => asset.id).join(',')
const MONTHLY_BUDGET = 1200
const DAYS_PER_MONTH = 30.4375
const DAILY_BUDGET = MONTHLY_BUDGET / DAYS_PER_MONTH
const EXPENSES_STORAGE_KEY = 'spendable.expenses.v1'

type WalletState = ReturnType<typeof useSolanaWallet>

type LiveHolding = { mint: string; symbol: string; name: string; coingeckoId: string | null; quantity: number; price: number | null; value: number | null; supported: boolean }
type LivePortfolio = { holdings: LiveHolding[]; total: number; pricedCount: number; unpricedCount: number }
type ProjectionPoint = { day: number; balance: number }

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') return false
  const expense = value as Partial<Expense>
  return typeof expense.id === 'string' && typeof expense.label === 'string' && typeof expense.date === 'string' && typeof expense.amount === 'string' && typeof expense.amountValue === 'number' && expense.amountValue > 0 && typeof expense.offsetDays === 'number' && expense.offsetDays >= 0 && typeof expense.asset === 'string' && (expense.tone === 'stable' || expense.tone === 'sol') && (expense.recurrence === 'once' || expense.recurrence === 'monthly')
}

function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return defaultExpenses
  try {
    const stored = JSON.parse(window.localStorage.getItem(EXPENSES_STORAGE_KEY) || 'null') as Expense[] | null
    const validExpenses = Array.isArray(stored) ? stored.filter(isExpense) : []
    return validExpenses.length > 0 ? validExpenses : defaultExpenses
  } catch {
    return defaultExpenses
  }
}

export function DashboardApp() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const isSpendOrder = window.location.pathname.includes('spend-order')
  const market = useMarketPrices()
  const wallet = useSolanaWallet()
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)

  useEffect(() => {
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses))
  }, [expenses])

  return (
    <div className="dashboard-shell">
      <aside className={mobileOpen ? 'dashboard-sidebar dashboard-sidebar--open' : 'dashboard-sidebar'}>
        <div className="dashboard-brand-row"><a className="brand" href="/" aria-label="Back to Spendable home"><span className="brand-mark"><span /></span><span>spendable</span></a><button className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close dashboard navigation"><X size={18} /></button></div>
        <div className="demo-badge"><span /> {wallet.address ? 'Connected wallet · read-only' : 'Wallet not connected · read-only'}</div>
        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          <span className="dashboard-nav-label">Workspace</span>
          <a className={!isSpendOrder ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app"><Layers3 size={16} /> Overview</a>
          <a className={isSpendOrder ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app/spend-order"><Compass size={16} /> Spend order</a>
          <a className="dashboard-nav-item dashboard-nav-item--muted" href="/app"><ReceiptText size={16} /> Expenses <span className="coming-pill">Soon</span></a>
          <a className="dashboard-nav-item dashboard-nav-item--muted" href="/app"><BarChart3 size={16} /> Scenarios <span className="coming-pill">Soon</span></a>
          <span className="dashboard-nav-label dashboard-nav-label--lower">Account</span>
          <a className="dashboard-nav-item dashboard-nav-item--muted" href="/app"><SlidersHorizontal size={16} /> Settings</a>
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-help"><CircleAlert size={16} /><div><strong>Built for decisions</strong><span>Not a trading terminal.</span></div></div><a className="back-home" href="/"><ArrowRight size={14} /> Back to landing page</a></div>
      </aside>
      {mobileOpen && <button className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}
      <main className="dashboard-main">
        <header className="dashboard-topbar"><button className="dashboard-menu" onClick={() => setMobileOpen(true)} aria-label="Open dashboard navigation"><Menu size={20} /></button><div className="dashboard-breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{isSpendOrder ? 'Spend order' : 'Overview'}</strong></div><div className="topbar-actions"><span className={market.error || wallet.error ? 'data-freshness data-freshness--error' : 'data-freshness'}><span /> {wallet.loading ? 'Wallet data refreshing' : marketStatus(market)}</span><button id="wallet-connect" className="wallet-chip" onClick={() => wallet.address ? void wallet.disconnect() : void wallet.connect()} title={wallet.address ? 'Disconnect wallet' : 'Connect a read-only wallet'}><span className="wallet-chip-icon">◎</span><span>{wallet.address ? shortAddress(wallet.address) : wallet.connecting ? 'Connecting...' : 'Connect wallet'}</span><ChevronRight size={13} /></button></div></header>
        {isSpendOrder ? <SpendOrderView market={market} wallet={wallet} /> : <RunwayView market={market} wallet={wallet} expenses={expenses} setExpenses={setExpenses} />}
      </main>
    </div>
  )
}

function useMarketPrices(): MarketState {
  const [refreshToken, setRefreshToken] = useState(0)
  const [state, setState] = useState<Omit<MarketState, 'refresh'>>({ prices: {}, fetchedAt: null, loading: true, error: null })

  useEffect(() => {
    const controller = new AbortController()
    setState(current => ({ ...current, loading: true, error: null }))

    fetch(`/api/coingecko/prices?ids=${marketIds}&vs_currencies=eur`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Market data could not be refreshed.')
        return response.json() as Promise<{ data: MarketPrice[]; fetchedAt: string }>
      })
      .then(payload => {
        const prices = Object.fromEntries(payload.data.map(item => [item.id, item]))
        setState({ prices, fetchedAt: payload.fetchedAt, loading: false, error: null })
      })
      .catch(error => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState(current => ({ ...current, loading: false, error: 'Market data is temporarily unavailable.' }))
      })

    return () => controller.abort()
  }, [refreshToken])

  return { ...state, refresh: () => setRefreshToken(token => token + 1) }
}

function marketStatus(market: MarketState) {
  if (market.loading && !market.fetchedAt) return 'Loading market data'
  if (market.error) return 'Market data unavailable'
  if (market.fetchedAt) return `Market data synced ${new Date(market.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  return 'Market data pending'
}

function marketLabel(market: MarketState, wallet?: WalletState) {
  if (market.loading && !market.fetchedAt) return wallet?.snapshot ? 'Connected wallet · loading prices' : 'Wallet not connected · loading prices'
  if (market.error) return wallet?.snapshot ? 'Connected wallet · market data unavailable' : 'Wallet not connected · market data unavailable'
  return wallet?.snapshot ? 'Connected wallet · live valuation' : 'Wallet not connected · live market prices'
}

function shortAddress(address: string) {
  return `${address.slice(0, 4)}...${address.slice(-4)}`
}

function formatMarketPrice(assetId: string, market: MarketState) {
  const price = market.prices[assetId]?.prices.eur
  if (typeof price !== 'number') return 'Price unavailable'
  const digits = price < 1 ? 4 : 2
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: digits }).format(price)
}

function formatMarketChange(assetId: string, market: MarketState) {
  const change = market.prices[assetId]?.change24h.eur
  if (typeof change !== 'number') return null
  return `${change >= 0 ? '+' : ''}${change.toFixed(2)}% 24h`
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(value)
}

function formatCompactCurrency(value: number) {
  if (value >= 1000) return `€${(value / 1000).toFixed(1)}k`
  return `€${Math.round(value)}`
}

function chartX(day: number, rangeDays: number) {
  return (day / Math.max(1, rangeDays)) * 800
}

function chartY(balance: number, maxBalance: number) {
  return 250 - (balance / Math.max(1, maxBalance)) * 236
}

function getLivePortfolio(snapshot: NonNullable<WalletState['snapshot']> | null, market: MarketState): LivePortfolio {
  if (!snapshot) return { holdings: [], total: 0, pricedCount: 0, unpricedCount: 0 }
  const holdingMap = new Map<string, LiveHolding>()
  const addHolding = (holding: LiveHolding) => {
    const key = holding.coingeckoId || holding.mint
    const current = holdingMap.get(key)
    if (!current) {
      holdingMap.set(key, holding)
      return
    }
    current.quantity += holding.quantity
    current.value = current.price === null ? null : current.quantity * current.price
  }

  const solPrice = market.prices[snapshot.sol.coingeckoId]?.prices.eur
  addHolding({ mint: snapshot.sol.mint, symbol: snapshot.sol.symbol, name: snapshot.sol.name, coingeckoId: snapshot.sol.coingeckoId, quantity: snapshot.sol.quantity, price: typeof solPrice === 'number' ? solPrice : null, value: typeof solPrice === 'number' ? snapshot.sol.quantity * solPrice : null, supported: snapshot.sol.supported })
  snapshot.tokens.forEach(token => {
    const price = token.coingeckoId ? market.prices[token.coingeckoId]?.prices.eur : undefined
    addHolding({ mint: token.mint, symbol: token.symbol || 'Unknown', name: token.name || 'Unpriced token', coingeckoId: token.coingeckoId, quantity: Number(token.quantity), price: typeof price === 'number' ? price : null, value: typeof price === 'number' ? Number(token.quantity) * price : null, supported: token.supported })
  })

  const holdings = [...holdingMap.values()]
  return { holdings, total: holdings.reduce((sum, holding) => sum + (holding.value || 0), 0), pricedCount: holdings.filter(holding => holding.value !== null).length, unpricedCount: holdings.filter(holding => holding.value === null).length }
}

function getLiveAssetValue(assetId: string, portfolio: LivePortfolio) {
  return portfolio.holdings.find(holding => holding.coingeckoId === assetId)?.value ?? null
}

function getScheduledExpenses(expenses: Expense[], horizon = 365) {
  return expenses.flatMap(expense => {
    const occurrences: Expense[] = []
    for (let offsetDays = expense.offsetDays; offsetDays <= horizon; offsetDays += expense.recurrence === 'monthly' ? 30 : horizon + 1) {
      occurrences.push({ ...expense, offsetDays })
    }
    return occurrences
  })
}

function balanceAtDay(startingValue: number, day: number, solValue: number, solShock: number, expenses: Expense[]) {
  const shockedStart = Math.max(0, startingValue - solValue * solShock)
  const scheduledExpenses = getScheduledExpenses(expenses, day).reduce((sum, expense) => sum + expense.amountValue, 0)
  return Math.max(0, shockedStart - DAILY_BUDGET * day - scheduledExpenses)
}

function buildProjection(portfolio: LivePortfolio, rangeDays: number, solShock: number, expenses: Expense[]): ProjectionPoint[] {
  const solValue = portfolio.holdings.find(holding => holding.coingeckoId === 'solana')?.value || 0
  const steps = [0, Math.round(rangeDays / 3), Math.round((rangeDays * 2) / 3), rangeDays]
  return steps.map(day => ({ day, balance: balanceAtDay(portfolio.total, day, solValue, solShock, expenses) }))
}

function getProjectionPath(points: ProjectionPoint[], height = 250) {
  const maxBalance = Math.max(1, ...points.map(point => point.balance))
  const line = points.map((point, index) => {
    const x = (point.day / Math.max(1, points[points.length - 1].day)) * 800
    const y = height - (point.balance / maxBalance) * (height - 14)
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
  return { line, fill: `${line} L800,${height} L0,${height} Z`, maxBalance }
}

function getRunway(portfolio: LivePortfolio, expenses: Expense[], solShock = 0) {
  if (portfolio.total <= 0) return null
  const solValue = portfolio.holdings.find(holding => holding.coingeckoId === 'solana')?.value || 0
  const depletionDay = Array.from({ length: 366 }, (_, day) => day).find(day => balanceAtDay(portfolio.total, day, solValue, solShock, expenses) <= 0)
  const downsideDay = Array.from({ length: 366 }, (_, day) => day).find(day => balanceAtDay(portfolio.total, day, solValue, 0.2, expenses) <= 0)
  return {
    days: depletionDay ?? 365,
    downsideDays: downsideDay ?? 365,
  }
}

function RunwayView({ market, wallet, expenses, setExpenses }: { market: MarketState; wallet: WalletState; expenses: Expense[]; setExpenses: React.Dispatch<React.SetStateAction<Expense[]>> }) {
  const [range, setRange] = useState('90 days')
  const [scenario, setScenario] = useState<'base' | 'sol-downside'>('base')
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [form, setForm] = useState({ label: '', amount: '', offsetDays: '7', asset: 'USDC', recurrence: 'once' as Expense['recurrence'] })
  const portfolio = getLivePortfolio(wallet.snapshot, market)
  const rangeDays = Number(range.replace(' days', ''))
  const scenarioShock = scenario === 'sol-downside' ? 0.2 : 0
  const runway = getRunway(portfolio, expenses, scenarioShock)
  const baseRunway = getRunway(portfolio, expenses)
  const hasLiveValuation = Boolean(wallet.snapshot && portfolio.pricedCount > 0)
  const projection = hasLiveValuation ? buildProjection(portfolio, rangeDays, scenarioShock, expenses) : []
  const chart = projection.length ? getProjectionPath(projection) : null
  const hasLiveRunway = Boolean(hasLiveValuation && runway)
  const walletValue = hasLiveValuation ? formatCurrency(portfolio.total) : '—'
  const runwayDays = hasLiveRunway && runway ? Math.floor(runway.days).toString() : '—'
  const downsideNote = hasLiveRunway && baseRunway ? `${Math.floor(baseRunway.downsideDays)} days if SOL falls 20%` : 'Connect a wallet for live runway'
  const addExpense = (event: React.FormEvent) => {
    event.preventDefault()
    const amountValue = Number(form.amount)
    const offsetDays = Number(form.offsetDays)
    if (!form.label.trim() || !Number.isFinite(amountValue) || amountValue <= 0 || !Number.isFinite(offsetDays) || offsetDays < 0) return
    const tone = form.asset === 'USDC' ? 'stable' : 'sol'
    setExpenses(current => [...current, { id: `user-${Date.now()}`, label: form.label.trim(), date: `In ${offsetDays}d`, amount: `€${amountValue.toFixed(0)}`, amountValue, offsetDays, asset: form.asset, tone, recurrence: form.recurrence }])
    setForm({ label: '', amount: '', offsetDays: '7', asset: 'USDC', recurrence: 'once' })
    setShowExpenseForm(false)
  }
  return <div className="dashboard-content"><div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> Wednesday, 04 December</div><h1>Your wallet, made <em>legible.</em></h1><p>Here is the decision-ready view of your crypto spending plan.</p></div><span className="preview-label"><span /> {marketLabel(market, wallet)}</span></div>
    <div className="dashboard-metrics"><DashboardMetric label={hasLiveRunway ? 'Live runway' : 'Runway unavailable'} value={runwayDays} suffix={hasLiveRunway ? 'days' : ''} note={downsideNote} tone="green" icon={Gauge} /><DashboardMetric label="Portfolio value" value={walletValue} suffix="" note={hasLiveValuation ? `${portfolio.pricedCount} priced · ${portfolio.unpricedCount} unpriced` : 'Connect a wallet for live valuation'} icon={Wallet} /><DashboardMetric label="Monthly budget" value="€1,200" suffix="" note="€39.42 per day" icon={CalendarDays} /></div>
    <div className="dashboard-primary-grid"><section className="dashboard-card runway-card"><div className="card-header"><div><span className="card-kicker">Wallet runway</span><h2>{hasLiveRunway ? 'Expense-driven projection' : 'Live projection'}</h2></div><div className="runway-controls"><div className="range-switcher" aria-label="Runway range">{['30 days', '60 days', '90 days'].map(option => <button className={range === option ? 'range-button range-button--active' : 'range-button'} key={option} onClick={() => setRange(option)} disabled={!hasLiveValuation}>{option.replace(' days', 'd')}</button>)}</div><div className="range-switcher" aria-label="Runway scenario"><button className={scenario === 'base' ? 'range-button range-button--active' : 'range-button'} onClick={() => setScenario('base')} disabled={!hasLiveValuation}>Base</button><button className={scenario === 'sol-downside' ? 'range-button range-button--active' : 'range-button'} onClick={() => setScenario('sol-downside')} disabled={!hasLiveValuation}>SOL -20%</button></div></div></div>{chart ? <><div className="runway-chart-large"><div className="chart-y-labels"><span>{formatCompactCurrency(chart.maxBalance)}</span><span>{formatCompactCurrency(chart.maxBalance * .67)}</span><span>{formatCompactCurrency(chart.maxBalance * .33)}</span><span>€0</span></div><div className="large-chart-area"><div className="large-chart-grid"><i /><i /><i /><i /></div><svg viewBox="0 0 800 250" preserveAspectRatio="none" role="img" aria-label={`${scenario === 'base' ? 'Base' : 'SOL downside'} expense-driven wallet projection for ${range}` }><path className="large-chart-fill" d={chart.fill} /><path className="large-chart-line" d={chart.line} />{projection.map((point, index) => <circle key={point.day} cx={chartX(point.day, rangeDays)} cy={chartY(point.balance, chart.maxBalance)} r="5" className={index === projection.length - 1 ? 'chart-point chart-point--end' : 'chart-point'} />)}</svg><div className="large-chart-x"><span>Today</span><span>{Math.round(rangeDays / 3)}d</span><span>{Math.round((rangeDays * 2) / 3)}d</span><span>{rangeDays}d</span></div></div></div><div className="chart-footnote"><span><i className="dot dot--green" /> {scenario === 'base' ? 'Base plan' : 'SOL -20% scenario'}</span><span><i className="dot dot--live" /> Includes €1,200 budget + planned expenses</span><button className="refresh-button" onClick={market.refresh} disabled={market.loading}><RefreshCw size={13} className={market.loading ? 'spin' : ''} /> {market.loading ? 'Refreshing' : 'Refresh data'}</button></div></> : <div className="runway-empty-state"><Wallet size={22} /><strong>Connect a Solana wallet to calculate runway.</strong><span>Spendable uses supported live holdings, CoinGecko EUR prices and your saved expense schedule. It never invents a balance or runway estimate.</span></div>}</section><RecommendationCard live={hasLiveValuation} /></div>
    <div className="dashboard-secondary-grid"><section className="dashboard-card expenses-card"><div className="card-header"><div><span className="card-kicker">Coming up</span><h2>Planned expenses</h2></div><button className="card-link" onClick={() => setShowExpenseForm(value => !value)}>{showExpenseForm ? 'Close' : 'Manage'} <ArrowRight size={14} /></button></div>{showExpenseForm && <form className="expense-form" onSubmit={addExpense}><label>Name<input value={form.label} onChange={event => setForm({ ...form, label: event.target.value })} placeholder="e.g. Phone bill" /></label><label>Amount (€)<input type="number" min="0.01" step="0.01" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} placeholder="55" /></label><label>Due in (days)<input type="number" min="0" value={form.offsetDays} onChange={event => setForm({ ...form, offsetDays: event.target.value })} /></label><label>Asset<select value={form.asset} onChange={event => setForm({ ...form, asset: event.target.value })}><option>USDC</option><option>SOL</option><option>JUP</option><option>BONK</option></select></label><label>Repeats<select value={form.recurrence} onChange={event => setForm({ ...form, recurrence: event.target.value as Expense['recurrence'] })}><option value="once">One time</option><option value="monthly">Monthly</option></select></label><button className="expense-submit" type="submit">Save expense</button><button className="expense-cancel" type="button" onClick={() => setShowExpenseForm(false)}>Cancel</button></form>}<div className="expense-list">{expenses.map(expense => <div className="expense-row" key={expense.id}><div className={`expense-icon expense-icon--${expense.tone}`}><ReceiptText size={15} /></div><div className="expense-name"><strong>{expense.label}</strong><span>{expense.date} · {expense.recurrence === 'monthly' ? 'monthly' : 'planned'}</span></div><div className="expense-amount"><strong>{expense.amount}</strong><span>{expense.asset}</span></div>{expense.id.startsWith('user-') && <button className="expense-delete" aria-label={`Remove ${expense.label}`} onClick={() => setExpenses(current => current.filter(item => item.id !== expense.id))}><Trash2 size={14} /></button>}</div>)}</div><button className="add-expense" onClick={() => setShowExpenseForm(true)}><span>+</span> Add an expense</button></section><section className="dashboard-card order-preview-card"><div className="card-header"><div><span className="card-kicker">The decision layer</span><h2>Spend order</h2></div><a className="card-link" href="/app/spend-order">View all <ArrowRight size={14} /></a></div><p className="card-lede">Which asset should cover the next expense?</p><div className="order-mini-list">{spendOrder.slice(0, 3).map(asset => <MiniOrderRow asset={asset} market={market} portfolio={portfolio} key={asset.symbol} />)}</div></section></div>
    {wallet.error && <div className="wallet-alert"><CircleAlert size={15} /><span>{wallet.error}</span><button onClick={() => void wallet.refresh()}>Retry</button></div>}
    <div className="dashboard-disclaimer"><CircleAlert size={15} /><span>{hasLiveRunway ? `Runway uses ${formatCurrency(portfolio.total)} of supported holdings divided by a €${DAILY_BUDGET.toFixed(2)} daily budget. Unknown tokens are excluded.` : wallet.snapshot ? 'Wallet connected, but supported live prices are not available for a runway calculation yet.' : 'Connect Phantom for a read-only Solana snapshot. Spendable does not show fabricated wallet balances or runway.'}</span><a href="/">Learn about the data model <ExternalLink size={13} /></a></div>
  </div>
}

function SpendOrderView({ market, wallet }: { market: MarketState; wallet: WalletState }) {
  const [filter, setFilter] = useState('All assets')
  const visibleAssets = filter === 'Stable only' ? spendOrder.filter(asset => asset.tone === 'stable') : spendOrder
  const portfolio = getLivePortfolio(wallet.snapshot, market)
  const hasLiveValuation = Boolean(wallet.snapshot && portfolio.pricedCount > 0)
  const walletValue = hasLiveValuation ? formatCurrency(portfolio.total) : '—'
  return <div className="dashboard-content"><div className="dashboard-heading dashboard-heading--order"><div><div className="eyebrow"><span className="eyebrow-dot" /> Spend order</div><h1>What to use <em>next.</em></h1><p>Ranked for everyday spending, not for trading.</p></div><div className="order-heading-actions"><button className="filter-button"><SlidersHorizontal size={15} /> Filters</button><span className="preview-label"><span /> {marketLabel(market, wallet)}</span></div></div>
    <section className="order-summary"><div className="order-summary-copy"><span className="card-kicker">{hasLiveValuation ? 'Recommended starting point' : 'Live wallet required'}</span><h2>{hasLiveValuation ? <>Use <strong>USDC</strong> for the next expense.</> : <>Connect your wallet to see what to use <em>next.</em></>}</h2><p>{hasLiveValuation ? 'It covers your upcoming rent with deep liquidity and no expected price impact. Keep SOL available for expenses after your stable balance is used.' : 'Spendable ranks your own supported holdings using live balances and CoinGecko market data. It does not present demo balances as personal advice.'}</p>{hasLiveValuation && <div className="recommendation-tags"><span><Check size={13} /> High liquidity</span><span><Check size={13} /> Stable value</span><span><Check size={13} /> Live price {formatMarketPrice('usd-coin', market)}</span></div>}</div><div className="order-summary-stat"><span>{hasLiveValuation ? 'Live portfolio value' : 'Portfolio value'}</span><strong>{walletValue}</strong><span className="stat-note">{hasLiveValuation ? <><TrendingUp size={13} /> {portfolio.pricedCount} priced · {portfolio.unpricedCount} unpriced</> : 'No wallet snapshot loaded'}</span></div></section>
    <div className="order-toolbar"><div><span className="toolbar-count">4 assets analyzed</span><span className="toolbar-muted">· {market.error ? 'Market data unavailable' : market.fetchedAt ? 'Live prices' : 'Loading prices'}</span></div><div className="toolbar-controls"><button className={filter === 'All assets' ? 'filter-chip filter-chip--active' : 'filter-chip'} onClick={() => setFilter('All assets')}>All assets</button><button className={filter === 'Stable only' ? 'filter-chip filter-chip--active' : 'filter-chip'} onClick={() => setFilter('Stable only')}>Stable only</button></div></div>
    <div className="order-list">{visibleAssets.map(asset => <AssetDecisionCard asset={asset} market={market} portfolio={portfolio} key={asset.symbol} />)}</div>
    <div className="dashboard-disclaimer"><CircleAlert size={15} /><span>{hasLiveValuation ? 'Ranking uses your supported live holdings and CoinGecko prices. Unknown tokens are shown but excluded from values.' : 'Connect Phantom for a read-only Solana snapshot. Asset guidance remains general until live holdings are available.'}</span><a href="/">How the ranking works <ExternalLink size={13} /></a></div>
  </div>
}

function DashboardMetric({ label, value, suffix, note, tone, icon: Icon }: { label: string; value: string; suffix: string; note: string; tone?: string; icon: typeof Gauge }) {
  return <div className={tone ? `dashboard-metric dashboard-metric--${tone}` : 'dashboard-metric'}><div className="metric-icon"><Icon size={16} /></div><span>{label}</span><strong>{value}<small>{suffix}</small></strong><div className={note.includes('falls') ? 'metric-note metric-note--down' : 'metric-note'}>{note.includes('falls') && <ArrowDownRight size={13} />}{note}</div></div>
}

function RecommendationCard({ live }: { live: boolean }) {
  return <section className="dashboard-card recommendation-card"><div className="rec-kicker"><CircleDollarSign size={15} /> {live ? 'Recommended next action' : 'Live wallet required'}</div><h2>{live ? 'Use USDC for rent.' : 'Connect to get a recommendation.'}</h2><p>{live ? 'The recommendation is calculated from your supported holdings, planned expenses and live CoinGecko market data.' : 'Spendable only gives a personalized spending order after it can read your public Solana balances.'}</p>{live && <div className="recommendation-checks"><span><Check size={14} /> High liquidity</span><span><Check size={14} /> No expected price impact</span><span><Check size={14} /> Preserves SOL runway</span></div>}<a href={live ? '/app/spend-order' : '#wallet-connect'} className="recommendation-link">{live ? 'See why' : 'Connect wallet'} <ArrowRight size={14} /></a></section>
}

function MiniOrderRow({ asset, market, portfolio }: { asset: typeof spendOrder[number]; market: MarketState; portfolio: LivePortfolio }) {
  const liveValue = getLiveAssetValue(asset.id, portfolio)
  return <div className="order-mini-row"><span className={`asset-token asset-token--${asset.tone}`}>{asset.symbol.slice(0, 1)}</span><div><strong>{asset.symbol}</strong><span>{asset.action}</span></div><span className="order-mini-value"><strong>{liveValue === null ? '—' : formatCurrency(liveValue)}</strong><small>{liveValue === null ? 'Connect wallet' : formatMarketPrice(asset.id, market)}</small></span><ChevronRight size={14} /></div>
}

function AssetDecisionCard({ asset, market, portfolio }: { asset: typeof spendOrder[number]; market: MarketState; portfolio: LivePortfolio }) {
  const change = formatMarketChange(asset.id, market)
  const liveValue = getLiveAssetValue(asset.id, portfolio)
  const livePercentage = liveValue !== null && portfolio.total > 0 ? `${((liveValue / portfolio.total) * 100).toFixed(1)}%` : '—'
  const connected = portfolio.holdings.length > 0
  return <article className="asset-decision-card"><div className="decision-rank">{asset.rank}</div><div className={`decision-token asset-token asset-token--${asset.tone}`}>{asset.symbol.slice(0, 1)}</div><div className="decision-main"><div className="decision-title"><div><strong>{asset.symbol}</strong><span>{asset.name}</span><small className="asset-market-price">{formatMarketPrice(asset.id, market)} {change && <em>{change}</em>}</small></div><span className={`decision-action decision-action--${asset.volatilityTone}`}>{asset.action}</span></div><p>{asset.reason}</p><div className="decision-signals"><div className="signal"><span>{connected ? 'Live value' : 'Wallet value'}</span><strong>{liveValue === null ? '—' : formatCurrency(liveValue)}</strong><small>{livePercentage} of {connected ? 'priced wallet' : 'wallet not connected'}</small></div><div className="signal signal--wide"><span>Liquidity</span><div className="signal-bar"><i style={{ width: asset.liquidityWidth }} /></div><strong>{asset.liquidity}</strong></div><div className="signal"><span>Volatility</span><strong className={`volatility-${asset.volatilityTone}`}>{asset.volatility}</strong><small>Market context</small></div></div></div><button className="decision-detail" aria-label={`Open details for ${asset.symbol}`}><ArrowUpRight size={16} /></button></article>
}
