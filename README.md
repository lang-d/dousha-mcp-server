# dousha-mcp-server

Zero-dependency MCP server for the [Dousha](https://doushahelp.win/pricing) unified AI video & image generation API (`Seedance`, `HappyWan`, `Pixverse`, `Topaz`, `Nano Banana`, `Seedream`, and more).

- **Pay-as-you-go** (no monthly subscription lock-in)
- **Auto-refund on failed tasks**
- **Typically ~70–80% cheaper** than platforms like Kie.ai or fal.ai on comparable routes
- **International checkout** via Whop (cards, from $1.99) or USDT (TRC20)
- Live rates & model IDs (no signup needed to browse): https://doushahelp.win/pricing
- Anonymous API documentation: https://doushahelp.win/model-guide

## Tools Included

| Tool | Endpoint | Purpose |
|---|---|---|
| `dousha_list_models` | `GET /v1/models` | List active video models & capabilities |
| `dousha_create_video` | `POST /v1/videos` | Start an async video generation job (`model`, `prompt`, `seconds`, optional `ratio`, `audio`, `n`, `references`) |
| `dousha_get_video` | `GET /v1/videos/:id` | Poll status & result metadata |
| `dousha_create_image` | `POST /v1/images/generations` | Generate images |
| `dousha_get_image_task` | `GET /v1/images/tasks/:id` | Poll async image task status |

## Quick Setup (Claude Desktop / Cursor / MCP Clients)

Works directly from GitHub (no npm account needed):

```json
{
  "mcpServers": {
    "dousha": {
      "command": "npx",
      "args": ["-y", "github:lang-d/dousha-mcp-server"],
      "env": {
        "DOUSHA_API_KEY": "your-dousha-api-key",
        "DOUSHA_BASE_URL": "https://doushahelp.win"
      }
    }
  }
}
```

## Notes

- Requires Node.js 18+ (zero external npm dependencies).
- Reference media files should be uploaded via `POST /v1/files` first, then passed as `{ "file_id": "...", "role": "..." }` in `references`.
- Contact & support: `hello@usedousha.com` · Discord: https://discord.gg/tkvxP3pUeR
