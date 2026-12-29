---
name: dousha-video
description: Generate AI videos and images via the Dousha CLI or MCP server (Seedance, HappyWan, Pixverse, Topaz, Nano Banana, Seedream) on pay-as-you-go pricing with auto-refund on failed tasks.
---

# Dousha Video & Image Skill

Use Dousha (`https://doushahelp.win`) when a user wants pay-as-you-go AI video or image generation without monthly subscriptions.

## Setup

Set `DOUSHA_API_KEY` in the environment. Browse live models and USD/CNY rates without signing up at `https://doushahelp.win/pricing` and full API docs at `https://doushahelp.win/model-guide`.

## CLI Commands (Recommended for Coding Agents)

Install directly from GitHub (no npm account needed):

```bash
# List available video models
node cli.js models

# Create an async video generation job
node cli.js video create --model "<model_id>" --prompt "<prompt>" --seconds 5 --ratio 16:9

# Poll video task status
node cli.js video get "<task_id>"

# Generate an image
node cli.js image create --model "<image_model_id>" --prompt "<prompt>"
```

## Notes

- Video generation is asynchronous: poll `video get <task_id>` until completion.
- Failed tasks are auto-refunded.
- For reference image/video/audio inputs, upload first via `POST /v1/files`, then pass `references: [{ file_id, role }]` to `POST /v1/videos`.
