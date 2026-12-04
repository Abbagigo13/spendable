# MCP Connection

## Purpose

The CoinGecko MCP server and Docs MCP can help an agent discover endpoints and understand schemas during development. They are development aids, not a replacement for the application’s server-side integration.

## What to connect

Use the official CoinGecko MCP server and Docs MCP described in the current CoinGecko documentation. Keep MCP configuration local to the developer or coding agent environment. Do not commit personal MCP credentials or private configuration.

Example Claude Code setup from the hackathon brief:

```bash
npx skills add coingecko/skills -g -y
claude mcp add --transport http coingecko https://mcp.pro-api.coingecko.com/mcp
claude mcp add --transport http coingecko-docs https://docs.coingecko.com/mcp
```

## Safe usage rules

- Use MCP to inspect official endpoint documentation and examples.
- Verify endpoint names, plan access and rate limits before implementation.
- Do not paste private keys, wallet seeds or user data into prompts.
- Do not copy an MCP result into the UI as fabricated production data.
- Record the final endpoint and attribution decisions in `API.md`.
- Keep runtime application calls in typed server-side service modules.

## MCP is not runtime infrastructure

The deployed application should call the approved CoinGecko API through its server-side client. The app should not depend on a developer’s local MCP session being available.

## Troubleshooting

If MCP fails, use the official CoinGecko documentation directly, confirm the API key and check that the requested endpoint is available to the selected plan. Continue development with fixtures while the documentation or access issue is resolved.
