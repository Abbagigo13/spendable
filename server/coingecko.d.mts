export interface SpendableRequest {
  method?: string
  url?: string
}

export interface SpendableResponse {
  statusCode: number
  setHeader(name: string, value: string): void
  end(body?: string): void
}

export function handleCoinGeckoRequest(request: SpendableRequest, response: SpendableResponse): Promise<void>
