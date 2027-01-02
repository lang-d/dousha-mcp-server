# dousha-mcp-server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-lang-d-dousha-mcp-server-6a61378b/badge.svg)](https://www.tensorblock.co/mcp/servers/github-lang-d-dousha-mcp-server-6a61378b)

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

## CLI & Agent Skill (No MCP Setup Needed)

For Claude Code, Codex, Cursor, or shell scripts, you can use `cli.js` directly with `DOUSHA_API_KEY`:

```bash
git clone https://github.com/lang-d/dousha-mcp-server.git
cd dousha-mcp-server

# List active models
node cli.js models

# Generate a video (async)
DOUSHA_API_KEY=your-key node cli.js video create --model "<model_id>" --prompt "A cinematic drone shot over misty mountains" --seconds 5 --ratio 16:9

# Poll task status
DOUSHA_API_KEY=your-key node cli.js video get "<task_id>"

# Generate an image
DOUSHA_API_KEY=your-key node cli.js image create --model "<image_model_id>" --prompt "Minimal studio product shot"
```

Drop `SKILL.md` into your agent's skills directory so coding agents automatically know how to invoke `cli.js`.

## Notes

- Requires Node.js 18+ (zero external npm dependencies).
- Reference media files should be uploaded via `POST /v1/files` first, then passed as `{ "file_id": "...", "role": "..." }` in `references`.
- Contact & support: `hello@usedousha.com` · Discord: https://discord.gg/tkvxP3pUeR
