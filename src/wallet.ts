import { useCallback, useEffect, useState } from 'react'

export type WalletSnapshot = {
  address: string
  network: string
  sol: { symbol: string; name: string; coingeckoId: string; supported: boolean; mint: string; quantity: number; lamports: number }
  tokens: Array<{ mint: string; symbol: string | null; name: string | null; coingeckoId: string | null; supported: boolean; quantity: string; rawQuantity: string; decimals: number }>
  fetchedAt: string
  sources: string[]
}

type WalletProvider = {
  isPhantom?: boolean
  isConnected?: boolean
  publicKey?: { toString(): string }
  connect(): Promise<{ publicKey?: { toString(): string }}>
  disconnect(): Promise<void>
  on?(event: string, handler: (publicKey?: { toString(): string } | null) => void): void
  removeListener?(event: string, handler: (publicKey?: { toString(): string } | null) => void): void
}

type ProviderId = 'phantom' | 'backpack' | 'solflare'

type WalletState = {
  providerAvailable: boolean
  address: string | null
  snapshot: WalletSnapshot | null
  connecting: boolean
  loading: boolean
  error: string | null
  walletName: string | null
  connect: (providerId?: ProviderId) => Promise<void>
  disconnect: () => Promise<void>
  refresh: () => Promise<void>
}

function getProvider(providerId: ProviderId = 'phantom') {
  if (typeof window === 'undefined') return null
  const injected = window as Window & { solana?: WalletProvider; phantom?: { solana?: WalletProvider }; backpack?: WalletProvider; solflare?: WalletProvider }
  if (providerId === 'backpack') return injected.backpack || null
  if (providerId === 'solflare') return injected.solflare || null
  return injected.phantom?.solana || injected.solana || null
}

async function fetchSnapshot(address: string, signal?: AbortSignal) {
  const response = await fetch(`/api/solana/wallet/${encodeURIComponent(address)}`, { signal })
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: { message?: string }} | null
    throw new Error(payload?.error?.message || 'Wallet data could not be refreshed.')
  }
  return response.json() as Promise<WalletSnapshot>
}

export function useSolanaWallet(): WalletState {
  const [provider, setProvider] = useState<WalletProvider | null>(null)
  const [walletName, setWalletName] = useState<string | null>(null)
  const [address, setAddress] = useState<string | null>(null)
  const [snapshot, setSnapshot] = useState<WalletSnapshot | null>(null)
  const [connecting, setConnecting] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!address) return
    setLoading(true)
    setError(null)
    try {
      setSnapshot(await fetchSnapshot(address))
    } catch (nextError) {
      if (nextError instanceof DOMException && nextError.name === 'AbortError') return
      setError(nextError instanceof Error ? nextError.message : 'Wallet data could not be refreshed.')
    } finally {
      setLoading(false)
    }
  }, [address])

  const connect = useCallback(async (providerId: ProviderId = 'phantom') => {
    const nextProvider = provider || getProvider(providerId)
    if (!nextProvider) {
      setError(`Install ${providerId === 'solflare' ? 'Solflare' : providerId === 'backpack' ? 'Backpack' : 'Phantom'} to connect a Solana wallet.`)
      return
    }

    setConnecting(true)
    setError(null)
    try {
      const response = await nextProvider.connect()
      const nextAddress = response.publicKey?.toString() || nextProvider.publicKey?.toString()
      if (!nextAddress) throw new Error('The wallet did not return a public address.')
      setProvider(nextProvider)
      setWalletName(providerId === 'solflare' ? 'Solflare' : providerId === 'backpack' ? 'Backpack' : 'Phantom')
      setAddress(nextAddress)
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : 'Wallet connection was not completed.')
    } finally {
      setConnecting(false)
    }
  }, [provider])

  const disconnect = useCallback(async () => {
    try {
      await provider?.disconnect()
    } finally {
      setAddress(null)
      setSnapshot(null)
      setWalletName(null)
      setError(null)
    }
  }, [provider])

  useEffect(() => {
    const nextProvider = getProvider()
    setProvider(nextProvider)
    if (nextProvider?.isConnected && nextProvider.publicKey) {
      setWalletName('Phantom')
      setAddress(nextProvider.publicKey.toString())
    }
  }, [])

  useEffect(() => {
    if (!address) {
      setSnapshot(null)
      return
    }
    void refresh()
  }, [address, refresh])

  useEffect(() => {
    if (!provider?.on) return
    const handleAccountChanged = (nextPublicKey?: { toString(): string } | null) => {
      setAddress(nextPublicKey?.toString() || null)
    }
    provider.on('accountChanged', handleAccountChanged)
    return () => provider.removeListener?.('accountChanged', handleAccountChanged)
  }, [provider])

  return { providerAvailable: Boolean(provider), address, snapshot, connecting, loading, error, walletName, connect, disconnect, refresh }
}
