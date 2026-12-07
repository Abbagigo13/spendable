export interface SolanaRequest {
  method?: string
}

export interface SolanaResponse {
  statusCode: number
  setHeader(name: string, value: string): void
  end(body?: string): void
}

export function handleSolanaWalletRequest(request: SolanaRequest, response: SolanaResponse, address: string): Promise<void>
