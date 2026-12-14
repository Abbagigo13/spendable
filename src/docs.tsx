import { useEffect, useState } from 'react'
import { ArrowRight, Check, ExternalLink, Menu, X } from 'lucide-react'
import './docs.css'

const REPO_URL = 'https://github.com/Abbagigo13/spendable'

const toc = [
  ['overview', 'Overview'],
  ['quick-start', 'Quick start'],
  ['how-it-works', 'How it works'],
  ['runway', 'Runway'],
  ['spend-order', 'Spend order'],
  ['scenarios', 'Scenarios'],
  ['data-sources', 'Data sources'],
  ['api', 'API reference'],
  ['limits', 'Supported assets and limits'],
  ['privacy', 'Privacy and security'],
  ['run-locally', 'Run it locally'],
] as const

const flow = [
  ['Your wallet', 'Public address only'],
  ['Solana RPC', 'SOL + token balances'],
  ['CoinGecko', 'Price, 24h change, 24h volume'],
  ['Your inputs', 'Monthly budget + expenses'],
  ['Calculation', 'Runway, ranking, scenario'],
] as const

const steps = [
  ['Connect, read-only', 'Connect Phantom. Spendable receives your public wallet address and nothing else. It never asks for a seed phrase, a private key or a signature.'],
  ['Read real holdings', 'A server route asks Solana for your SOL balance and your SPL token accounts. Nothing is invented: no wallet means an empty state, not a demo balance.'],
  ['Price them with CoinGecko', 'Supported holdings are valued in EUR with live CoinGecko prices. Each asset also gets its 24h price change and 24h trading volume.'],
  ['Add your budget and expenses', 'Set a monthly budget in Settings and add upcoming expenses. Both are stored only in your browser.'],
  ['See the runway', 'Spendable spends your wallet value down by your daily budget and your scheduled expenses, and shows how many days that lasts.'],
  ['Get a spend order', 'Your holdings are ranked by what is sensible to use first. Each reason is written from the live numbers, so you can check it.'],
] as const

function Code({ children }: { children: string }) {
  return <pre className="dx-code"><code>{children}</code></pre>
}

export function DocsPage() {
  const [active, setActive] = useState<string>('overview')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.title = 'Docs — Spendable'
    const sections = toc.map(([id]) => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node))
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) setActive(visible[0].target.id)
    }, { rootMargin: '-90px 0px -65% 0px', threshold: 0 })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="dx-shell">
      <header className="dx-header">
        <a className="brand" href="/" aria-label="Spendable home"><span className="brand-mark"><span /></span><span>spendable</span></a>
        <nav className={menuOpen ? 'dx-nav dx-nav--open' : 'dx-nav'} aria-label="Docs navigation">
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a className="dx-nav-current" href="#overview" onClick={closeMenu}>Docs</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub <ExternalLink size={12} /></a>
          <a className="nav-cta" href="/app">Open the dashboard <ArrowRight size={15} /></a>
        </nav>
        <button className="menu-toggle dx-menu" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      </header>

      <div className="dx-layout">
        <aside className="dx-toc" aria-label="On this page">
          <span className="dx-toc-label">On this page</span>
          {toc.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'dx-toc-link dx-toc-link--active' : 'dx-toc-link'}>{label}</a>)}
        </aside>

        <main className="dx-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> Docs</div>
          <h1 className="dx-title">Spendable, <em>end to end.</em></h1>
          <p className="dx-lede">What Spendable does, how a number on screen is produced, and how to call the routes behind it.</p>

          <section id="overview" className="dx-section">
            <h2>Overview</h2>
            <p>Spendable is a read-only web app that turns a Solana wallet into a spending plan. Wallets answer “what do I own?”. Spendable answers the next questions: <strong>how many days will it last, and which asset should I use first?</strong></p>
            <p><strong>Two data sources, strict lanes.</strong> Solana RPC tells us what is in the wallet. CoinGecko tells us what it is worth and how liquid and volatile each asset is. Everything else is deterministic arithmetic on those two inputs plus the budget and expenses you enter. There is no AI guessing at your balance and no hidden model.</p>
            <p><strong>No mock data.</strong> With no wallet connected, the app shows empty states. It never invents a balance, a runway or a recommendation.</p>
            <p><strong>Not a trading tool.</strong> Spendable is built for everyday spending decisions. It provides calculations and educational information, not financial, tax or investment advice.</p>
          </section>

          <section id="quick-start" className="dx-section">
            <h2>Quick start</h2>
            <ol className="dx-list">
              <li>Open the <a href="/app">dashboard</a> and choose <strong>Connect wallet</strong>. Approve the connection in Phantom (it only shares your public address).</li>
              <li>Go to <strong>Settings</strong> and set your <strong>monthly budget</strong> in euros.</li>
              <li>Go to <strong>Expenses</strong> and add anything you need to pay soon: name, amount, how many days until it is due, and whether it repeats.</li>
              <li>Check <strong>Overview</strong> for your runway, <strong>Spend order</strong> for what to use first, and <strong>Scenarios</strong> to see what a 20% SOL drop would change.</li>
            </ol>
          </section>

          <section id="how-it-works" className="dx-section">
            <h2>How it works</h2>
            <p>Every figure in the app follows the same path, from your public address to a number you can read.</p>
            <div className="dx-flow">
              {flow.map(([title, copy], index) => <div className="dx-flow-step" key={title}><strong>{title}</strong><span>{copy}</span>{index < flow.length - 1 && <ArrowRight className="dx-flow-arrow" size={16} />}</div>)}
            </div>
            <div className="dx-steps">
              {steps.map(([title, copy], index) => <div className="dx-step" key={title}><span className="dx-step-number">0{index + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></div>)}
            </div>
          </section>

          <section id="runway" className="dx-section">
            <h2>Runway</h2>
            <p>Runway is the number of days your wallet can cover your plan. It is calculated, not predicted.</p>
            <Code>{`daily budget = monthly budget ÷ 30.4375
balance(day) = wallet value
             − daily budget × day
             − planned expenses due by that day
runway = first day where balance(day) reaches zero`}</Code>
            <p>Wallet value is the sum of your <em>priced</em> holdings in EUR (balance × live CoinGecko price). Tokens Spendable cannot price are counted as “unpriced” and left out, instead of being guessed. The projection chart plots the same formula over 30, 60 or 90 days.</p>
          </section>

          <section id="spend-order" className="dx-section">
            <h2>Spend order</h2>
            <p>The spend order ranks the assets you actually hold, using CoinGecko market data. It is about what is sensible to spend, not about trading.</p>
            <div className="dx-table-wrap"><table className="dx-table">
              <thead><tr><th>Signal</th><th>Source</th><th>How it is read</th></tr></thead>
              <tbody>
                <tr><td>Liquidity</td><td>24h trading volume (EUR)</td><td>Very high at €1B+, high at €100M+, medium at €10M+, otherwise low</td></tr>
                <tr><td>Volatility</td><td>24h price change</td><td>Assets: low under 2%, medium under 6%, otherwise high. Stablecoins: low under 0.5% (peg check), otherwise medium</td></tr>
                <tr><td>Stablecoin</td><td>Asset type</td><td>Stablecoins rank first</td></tr>
              </tbody>
            </table></div>
            <p>The score is simple and visible: <code>+10</code> for a stablecoin, <code>+2</code> per liquidity level and <code>−3</code> per volatility level. Ties go to the larger holding. Each card explains itself with the live change and volume figures that produced its place.</p>
            <div className="dx-table-wrap"><table className="dx-table">
              <thead><tr><th>Label</th><th>Meaning</th></tr></thead>
              <tbody>
                <tr><td>Use first</td><td>Best-ranked holding to spend from right now</td></tr>
                <tr><td>Use next / Use later</td><td>Next in line once the first is used</td></tr>
                <tr><td>Hold for now</td><td>High recent volatility, so spending it exposes your runway to price swings</td></tr>
                <tr><td>Avoid selling</td><td>Low trading volume, so selling may be hard at a fair price</td></tr>
              </tbody>
            </table></div>
          </section>

          <section id="scenarios" className="dx-section">
            <h2>Scenarios</h2>
            <p>The Scenarios page runs the same runway calculation twice: once as is, and once with the value of your <strong>SOL</strong> holding reduced by 20%. The difference shows how exposed your runway is to SOL. A wallet that is mostly stablecoin will show a small difference, which is the point.</p>
          </section>

          <section id="data-sources" className="dx-section">
            <h2>Data sources</h2>
            <h3>CoinGecko</h3>
            <p>Spendable calls CoinGecko’s <code>/simple/price</code> endpoint from its own server route, so the API key never reaches the browser. For each asset it reads the EUR price, the 24h change and the 24h volume. Results are cached for 30 seconds. CoinGecko also powers the live market board of crypto and tokenized-stock assets. Attribution (“Powered by CoinGecko API”) is shown with a link where the data drives a decision.</p>
            <h3>Solana</h3>
            <p>A server route calls Solana JSON-RPC (<code>getBalance</code> and <code>getTokenAccountsByOwner</code>) for your public address and returns the SOL balance plus SPL token accounts. Snapshots are cached for 15 seconds. The RPC endpoint is configurable with <code>SOLANA_RPC_URL</code>.</p>
          </section>

          <section id="api" className="dx-section">
            <h2>API reference</h2>
            <p>Both routes are read-only <code>GET</code> routes. Any other method returns <code>405</code>.</p>
            <h3>GET /api/coingecko/prices</h3>
            <div className="dx-table-wrap"><table className="dx-table">
              <thead><tr><th>Query</th><th>Required</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td><code>ids</code></td><td>Yes</td><td>Comma-separated CoinGecko IDs, for example <code>solana,usd-coin</code> (up to 100)</td></tr>
                <tr><td><code>vs_currencies</code></td><td>No</td><td>Comma-separated currencies, default <code>usd</code>. The app requests <code>eur</code></td></tr>
              </tbody>
            </table></div>
            <p>Example response shape (values illustrative):</p>
            <Code>{`{
  "data": [
    {
      "id": "solana",
      "prices": { "eur": 53.3 },
      "change24h": { "eur": -0.51 },
      "volume24h": { "eur": 1500000000 },
      "lastUpdatedAt": "2026-12-13T17:00:00.000Z"
    }
  ],
  "fetchedAt": "2026-12-13T17:00:05.000Z",
  "staleAt": "2026-12-13T17:00:35.000Z",
  "sources": ["CoinGecko"],
  "cached": false
}`}</Code>
            <h3>GET /api/solana/wallet/:address</h3>
            <p>Returns a read-only snapshot for a Solana address. Invalid addresses return <code>400</code>.</p>
            <Code>{`{
  "address": "<wallet address>",
  "network": "mainnet-beta",
  "sol": { "symbol": "SOL", "coingeckoId": "solana", "quantity": 0.0056, "lamports": 5600000 },
  "tokens": [
    { "mint": "<token mint>", "symbol": "USDC", "coingeckoId": "usd-coin", "supported": true, "quantity": "1", "decimals": 6 }
  ],
  "fetchedAt": "2026-12-13T17:00:05.000Z",
  "sources": ["Solana RPC"],
  "cached": false
}`}</Code>
            <h3>Errors</h3>
            <Code>{`{ "error": { "code": "SOLANA_RPC_UNAVAILABLE", "message": "Wallet data could not be refreshed.", "retryable": true } }`}</Code>
          </section>

          <section id="limits" className="dx-section">
            <h2>Supported assets and limits</h2>
            <ul className="dx-checks">
              <li><Check size={15} /> Valued today: SOL, USDC, JUP and BONK.</li>
              <li><Check size={15} /> Any other token is shown in the “unpriced” count and excluded from totals, never guessed.</li>
              <li><Check size={15} /> Ranking uses 24h change and 24h volume, not long-term price history or profit and loss.</li>
              <li><Check size={15} /> Prices are in EUR. Market data can be delayed or incomplete.</li>
              <li><Check size={15} /> Spendable does not create payments or sign transactions yet.</li>
            </ul>
          </section>

          <section id="privacy" className="dx-section">
            <h2>Privacy and security</h2>
            <ul className="dx-checks">
              <li><Check size={15} /> Read-only: no signing, no custody, no private keys, no seed phrase.</li>
              <li><Check size={15} /> The CoinGecko API key lives on the server and is never sent to the browser.</li>
              <li><Check size={15} /> Your monthly budget and expenses stay in your browser’s local storage.</li>
              <li><Check size={15} /> Only your public wallet address is sent to the server, to read public onchain balances.</li>
            </ul>
          </section>

          <section id="run-locally" className="dx-section">
            <h2>Run it locally</h2>
            <Code>{`git clone ${REPO_URL}.git
cd spendable
npm install
cp .env.example .env.local   # add your COINGECKO_API_KEY
npm run dev`}</Code>
            <div className="dx-table-wrap"><table className="dx-table">
              <thead><tr><th>Variable</th><th>Required</th><th>Purpose</th></tr></thead>
              <tbody>
                <tr><td><code>COINGECKO_API_KEY</code></td><td>Yes</td><td>CoinGecko API key, server-side only</td></tr>
                <tr><td><code>SOLANA_RPC_URL</code></td><td>For production</td><td>Solana RPC endpoint. The free public endpoint is rate-limited and often blocked from cloud hosts</td></tr>
              </tbody>
            </table></div>
            <p className="dx-cta-row"><a className="button button--primary" href="/app">Open the dashboard <ArrowRight size={17} /></a><a className="text-link" href={REPO_URL} target="_blank" rel="noreferrer">GitHub repository <ExternalLink size={14} /></a></p>
          </section>
        </main>
      </div>
    </div>
  )
}