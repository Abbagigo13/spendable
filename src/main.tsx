import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownRight,
  ArrowRight,
  BarChart3,
  Check,
  CircleHelp,
  Clock3,
  Coins,
  Compass,
  FileText,
  GitBranch,
  HeartHandshake,
  Layers3,
  LockKeyhole,
  Menu,
  MoveUpRight,
  ShieldCheck,
  Sparkles,
  WalletCards,
  X,
  Zap,
} from 'lucide-react'
import './styles.css'
import { DashboardApp } from './dashboard'
import { DocsPage } from './docs'

const features = [
  {
    icon: Clock3,
    eyebrow: '01 · See the runway',
    title: 'Know how long your wallet can carry you.',
    copy: 'Turn your holdings and monthly budget into an honest number of days. No charts to decode, no guessing what “enough” means.',
    className: 'feature-card feature-card--wide',
  },
  {
    icon: Compass,
    eyebrow: '02 · Choose with context',
    title: 'A spending order that makes sense.',
    copy: 'Compare live liquidity and volatility from CoinGecko market data before you sell or spend an asset.',
    className: 'feature-card feature-card--sage',
  },
  {
    icon: BarChart3,
    eyebrow: '03 · Test the next month',
    title: 'See what changes before it does.',
    copy: 'Try a price move or a new budget and understand the effect on your runway in seconds.',
    className: 'feature-card feature-card--cream',
  },
  {
    icon: Zap,
    eyebrow: '04 · Stay in control',
    title: 'Read-only, so you stay in control.',
    copy: 'Spendable only reads your public address. It never holds your funds and never asks you to sign anything.',
    className: 'feature-card feature-card--ink',
  },
]

const steps = [
  ['Connect', 'Your public wallet address is all Spendable needs to start.'],
  ['Set a budget', 'Add the monthly number that makes your life feel covered.'],
  ['Get the picture', 'We bring together wallet balances, market context and liquidity.'],
  ['Make a call', 'See runway, compare assets and choose the next sensible move.'],
]

const docs = [
  ['Product requirements', 'PRD.md', 'What we are building and why'],
  ['Design system', 'DESIGN.md', 'The thinking behind every screen'],
  ['Architecture', 'ARCHITECTURE.md', 'How the pieces fit together'],
  ['API reference', 'API.md', 'Routes, schemas and errors'],
  ['Setup guide', 'Setup.md', 'Run the project locally'],
  ['Security', 'Authentication & Security.md', 'Wallet and secret boundaries'],
  ['Integrations', 'Integrations.md', 'CoinGecko and Solana details'],
  ['Testing & debugging', 'Testing & QA.md', 'Keep the product dependable'],
].map(([title, file, copy]) => [title, file, copy, `https://github.com/Abbagigo13/spendable/blob/main/docs/${encodeURIComponent(file)}`])

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Spendable home" onClick={closeMenu}>
          <span className="brand-mark"><span /></span>
          <span>spendable</span>
        </a>
        <nav className={menuOpen ? 'main-nav main-nav--open' : 'main-nav'} aria-label="Main navigation">
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#trust" onClick={closeMenu}>Why trust it</a>
          <a href="/docs" onClick={closeMenu}>Docs</a>
          <a className="nav-cta" href="/app" onClick={closeMenu}>Open the dashboard <ArrowRight size={15} /></a>
        </nav>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> Built for the way crypto actually gets used</div>
            <h1>Make your wallet useful <em>in real life.</em></h1>
            <p className="hero-lede">Spendable turns a Solana wallet into a practical spending plan — so you know what you can afford, what to use next and how long it will last.</p>
            <div className="hero-actions">
              <a className="button button--primary" href="/app">Open the dashboard <ArrowRight size={17} /></a>
              <a className="text-link" href="#how-it-works">See how it works <ArrowDownRight size={16} /></a>
            </div>
            <div className="hero-note"><ShieldCheck size={16} /> Read-only. Spendable never asks you to sign anything.</div>
          </div>
          <div className="hero-product" aria-label="Spendable product preview">
            <div className="product-window">
              <div className="window-topline"><div className="window-dots"><i /><i /><i /></div><span>spendable / overview</span><span className="window-status"><span /> sample preview</span></div>
              <div className="product-content">
                <div className="product-nav">
                  <div className="mini-brand"><span className="brand-mark brand-mark--small"><span /></span> spendable</div>
                  <div className="mini-nav active"><Layers3 size={15} /> Overview</div>
                  <div className="mini-nav"><WalletCards size={15} /> Expenses</div>
                  <div className="mini-nav"><Compass size={15} /> Spend order</div>
                  <div className="mini-nav"><BarChart3 size={15} /> Scenarios</div>
                  <div className="mini-nav"><CircleHelp size={15} /> Help</div>
                  <div className="mini-wallet"><span className="wallet-avatar">◎</span><span>sample</span></div>
                </div>
                <div className="product-main">
                  <div className="product-greeting"><span>Sample data</span><strong>Your wallet, made legible.</strong></div>
                  <div className="metric-row">
                    <div className="metric metric--highlight"><span>Estimated runway</span><strong>41 <small>days</small></strong><div className="metric-foot"><ArrowDownRight size={14} /> 6 days if SOL falls 20%</div></div>
                    <div className="metric"><span>Wallet value</span><strong>€2,430<small>.80</small></strong><div className="metric-foot metric-foot--muted">Across 4 assets</div></div>
                    <div className="metric"><span>Monthly budget</span><strong>€1,200</strong><div className="metric-foot metric-foot--muted">€39.42 per day</div></div>
                  </div>
                  <div className="product-grid">
                    <div className="chart-panel"><div className="panel-heading"><div><span>Wallet runway</span><strong>Next 90 days</strong></div><span className="legend"><i /> base plan</span></div><div className="chart"><div className="chart-grid"><i /><i /><i /><i /></div><svg viewBox="0 0 500 164" preserveAspectRatio="none" role="img" aria-label="Runway projection chart"><path className="chart-area" d="M0,18 C42,20 70,28 105,34 S170,48 205,57 S268,70 304,82 S365,99 405,116 S463,138 500,149 L500,164 L0,164 Z" /><path className="chart-line" d="M0,18 C42,20 70,28 105,34 S170,48 205,57 S268,70 304,82 S365,99 405,116 S463,138 500,149" /></svg><div className="chart-labels"><span>Today</span><span>30 days</span><span>60 days</span><span>90 days</span></div></div></div>
                    <div className="recommendation"><div className="rec-kicker"><Sparkles size={14} /> Recommended next action</div><h3>Use USDC for rent.</h3><p>It covers 29% of this month’s budget without exposing your more volatile assets.</p><div className="rec-reasons"><span><Check size={13} /> High liquidity</span><span><Check size={13} /> No expected price impact</span></div><a href="#features">View spend order <ArrowRight size={14} /></a></div>
                  </div>
                  <div className="assets-panel"><div className="panel-heading"><div><span>Your assets</span><strong>What to use next</strong></div><a href="#features">See all <ArrowRight size={14} /></a></div><div className="asset-list"><AssetRow symbol="USDC" name="USD Coin" value="€900.00" change="Stable" tone="stable" action="Use first" /><AssetRow symbol="SOL" name="Solana" value="€840.20" change="+12.4%" tone="positive" action="Use after USDC" /><AssetRow symbol="JUP" name="Jupiter" value="€502.60" change="+4.1%" tone="positive" action="Hold" /></div></div>
                </div>
              </div>
            </div>
            <div className="hero-product-caption"><span className="caption-line" /> Illustrative preview with sample numbers. Connect a wallet to see your own.</div>
          </div>
        </section>

        <section className="signal-strip"><div className="section-wrap signal-inner"><span>For people paid in crypto.</span><span>For budgets that start on-chain.</span><span>For the decision after “what do I own?”</span></div></section>

        <section className="story section-wrap" id="how-it-works">
          <div className="section-intro"><div className="eyebrow">The gap</div><h2>A balance is not a plan.</h2><p>Crypto wallets are good at showing you what you hold. They are not good at helping you decide what to do with it on Tuesday morning.</p></div>
          <div className="story-grid"><div className="story-note story-note--problem"><span className="note-number">01</span><h3>“Can I cover rent this month?”</h3><p>Finding the answer today means opening a wallet, a market-data page, a calculator and a spreadsheet — then trusting your own interpretation.</p><div className="scribble">too many tabs <ArrowRight size={17} /></div></div><div className="story-arrow"><ArrowRight size={28} /></div><div className="story-note story-note--answer"><span className="note-number">02</span><h3>“Use USDC. You have 41 days.”</h3><p>Spendable brings the context together and puts the useful answer first, with the evidence still one click away.</p><div className="answer-badge"><Check size={15} /> clear enough to act on</div></div></div>
        </section>

        <section className="how-section section-wrap">
          <div className="section-intro section-intro--row"><div><div className="eyebrow">The workflow</div><h2>Four steps from wallet to <em>“I know.”</em></h2></div><p>Spendable works with the assets you already hold. It does not ask you to become a trader to make a spending decision.</p></div>
          <div className="steps-grid">{steps.map(([title, copy], index) => <div className="step" key={title}><span className="step-number">0{index + 1}</span><h3>{title}</h3><p>{copy}</p>{index < steps.length - 1 && <ArrowRight className="step-arrow" size={18} />}</div>)}</div>
        </section>

        <section className="features-section" id="features"><div className="section-wrap"><div className="section-intro section-intro--row"><div><div className="eyebrow">The useful bits</div><h2>Less dashboard. <em>More direction.</em></h2></div><p>Every feature exists to make one real-world money decision easier — not to fill a screen with information.</p></div><div className="features-grid">{features.map(({ icon: Icon, eyebrow, title, copy, className }) => <article className={className} key={title}><div className="feature-top"><span>{eyebrow}</span><Icon size={21} /></div><h3>{title}</h3><p>{copy}</p><a href="#join">Learn more <ArrowRight size={15} /></a></article>)}</div></div></section>

        <section className="trust-section" id="trust"><div className="section-wrap trust-grid"><div className="trust-copy"><div className="eyebrow">The trust layer</div><h2>Your wallet stays yours.</h2><p>Spendable is a read-only decision layer. It helps you understand the trade-offs before you pay. It never asks for your seed phrase, never holds your funds and never signs a transaction behind your back.</p><a className="text-link" href="/docs#privacy">Read the security notes <ArrowRight size={16} /></a></div><div className="trust-list"><TrustItem icon={LockKeyhole} title="Public data only" copy="We start with the public address your wallet chooses to share." /><TrustItem icon={HeartHandshake} title="Nothing to sign" copy="Spendable is read-only. It never asks your wallet to sign or send a transaction." /><TrustItem icon={Sparkles} title="Evidence, not a black box" copy="Every recommendation shows the live numbers behind it." /><TrustItem icon={Coins} title="CoinGecko at work" copy="Market data powers the product, with attribution wherever it appears." /></div></div></section>

        <section className="docs-section section-wrap" id="docs"><div className="docs-heading"><div><div className="eyebrow">Open by default</div><h2>See how it is being built.</h2></div><div><p>The product docs are part of the product. Start with the idea, follow the architecture and then run it yourself.</p><a className="text-link" href="/docs" style={{ display: 'inline-flex', marginTop: 16 }}>Read the overview <ArrowRight size={16} /></a></div></div><div className="docs-grid">{docs.map(([title, file, copy, href]) => <a className="doc-card" href={href} target="_blank" rel="noreferrer" key={file}><div className="doc-icon"><FileText size={17} /></div><div><strong>{title}</strong><span>{copy}</span></div><MoveUpRight size={15} /></a>)}</div></section>

        <section className="join-section section-wrap" id="join"><div className="join-card"><div className="join-orbit join-orbit--one" /><div className="join-orbit join-orbit--two" /><div className="eyebrow eyebrow--light"><span className="eyebrow-dot" /> First dashboard slice is live</div><h2>The next useful thing in your wallet.</h2><p>Start with the question that matters: what can I actually do with what I hold?</p><a className="button button--light" href="/app">Open the dashboard <ArrowRight size={17} /></a><span className="join-footnote">No financial advice. No custody. No noise.</span></div></section>
      </main>

      <footer className="site-footer section-wrap"><a className="brand" href="#top"><span className="brand-mark"><span /></span><span>spendable</span></a><span className="footer-copy">A calmer way to use a crypto wallet.</span><div className="footer-right"><span>Built on Solana · Powered by CoinGecko</span><a href="https://github.com/Abbagigo13/spendable" target="_blank" rel="noreferrer" aria-label="Spendable on GitHub"><GitBranch size={17} /></a></div></footer>
    </div>
  )
}

function AssetRow({ symbol, name, value, change, tone, action }: { symbol: string; name: string; value: string; change: string; tone: string; action: string }) {
  return <div className="asset-row"><div className={`asset-token asset-token--${tone}`}>{symbol.slice(0, 1)}</div><div className="asset-name"><strong>{symbol}</strong><span>{name}</span></div><div className="asset-value"><strong>{value}</strong><span className={tone === 'positive' ? 'positive' : ''}>{change}</span></div><span className="asset-action">{action}</span></div>
}

function TrustItem({ icon: Icon, title, copy }: { icon: typeof LockKeyhole; title: string; copy: string }) {
  return <div className="trust-item"><div className="trust-item-icon"><Icon size={18} /></div><div><h3>{title}</h3><p>{copy}</p></div></div>
}

export default App

const currentPath = window.location.pathname
createRoot(document.getElementById('root')!).render(currentPath.startsWith('/app') ? <DashboardApp /> : currentPath.startsWith('/docs') ? <DocsPage /> : <App />)