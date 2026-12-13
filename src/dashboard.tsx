import { useCallback, useEffect, useState } from 'react'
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
  Copy,
  Compass,
  ExternalLink,
  Gauge,
  Layers3,
  LineChart,
  Menu,
  Moon,
  ReceiptText,
  RefreshCw,
  Settings2,
  SlidersHorizontal,
  Sun,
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
  volume24h?: Record<string, number | null>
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

const marketWatchlist = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', category: 'Crypto', tone: 'btc' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', category: 'Crypto', tone: 'eth' },
  { id: 'msol', symbol: 'mSOL', name: 'Marinade staked SOL', category: 'Solana', tone: 'sol' },
  { id: 'tesla-xstock', symbol: 'TSLAX', name: 'Tesla xStock', category: 'Tokenized stock', tone: 'stock' },
  { id: 'apple-ondo-tokenized-stock', symbol: 'AAPLON', name: 'Apple Ondo tokenized stock', category: 'Tokenized stock', tone: 'stock' },
  { id: 'ondo-finance', symbol: 'ONDO', name: 'Ondo Finance', category: 'Tokenized assets', tone: 'ondo' },
] as const

type Expense = { id: string; label: string; date: string; amount: string; amountValue: number; offsetDays: number; asset: string; tone: 'stable' | 'sol'; recurrence: 'once' | 'monthly' }

const defaultExpenses: Expense[] = []

const marketIds = [...new Set([...spendOrder.map(asset => asset.id), ...marketWatchlist.map(asset => asset.id)])].join(',')
const DEFAULT_MONTHLY_BUDGET = 1200
const BUDGET_STORAGE_KEY = 'spendable.budget.v1'
const DAYS_PER_MONTH = 30.4375
const EXPENSES_STORAGE_KEY = 'spendable.expenses.v1'

function loadBudget(): number {
  if (typeof window === 'undefined') return DEFAULT_MONTHLY_BUDGET
  try {
    const stored = Number(window.localStorage.getItem(BUDGET_STORAGE_KEY))
    return Number.isFinite(stored) && stored >= 1 && stored <= 1_000_000 ? stored : DEFAULT_MONTHLY_BUDGET
  } catch {
    return DEFAULT_MONTHLY_BUDGET
  }
}

function formatBudget(value: number) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value)
}

function dayWord(count: number) {
  return count === 1 ? 'day' : 'days'
}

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
  const [walletModal, setWalletModal] = useState<'connect' | 'disconnect' | null>(null)
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const isSpendOrder = pathname.includes('spend-order')
  const isExpenses = pathname.includes('/expenses')
  const isScenarios = pathname.includes('/scenarios')
  const isSettings = pathname.includes('/settings')
  const market = useMarketPrices()
  const wallet = useSolanaWallet()
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)
  const [monthlyBudget, setMonthlyBudget] = useState<number>(loadBudget)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => window.localStorage.getItem('spendable.theme.v1') === 'dark' ? 'dark' : 'light')

  const navigate = useCallback((nextPath: string) => {
    if (nextPath === window.location.pathname) return
    window.history.pushState({}, '', nextPath)
    setPathname(nextPath)
    setMobileOpen(false)
  }, [])

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname)
    const handleInternalLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target instanceof Element ? event.target.closest('a') : null
      if (!target || target.target === '_blank' || target.hasAttribute('download')) return
      const url = new URL(target.href, window.location.href)
      if (url.origin !== window.location.origin || !url.pathname.startsWith('/app')) return
      event.preventDefault()
      navigate(`${url.pathname}${url.search}${url.hash}`)
    }
    window.addEventListener('popstate', handlePopState)
    document.addEventListener('click', handleInternalLink)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      document.removeEventListener('click', handleInternalLink)
    }
  }, [navigate])

  useEffect(() => {
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    window.localStorage.setItem(BUDGET_STORAGE_KEY, String(monthlyBudget))
  }, [monthlyBudget])

  useEffect(() => {
    window.localStorage.setItem('spendable.theme.v1', theme)
  }, [theme])

  useEffect(() => {
    if (wallet.address && walletModal === 'connect') setWalletModal(null)
  }, [wallet.address, walletModal])

  const activeTitle = isSpendOrder ? 'Spend order' : isExpenses ? 'Expenses' : isScenarios ? 'Scenarios' : isSettings ? 'Settings' : 'Overview'

  return (
    <div className={`dashboard-shell dashboard-shell--${theme}`}>
      <aside className={mobileOpen ? 'dashboard-sidebar dashboard-sidebar--open' : 'dashboard-sidebar'}>
        <div className="dashboard-brand-row"><a className="brand" href="/" aria-label="Back to Spendable home"><span className="brand-mark"><span /></span><span>spendable</span></a><button className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close dashboard navigation"><X size={18} /></button></div>
        <div className="demo-badge"><span /> {wallet.address ? 'Connected wallet · read-only' : 'Wallet not connected · read-only'}</div>
        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          <span className="dashboard-nav-label">Workspace</span>
          <a className={!isSpendOrder && !isExpenses && !isScenarios && !isSettings ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app"><Layers3 size={16} /> Overview</a>
          <a className={isSpendOrder ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app/spend-order"><Compass size={16} /> Spend order</a>
          <a className={isExpenses ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app/expenses"><ReceiptText size={16} /> Expenses</a>
          <a className={isScenarios ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app/scenarios"><BarChart3 size={16} /> Scenarios</a>
          <span className="dashboard-nav-label dashboard-nav-label--lower">Account</span>
          <a className={isSettings ? 'dashboard-nav-item dashboard-nav-item--active' : 'dashboard-nav-item'} href="/app/settings"><Settings2 size={16} /> Settings</a>
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-help"><CircleAlert size={16} /><div><strong>Built for decisions</strong><span>Not a trading terminal.</span></div></div><a className="back-home" href="/"><ArrowRight size={14} /> Back to landing page</a></div>
      </aside>
      {mobileOpen && <button className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}
      <main className="dashboard-main">
        <header className="dashboard-topbar"><button className="dashboard-menu" onClick={() => setMobileOpen(true)} aria-label="Open dashboard navigation"><Menu size={20} /></button><div className="dashboard-breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{activeTitle}</strong></div><div className="topbar-actions"><span className={market.error || wallet.error ? 'data-freshness data-freshness--error' : 'data-freshness'}><span /> {wallet.loading ? 'Wallet data refreshing' : marketStatus(market)}</span><button id="wallet-connect" className="wallet-chip" onClick={() => setWalletModal(wallet.address ? 'disconnect' : 'connect')} title={wallet.address ? 'Manage connected wallet' : 'Connect a read-only wallet'}><span className="wallet-chip-icon">◎</span><span>{wallet.address ? shortAddress(wallet.address) : wallet.connecting ? 'Connecting...' : 'Connect wallet'}</span><ChevronRight size={13} /></button></div></header>
        {isSpendOrder ? <SpendOrderView market={market} wallet={wallet} /> : isExpenses ? <ExpensesView expenses={expenses} setExpenses={setExpenses} /> : isScenarios ? <ScenariosView market={market} wallet={wallet} expenses={expenses} monthlyBudget={monthlyBudget} /> : isSettings ? <SettingsView theme={theme} setTheme={setTheme} wallet={wallet} monthlyBudget={monthlyBudget} setMonthlyBudget={setMonthlyBudget} /> : <RunwayView market={market} wallet={wallet} expenses={expenses} setExpenses={setExpenses} monthlyBudget={monthlyBudget} />}
      </main>
      {walletModal === 'connect' && <WalletModal mode="connect" wallet={wallet} onClose={() => setWalletModal(null)} />}
      {walletModal === 'disconnect' && <WalletModal mode="disconnect" wallet={wallet} onClose={() => setWalletModal(null)} />}
    </div>
  )
}

const walletChoices = [
  { id: 'phantom' as const, name: 'Phantom', description: 'Browser extension', tone: 'phantom' },
  { id: 'backpack' as const, name: 'Backpack', description: 'Browser extension', tone: 'backpack' },
  { id: 'solflare' as const, name: 'Solflare', description: 'Browser extension', tone: 'solflare' },
]

function WalletModal({ mode, wallet, onClose }: { mode: 'connect' | 'disconnect'; wallet: WalletState; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const copyAddress = async () => {
    if (!wallet.address) return
    await navigator.clipboard?.writeText(wallet.address)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }
  const disconnect = async () => {
    await wallet.disconnect()
    onClose()
  }
  return <div className="wallet-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="wallet-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-modal-title"><div className="wallet-modal-kicker"><span className="wallet-modal-dot" /> {mode === 'connect' ? 'Connect wallet' : 'Wallet connected'}<button className="wallet-modal-close" onClick={onClose} aria-label="Close wallet dialog"><X size={17} /></button></div>{mode === 'connect' ? <><h2 id="wallet-modal-title">Choose your wallet</h2><p className="wallet-modal-lede">Use a browser extension you already have. Spendable only reads public Solana balances and never requests a seed phrase.</p><div className="wallet-choice-list">{walletChoices.map(choice => <button className="wallet-choice" key={choice.id} onClick={() => void wallet.connect(choice.id)} disabled={wallet.connecting}><span className={`wallet-choice-icon wallet-choice-icon--${choice.tone}`}>{choice.name.slice(0, 1)}</span><span className="wallet-choice-copy"><strong>{choice.name}</strong><small>{choice.description}{wallet.providerAvailable && choice.id === 'phantom' ? ' · detected' : ''}</small></span><ChevronRight size={16} /></button>)}<div className="wallet-choice wallet-choice--disabled"><span className="wallet-choice-icon wallet-choice-icon--qr">⌁</span><span className="wallet-choice-copy"><strong>WalletConnect</strong><small>QR support is not enabled in this read-only milestone</small></span></div></div><div className="wallet-modal-foot"><span className="wallet-modal-live-dot" /> Mainnet · read-only access</div></> : <><h2 id="wallet-modal-title">Manage your wallet</h2><p className="wallet-modal-lede">Your public address is connected for read-only analysis. No signing or transaction permissions are requested.</p><div className="connected-wallet-card"><span className="connected-wallet-avatar">{(wallet.walletName || 'P').slice(0, 1)}</span><div><strong>{wallet.walletName || 'Solana wallet'}</strong><span>{wallet.address ? shortAddress(wallet.address) : 'No address'}</span></div><button onClick={() => void copyAddress()} aria-label="Copy wallet address"><Copy size={15} />{copied ? 'Copied' : 'Copy'}</button></div><div className="wallet-modal-actions"><button className="wallet-secondary-button" onClick={onClose}>Keep connected</button><button className="wallet-danger-button" onClick={() => void disconnect()}>Disconnect</button></div></>}</section></div>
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

function balanceAtDay(startingValue: number, day: number, solValue: number, solShock: number, expenses: Expense[], dailyBudget: number) {
  const shockedStart = Math.max(0, startingValue - solValue * solShock)
  const scheduledExpenses = getScheduledExpenses(expenses, day).reduce((sum, expense) => sum + expense.amountValue, 0)
  return Math.max(0, shockedStart - dailyBudget * day - scheduledExpenses)
}

function buildProjection(portfolio: LivePortfolio, rangeDays: number, solShock: number, expenses: Expense[], dailyBudget: number): ProjectionPoint[] {
  const solValue = portfolio.holdings.find(holding => holding.coingeckoId === 'solana')?.value || 0
  const steps = [0, Math.round(rangeDays / 3), Math.round((rangeDays * 2) / 3), rangeDays]
  return steps.map(day => ({ day, balance: balanceAtDay(portfolio.total, day, solValue, solShock, expenses, dailyBudget) }))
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

function getRunway(portfolio: LivePortfolio, expenses: Expense[], dailyBudget: number, solShock = 0) {
  if (portfolio.total <= 0) return null
  const solValue = portfolio.holdings.find(holding => holding.coingeckoId === 'solana')?.value || 0
  const depletionDay = Array.from({ length: 366 }, (_, day) => day).find(day => balanceAtDay(portfolio.total, day, solValue, solShock, expenses, dailyBudget) <= 0)
  const downsideDay = Array.from({ length: 366 }, (_, day) => day).find(day => balanceAtDay(portfolio.total, day, solValue, 0.2, expenses, dailyBudget) <= 0)
  return {
    days: depletionDay ?? 365,
    downsideDays: downsideDay ?? 365,
  }
}

function ExpenseForm({ setExpenses, onDone }: { setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>; onDone?: () => void }) {
  const [form, setForm] = useState({ label: '', amount: '', offsetDays: '7', asset: 'USDC', recurrence: 'once' as Expense['recurrence'] })
  const addExpense = (event: React.FormEvent) => {
    event.preventDefault()
    const amountValue = Number(form.amount)
    const offsetDays = Number(form.offsetDays)
    if (!form.label.trim() || !Number.isFinite(amountValue) || amountValue <= 0 || !Number.isFinite(offsetDays) || offsetDays < 0) return
    setExpenses(current => [...current, { id: `user-${Date.now()}`, label: form.label.trim(), date: `In ${offsetDays}d`, amount: `€${amountValue.toFixed(2)}`, amountValue, offsetDays, asset: form.asset, tone: form.asset === 'USDC' ? 'stable' : 'sol', recurrence: form.recurrence }])
    setForm({ label: '', amount: '', offsetDays: '7', asset: 'USDC', recurrence: 'once' })
    onDone?.()
  }
  return <form className="expense-form expense-form--page" onSubmit={addExpense}><label>Name<input required value={form.label} onChange={event => setForm({ ...form, label: event.target.value })} placeholder="e.g. Phone bill" /></label><label>Amount (€)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} placeholder="55" /></label><label>Due in (days)<input required type="number" min="0" value={form.offsetDays} onChange={event => setForm({ ...form, offsetDays: event.target.value })} /></label><label>Asset<select value={form.asset} onChange={event => setForm({ ...form, asset: event.target.value })}><option>USDC</option><option>SOL</option><option>JUP</option><option>BONK</option></select></label><label>Repeats<select value={form.recurrence} onChange={event => setForm({ ...form, recurrence: event.target.value as Expense['recurrence'] })}><option value="once">One time</option><option value="monthly">Monthly</option></select></label><button className="expense-submit" type="submit">Save expense</button></form>
}

function ExpensesView({ expenses, setExpenses }: { expenses: Expense[]; setExpenses: React.Dispatch<React.SetStateAction<Expense[]>> }) {
  return <div className="dashboard-content"><div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> Planning</div><h1>Your expenses, <em>in view.</em></h1><p>Keep the commitments that shape your runway in one place.</p></div></div><section className="dashboard-card page-card"><div className="card-header"><div><span className="card-kicker">Add a commitment</span><h2>Plan a real expense</h2></div><span className="page-card-note">Saved on this device</span></div><ExpenseForm setExpenses={setExpenses} /><div className="page-section-heading"><div><span className="card-kicker">Saved schedule</span><h2>{expenses.length ? `${expenses.length} expense${expenses.length === 1 ? '' : 's'}` : 'No expenses yet'}</h2></div></div>{expenses.length ? <div className="expense-list expense-list--page">{expenses.map(expense => <div className="expense-row" key={expense.id}><div className={`expense-icon expense-icon--${expense.tone}`}><ReceiptText size={15} /></div><div className="expense-name"><strong>{expense.label}</strong><span>{expense.date} · {expense.recurrence === 'monthly' ? 'monthly' : 'one time'}</span></div><div className="expense-amount"><strong>{expense.amount}</strong><span>{expense.asset}</span></div><button className="expense-delete" aria-label={`Remove ${expense.label}`} onClick={() => setExpenses(current => current.filter(item => item.id !== expense.id))}><Trash2 size={14} /></button></div>)}</div> : <div className="page-empty-state"><ReceiptText size={22} /><strong>Your schedule is empty.</strong><span>Add rent, subscriptions or any recurring commitment to make runway practical.</span></div>}</section></div>
}

function ScenariosView({ market, wallet, expenses, monthlyBudget }: { market: MarketState; wallet: WalletState; expenses: Expense[]; monthlyBudget: number }) {
  const dailyBudget = monthlyBudget / DAYS_PER_MONTH
  const portfolio = getLivePortfolio(wallet.snapshot, market)
  const base = getRunway(portfolio, expenses, dailyBudget)
  const downside = getRunway(portfolio, expenses, dailyBudget, 0.2)
  const live = Boolean(wallet.snapshot && portfolio.pricedCount > 0 && base && downside)
  return <div className="dashboard-content"><div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> What if</div><h1>See the <em>trade-offs.</em></h1><p>Compare the runway impact of a SOL price shock using your live wallet and saved expenses.</p></div></div><section className="scenario-grid">{live ? <><article className="dashboard-card scenario-card"><span className="card-kicker">Base plan</span><strong>{base?.days} {dayWord(base?.days ?? 0)}</strong><p>Supported wallet value with your current {formatBudget(monthlyBudget)} monthly budget and saved expense schedule.</p></article><article className="dashboard-card scenario-card scenario-card--amber"><span className="card-kicker">SOL -20%</span><strong>{downside?.downsideDays} {dayWord(downside?.downsideDays ?? 0)}</strong><p>The same plan after reducing the priced SOL portion of your wallet by 20%.</p></article><article className="dashboard-card scenario-card"><span className="card-kicker">Difference</span><strong>{Math.max(0, (base?.days || 0) - (downside?.downsideDays || 0))} {dayWord(Math.max(0, (base?.days || 0) - (downside?.downsideDays || 0)))}</strong><p>Estimated runway change under this scenario. Unknown tokens stay excluded.</p></article></> : <div className="dashboard-card page-empty-state scenario-empty"><BarChart3 size={22} /><strong>Connect a wallet to run scenarios.</strong><span>This view uses live supported holdings, CoinGecko EUR prices and your saved expense schedule.</span></div>}</section><div className="dashboard-disclaimer"><CircleAlert size={15} /><span>Scenarios are calculations from public wallet data, market prices and your inputs. They are not investment advice.</span></div></div>
}

function BudgetRow({ monthlyBudget, setMonthlyBudget }: { monthlyBudget: number; setMonthlyBudget: (value: number) => void }) {
  const [draft, setDraft] = useState(String(monthlyBudget))
  const parsed = Number(draft)
  const valid = draft.trim() !== '' && Number.isFinite(parsed) && parsed >= 1 && parsed <= 1_000_000
  return <div className="settings-row"><div className="settings-icon"><CalendarDays size={17} /></div><div><strong>Monthly budget</strong><span>What you plan to spend each month, in euros. Runway divides your wallet value by this. Saved on this device only.</span></div><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="number" min="1" step="0.01" value={draft} onChange={event => setDraft(event.target.value)} aria-label="Monthly budget in euros" style={{ width: 110, padding: '8px 10px', border: '1px solid rgba(128,128,128,.35)', borderRadius: 4, background: 'transparent', color: 'inherit', font: 'inherit' }} /><button className="theme-button theme-button--active" disabled={!valid || parsed === monthlyBudget} onClick={() => setMonthlyBudget(parsed)}>Save</button></div></div>
}

function SettingsView({ theme, setTheme, wallet, monthlyBudget, setMonthlyBudget }: { theme: 'light' | 'dark'; setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>; wallet: WalletState; monthlyBudget: number; setMonthlyBudget: (value: number) => void }) {
  return <div className="dashboard-content"><div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> Preferences</div><h1>Make it <em>yours.</em></h1><p>Control the way Spendable looks and review its privacy boundary.</p></div></div><section className="dashboard-card settings-list"><div className="settings-row"><div className="settings-icon">{theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}</div><div><strong>Appearance</strong><span>Choose a calm light or dark workspace.</span></div><div className="theme-switcher"><button className={theme === 'light' ? 'theme-button theme-button--active' : 'theme-button'} onClick={() => setTheme('light')}><Sun size={13} /> Light</button><button className={theme === 'dark' ? 'theme-button theme-button--active' : 'theme-button'} onClick={() => setTheme('dark')}><Moon size={13} /> Dark</button></div></div><BudgetRow monthlyBudget={monthlyBudget} setMonthlyBudget={setMonthlyBudget} /><div className="settings-row"><div className="settings-icon"><Wallet size={17} /></div><div><strong>Wallet access</strong><span>{wallet.address ? `Connected read-only: ${shortAddress(wallet.address)}` : 'No wallet connected. Spendable never requests private wallet material.'}</span></div><span className="settings-status">Read-only</span></div><div className="settings-row"><div className="settings-icon"><CircleAlert size={17} /></div><div><strong>Data sources</strong><span>CoinGecko market data and Solana RPC are used for live valuations. Expense data stays in browser storage.</span></div><span className="settings-status">Transparent</span></div></section></div>
}

function MarketBoard({ market }: { market: MarketState }) {
  const [filter, setFilter] = useState<'All' | 'Crypto' | 'Tokenized stock'>('All')
  const visible = marketWatchlist.filter(asset => filter === 'All' || asset.category === filter)
  return <section className="dashboard-card market-board"><div className="card-header"><div><span className="card-kicker">Live market board</span><h2>Beyond the wallet</h2></div><div className="market-board-actions">{(['All', 'Crypto', 'Tokenized stock'] as const).map(option => <button key={option} className={filter === option ? 'market-filter market-filter--active' : 'market-filter'} onClick={() => setFilter(option)}>{option}</button>)}</div></div><p className="market-board-lede">Track real CoinGecko markets alongside your Solana holdings. These watchlist assets are not added to your wallet valuation unless they are actually present in the connected wallet.</p><div className="market-board-grid">{visible.map(asset => { const change = formatMarketChange(asset.id, market); return <div className="market-asset" key={asset.id}><span className={`market-asset-icon market-asset-icon--${asset.tone}`}>{asset.symbol.slice(0, 1)}</span><div className="market-asset-copy"><strong>{asset.symbol}</strong><span>{asset.name}</span><small>{asset.category}</small></div><div className="market-asset-price"><strong>{formatMarketPrice(asset.id, market)}</strong><span className={change?.startsWith('-') ? 'market-change market-change--down' : 'market-change'}>{change || 'Change unavailable'}</span></div><LineChart size={15} /></div>})}</div><div className="market-board-foot"><span><span className="market-live-dot" /> CoinGecko live market data</span><button onClick={market.refresh} disabled={market.loading}><RefreshCw size={13} className={market.loading ? 'spin' : ''} /> {market.loading ? 'Refreshing' : 'Refresh markets'}</button></div></section>
}

function RunwayView({ market, wallet, expenses, setExpenses, monthlyBudget }: { market: MarketState; wallet: WalletState; expenses: Expense[]; setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>; monthlyBudget: number }) {
  const dailyBudget = monthlyBudget / DAYS_PER_MONTH
  const [range, setRange] = useState('90 days')
  const [scenario, setScenario] = useState<'base' | 'sol-downside'>('base')
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [form, setForm] = useState({ label: '', amount: '', offsetDays: '7', asset: 'USDC', recurrence: 'once' as Expense['recurrence'] })
  const portfolio = getLivePortfolio(wallet.snapshot, market)
  const rangeDays = Number(range.replace(' days', ''))
  const scenarioShock = scenario === 'sol-downside' ? 0.2 : 0
  const runway = getRunway(portfolio, expenses, dailyBudget, scenarioShock)
  const baseRunway = getRunway(portfolio, expenses, dailyBudget)
  const hasLiveValuation = Boolean(wallet.snapshot && portfolio.pricedCount > 0)
  const projection = hasLiveValuation ? buildProjection(portfolio, rangeDays, scenarioShock, expenses, dailyBudget) : []
  const chart = projection.length ? getProjectionPath(projection) : null
  const hasLiveRunway = Boolean(hasLiveValuation && runway)
  const walletValue = hasLiveValuation ? formatCurrency(portfolio.total) : '—'
  const runwayDays = hasLiveRunway && runway ? Math.floor(runway.days).toString() : '—'
  const downsideNote = hasLiveRunway && baseRunway ? `${Math.floor(baseRunway.downsideDays)} ${dayWord(Math.floor(baseRunway.downsideDays))} if SOL falls 20%` : 'Connect a wallet for live runway'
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
  const overviewRanking = hasLiveValuation ? buildRanking(portfolio, market) : []
  return <div className="dashboard-content"><div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long' })}</div><h1>Your wallet, made <em>legible.</em></h1><p>Here is the decision-ready view of your crypto spending plan.</p></div><span className="preview-label"><span /> {marketLabel(market, wallet)}</span></div>
    <div className="dashboard-metrics"><DashboardMetric label={hasLiveRunway ? 'Live runway' : 'Runway unavailable'} value={runwayDays} suffix={hasLiveRunway ? dayWord(Number(runwayDays)) : ''} note={downsideNote} tone="green" icon={Gauge} /><DashboardMetric label="Portfolio value" value={walletValue} suffix="" note={hasLiveValuation ? `${portfolio.pricedCount} priced · ${portfolio.unpricedCount} unpriced` : 'Connect a wallet for live valuation'} icon={Wallet} /><DashboardMetric label="Monthly budget" value={formatBudget(monthlyBudget)} suffix="" note={`€${dailyBudget.toFixed(2)} per day`} icon={CalendarDays} /></div>
    <div className="dashboard-primary-grid"><section className="dashboard-card runway-card"><div className="card-header"><div><span className="card-kicker">Wallet runway</span><h2>{hasLiveRunway ? 'Expense-driven projection' : 'Live projection'}</h2></div><div className="runway-controls"><div className="range-switcher" aria-label="Runway range">{['30 days', '60 days', '90 days'].map(option => <button className={range === option ? 'range-button range-button--active' : 'range-button'} key={option} onClick={() => setRange(option)} disabled={!hasLiveValuation}>{option.replace(' days', 'd')}</button>)}</div><div className="range-switcher" aria-label="Runway scenario"><button className={scenario === 'base' ? 'range-button range-button--active' : 'range-button'} onClick={() => setScenario('base')} disabled={!hasLiveValuation}>Base</button><button className={scenario === 'sol-downside' ? 'range-button range-button--active' : 'range-button'} onClick={() => setScenario('sol-downside')} disabled={!hasLiveValuation}>SOL -20%</button></div></div></div>{chart ? <><div className="runway-chart-large"><div className="chart-y-labels"><span>{formatCompactCurrency(chart.maxBalance)}</span><span>{formatCompactCurrency(chart.maxBalance * .67)}</span><span>{formatCompactCurrency(chart.maxBalance * .33)}</span><span>€0</span></div><div className="large-chart-area"><div className="large-chart-grid"><i /><i /><i /><i /></div><svg viewBox="0 0 800 250" preserveAspectRatio="none" role="img" aria-label={`${scenario === 'base' ? 'Base' : 'SOL downside'} expense-driven wallet projection for ${range}` }><path className="large-chart-fill" d={chart.fill} /><path className="large-chart-line" d={chart.line} />{projection.map((point, index) => <circle key={point.day} cx={chartX(point.day, rangeDays)} cy={chartY(point.balance, chart.maxBalance)} r="5" className={index === projection.length - 1 ? 'chart-point chart-point--end' : 'chart-point'} />)}</svg><div className="large-chart-x"><span>Today</span><span>{Math.round(rangeDays / 3)}d</span><span>{Math.round((rangeDays * 2) / 3)}d</span><span>{rangeDays}d</span></div></div></div><div className="chart-footnote"><span><i className="dot dot--green" /> {scenario === 'base' ? 'Base plan' : 'SOL -20% scenario'}</span><span><i className="dot dot--live" /> Includes {formatBudget(monthlyBudget)} budget + planned expenses</span><button className="refresh-button" onClick={market.refresh} disabled={market.loading}><RefreshCw size={13} className={market.loading ? 'spin' : ''} /> {market.loading ? 'Refreshing' : 'Refresh data'}</button></div></> : <div className="runway-empty-state"><Wallet size={22} /><strong>Connect a Solana wallet to calculate runway.</strong><span>Spendable uses supported live holdings, CoinGecko EUR prices and your saved expense schedule. It never invents a balance or runway estimate.</span></div>}</section><RecommendationCard live={hasLiveValuation} top={overviewRanking[0]} /></div>
    <div className="dashboard-secondary-grid"><section className="dashboard-card expenses-card"><div className="card-header"><div><span className="card-kicker">Coming up</span><h2>Planned expenses</h2></div><button className="card-link" onClick={() => setShowExpenseForm(value => !value)}>{showExpenseForm ? 'Close' : 'Manage'} <ArrowRight size={14} /></button></div>{showExpenseForm && <form className="expense-form" onSubmit={addExpense}><label>Name<input value={form.label} onChange={event => setForm({ ...form, label: event.target.value })} placeholder="e.g. Phone bill" /></label><label>Amount (€)<input type="number" min="0.01" step="0.01" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} placeholder="55" /></label><label>Due in (days)<input type="number" min="0" value={form.offsetDays} onChange={event => setForm({ ...form, offsetDays: event.target.value })} /></label><label>Asset<select value={form.asset} onChange={event => setForm({ ...form, asset: event.target.value })}><option>USDC</option><option>SOL</option><option>JUP</option><option>BONK</option></select></label><label>Repeats<select value={form.recurrence} onChange={event => setForm({ ...form, recurrence: event.target.value as Expense['recurrence'] })}><option value="once">One time</option><option value="monthly">Monthly</option></select></label><button className="expense-submit" type="submit">Save expense</button><button className="expense-cancel" type="button" onClick={() => setShowExpenseForm(false)}>Cancel</button></form>}<div className="expense-list">{expenses.map(expense => <div className="expense-row" key={expense.id}><div className={`expense-icon expense-icon--${expense.tone}`}><ReceiptText size={15} /></div><div className="expense-name"><strong>{expense.label}</strong><span>{expense.date} · {expense.recurrence === 'monthly' ? 'monthly' : 'planned'}</span></div><div className="expense-amount"><strong>{expense.amount}</strong><span>{expense.asset}</span></div>{expense.id.startsWith('user-') && <button className="expense-delete" aria-label={`Remove ${expense.label}`} onClick={() => setExpenses(current => current.filter(item => item.id !== expense.id))}><Trash2 size={14} /></button>}</div>)}</div><button className="add-expense" onClick={() => setShowExpenseForm(true)}><span>+</span> Add an expense</button></section><section className="dashboard-card order-preview-card"><div className="card-header"><div><span className="card-kicker">The decision layer</span><h2>Spend order</h2></div><a className="card-link" href="/app/spend-order">View all <ArrowRight size={14} /></a></div><p className="card-lede">Which asset should cover the next expense?</p><div className="order-mini-list">{overviewRanking.length === 0 ? <p className="card-lede">Connect a wallet with supported holdings to see which asset to use first.</p> : overviewRanking.slice(0, 3).map(asset => <MiniOrderRow asset={asset} market={market} portfolio={portfolio} key={asset.id} />)}</div></section></div><MarketBoard market={market} />
    {wallet.error && <div className="wallet-alert"><CircleAlert size={15} /><span>{wallet.error}</span><button onClick={() => void wallet.refresh()}>Retry</button></div>}
    <div className="dashboard-disclaimer"><CircleAlert size={15} /><span>{hasLiveRunway ? `Runway uses ${formatCurrency(portfolio.total)} of supported holdings divided by a €${dailyBudget.toFixed(2)} daily budget. Unknown tokens are excluded.` : wallet.snapshot ? 'Wallet connected, but supported live prices are not available for a runway calculation yet.' : 'Connect Phantom for a read-only Solana snapshot. Spendable does not show fabricated wallet balances or runway.'}</span><a href="/">Learn about the data model <ExternalLink size={13} /></a></div>
  </div>
}

type RankedAsset = {
  id: string
  rank: string
  symbol: string
  name: string
  action: string
  reason: string
  liquidity: string
  liquidityWidth: string
  volatility: string
  volatilityTone: 'low' | 'medium' | 'high'
  tone: string
  stable: boolean
}

const STABLE_IDS = new Set(['usd-coin'])
const LIQUIDITY_LEVELS = [['Low', '29%'], ['Medium', '54%'], ['High', '78%'], ['Very high', '96%']] as const
const VOLATILITY_LEVELS = [['Low', 'low'], ['Medium', 'medium'], ['High', 'high']] as const

function formatCompactEur(value: number) {
  if (value >= 1e9) return `€${(value / 1e9).toFixed(1)}B`
  if (value >= 1e6) return `€${(value / 1e6).toFixed(0)}M`
  return `€${Math.max(1, Math.round(value / 1e3))}K`
}

function buildRanking(portfolio: LivePortfolio, market: MarketState): RankedAsset[] {
  const scored = portfolio.holdings
    .filter(holding => holding.coingeckoId && holding.value !== null && holding.value > 0)
    .map(holding => {
      const id = holding.coingeckoId as string
      const meta = spendOrder.find(asset => asset.id === id)
      const stable = STABLE_IDS.has(id)
      const change = market.prices[id]?.change24h.eur
      const volume = market.prices[id]?.volume24h?.eur
      const absChange = typeof change === 'number' ? Math.abs(change) : null
      const volatilityLevel = absChange === null ? 1 : stable ? (absChange < 0.5 ? 0 : 1) : absChange < 2 ? 0 : absChange < 6 ? 1 : 2
      const liquidityLevel = typeof volume !== 'number' ? 1 : volume >= 1e9 ? 3 : volume >= 1e8 ? 2 : volume >= 1e7 ? 1 : 0
      const score = (stable ? 10 : 0) + liquidityLevel * 2 - volatilityLevel * 3
      const changeText = typeof change === 'number' ? `${change >= 0 ? '+' : ''}${change.toFixed(2)}%` : null
      const volumeText = typeof volume === 'number' ? formatCompactEur(volume) : null
      const parts: string[] = []
      if (stable) {
        parts.push(volatilityLevel === 0 ? 'A dollar-pegged stablecoin, so spending it does not expose your runway to price swings.' : `A stablecoin, but it moved ${changeText} in 24h, more than usual. Check the peg before relying on it.`)
      } else {
        parts.push(changeText ? `Moved ${changeText} over the last 24h, so spending or selling it exposes your runway to its price.` : 'Recent price movement is unavailable, so treat its volatility as unknown.')
      }
      parts.push(volumeText ? `It traded about ${volumeText} in the last 24h.` : 'Trading volume is unavailable right now.')
      return { holding, id, meta, stable, volatilityLevel, liquidityLevel, score, reason: parts.join(' ') }
    })
    .sort((a, b) => b.score - a.score || (b.holding.value || 0) - (a.holding.value || 0))

  return scored.map((item, index) => ({
    id: item.id,
    rank: String(index + 1).padStart(2, '0'),
    symbol: item.holding.symbol,
    name: item.holding.name,
    action: index === 0 ? 'Use first' : item.volatilityLevel === 2 ? 'Hold for now' : item.liquidityLevel === 0 ? 'Avoid selling' : index === 1 ? 'Use next' : 'Use later',
    reason: item.reason,
    liquidity: LIQUIDITY_LEVELS[item.liquidityLevel][0],
    liquidityWidth: LIQUIDITY_LEVELS[item.liquidityLevel][1],
    volatility: VOLATILITY_LEVELS[item.volatilityLevel][0],
    volatilityTone: VOLATILITY_LEVELS[item.volatilityLevel][1],
    tone: item.meta?.tone || 'sol',
    stable: item.stable,
  }))
}

function SpendOrderView({ market, wallet }: { market: MarketState; wallet: WalletState }) {
  const [filter, setFilter] = useState('All assets')
  const portfolio = getLivePortfolio(wallet.snapshot, market)
  const hasLiveValuation = Boolean(wallet.snapshot && portfolio.pricedCount > 0)
  const ranking = hasLiveValuation ? buildRanking(portfolio, market) : []
  const visibleAssets = filter === 'Stable only' ? ranking.filter(asset => asset.stable) : ranking
  const top = ranking[0]
  const walletValue = hasLiveValuation ? formatCurrency(portfolio.total) : '—'
  return <div className="dashboard-content"><div className="dashboard-heading dashboard-heading--order"><div><div className="eyebrow"><span className="eyebrow-dot" /> Spend order</div><h1>What to use <em>next.</em></h1><p>Ranked for everyday spending, not for trading.</p></div><div className="order-heading-actions"><button className="filter-button"><SlidersHorizontal size={15} /> Filters</button><span className="preview-label"><span /> {marketLabel(market, wallet)}</span></div></div>
    <section className="order-summary"><div className="order-summary-copy"><span className="card-kicker">{top ? 'Recommended starting point' : 'Live wallet required'}</span><h2>{top ? <>Consider <strong>{top.symbol}</strong> first.</> : <>Connect your wallet to see what to use <em>next.</em></>}</h2><p>{top ? `${top.reason} Compare this guidance with your saved plan before deciding.` : 'Spendable ranks your own supported holdings using live balances and CoinGecko market data. It does not present demo balances as personal advice.'}</p>{top && <div className="recommendation-tags"><span><Check size={13} /> {top.liquidity} liquidity</span><span><Check size={13} /> {top.volatility} volatility</span><span><Check size={13} /> Live price {formatMarketPrice(top.id, market)}</span></div>}</div><div className="order-summary-stat"><span>{hasLiveValuation ? 'Live portfolio value' : 'Portfolio value'}</span><strong>{walletValue}</strong><span className="stat-note">{hasLiveValuation ? <><TrendingUp size={13} /> {portfolio.pricedCount} priced · {portfolio.unpricedCount} unpriced</> : 'No wallet snapshot loaded'}</span></div></section>
    <div className="order-toolbar"><div><span className="toolbar-count">{ranking.length} {ranking.length === 1 ? 'asset' : 'assets'} analyzed</span><span className="toolbar-muted">· {market.error ? 'Market data unavailable' : market.fetchedAt ? 'Live prices' : 'Loading prices'}</span></div><div className="toolbar-controls"><button className={filter === 'All assets' ? 'filter-chip filter-chip--active' : 'filter-chip'} onClick={() => setFilter('All assets')}>All assets</button><button className={filter === 'Stable only' ? 'filter-chip filter-chip--active' : 'filter-chip'} onClick={() => setFilter('Stable only')}>Stable only</button></div></div>
    {ranking.length === 0 ? <div className="dashboard-card page-empty-state"><Wallet size={22} /><strong>Connect a wallet to see your ranking.</strong><span>Spendable ranks the supported assets in your wallet (SOL, USDC, JUP and BONK) using live CoinGecko prices and 24h volume.</span></div> : visibleAssets.length === 0 ? <div className="dashboard-card page-empty-state"><Wallet size={22} /><strong>No stablecoins in this wallet.</strong><span>Switch back to All assets to see the full ranking.</span></div> : <div className="order-list">{visibleAssets.map(asset => <AssetDecisionCard asset={asset} market={market} portfolio={portfolio} key={asset.id} />)}</div>}
    <div className="dashboard-disclaimer"><CircleAlert size={15} /><span>{hasLiveValuation ? 'Ranking uses your supported live holdings, CoinGecko prices, 24h change and 24h volume. Unknown tokens are shown in the unpriced count and excluded from values.' : 'Connect Phantom for a read-only Solana snapshot. The ranking appears once live holdings are available.'}</span><a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">Powered by CoinGecko API <ExternalLink size={13} /></a></div>
  </div>
}

function DashboardMetric({ label, value, suffix, note, tone, icon: Icon }: { label: string; value: string; suffix: string; note: string; tone?: string; icon: typeof Gauge }) {
  return <div className={tone ? `dashboard-metric dashboard-metric--${tone}` : 'dashboard-metric'}><div className="metric-icon"><Icon size={16} /></div><span>{label}</span><strong>{value}<small>{suffix}</small></strong><div className={note.includes('falls') ? 'metric-note metric-note--down' : 'metric-note'}>{note.includes('falls') && <ArrowDownRight size={13} />}{note}</div></div>
}

function RecommendationCard({ live, top }: { live: boolean; top?: RankedAsset }) {
  return <section className="dashboard-card recommendation-card"><div className="rec-kicker"><CircleDollarSign size={15} /> {live ? 'Recommended starting point' : 'Live wallet required'}</div><h2>{live && top ? `Start with ${top.symbol}.` : live ? 'Start with your most liquid asset.' : 'Connect to get a recommendation.'}</h2><p>{live ? 'Spendable compares your supported holdings with live market context and your saved expense plan before suggesting a spending order.' : 'Spendable only gives a personalized spending order after it can read your public Solana balances.'}</p>{live && top && <div className="recommendation-checks"><span><Check size={14} /> {top.liquidity} liquidity</span><span><Check size={14} /> {top.volatility} volatility</span><span><Check size={14} /> Based on live CoinGecko data</span></div>}<a href={live ? '/app/spend-order' : '#wallet-connect'} className="recommendation-link">{live ? 'See the ranking' : 'Connect wallet'} <ArrowRight size={14} /></a></section>
}

function MiniOrderRow({ asset, market, portfolio }: { asset: RankedAsset; market: MarketState; portfolio: LivePortfolio }) {
  const liveValue = getLiveAssetValue(asset.id, portfolio)
  return <div className="order-mini-row"><span className={`asset-token asset-token--${asset.tone}`}>{asset.symbol.slice(0, 1)}</span><div><strong>{asset.symbol}</strong><span>{asset.action}</span></div><span className="order-mini-value"><strong>{liveValue === null ? '—' : formatCurrency(liveValue)}</strong><small>{liveValue === null ? 'Connect wallet' : formatMarketPrice(asset.id, market)}</small></span><ChevronRight size={14} /></div>
}

function AssetDecisionCard({ asset, market, portfolio }: { asset: RankedAsset; market: MarketState; portfolio: LivePortfolio }) {
  const change = formatMarketChange(asset.id, market)
  const liveValue = getLiveAssetValue(asset.id, portfolio)
  const livePercentage = liveValue !== null && portfolio.total > 0 ? `${((liveValue / portfolio.total) * 100).toFixed(1)}%` : '—'
  const connected = portfolio.holdings.length > 0
  return <article className="asset-decision-card"><div className="decision-rank">{asset.rank}</div><div className={`decision-token asset-token asset-token--${asset.tone}`}>{asset.symbol.slice(0, 1)}</div><div className="decision-main"><div className="decision-title"><div><strong>{asset.symbol}</strong><span>{asset.name}</span><small className="asset-market-price">{formatMarketPrice(asset.id, market)} {change && <em>{change}</em>}</small></div><span className={`decision-action decision-action--${asset.volatilityTone}`}>{asset.action}</span></div><p>{asset.reason}</p><div className="decision-signals"><div className="signal"><span>{connected ? 'Live value' : 'Wallet value'}</span><strong>{liveValue === null ? '—' : formatCurrency(liveValue)}</strong><small>{livePercentage} of {connected ? 'priced wallet' : 'wallet not connected'}</small></div><div className="signal signal--wide"><span>Liquidity</span><div className="signal-bar"><i style={{ width: asset.liquidityWidth }} /></div><strong>{asset.liquidity}</strong></div><div className="signal"><span>Volatility</span><strong className={`volatility-${asset.volatilityTone}`}>{asset.volatility}</strong><small>Market context</small></div></div></div><button className="decision-detail" aria-label={`Open details for ${asset.symbol}`}><ArrowUpRight size={16} /></button></article>
}