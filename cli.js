#!/usr/bin/env node
/**
 * Zero-dependency CLI for Dousha unified AI video & image API.
 * Designed for humans and AI coding agents (Claude Code, Codex, Cursor, etc.).
 *
 * Env:
 *   DOUSHA_API_KEY   (required for generation/task calls)
 *   DOUSHA_BASE_URL  (optional, defaults to https://doushahelp.win)
 */

const BASE_URL = (process.env.DOUSHA_BASE_URL || "https://doushahelp.win").replace(/\/+$/, "");
const API_KEY = (process.env.DOUSHA_API_KEY || "").trim();

function usage() {
  console.log(`dousha — CLI for Dousha unified AI video & image API

Usage:
  dousha models
  dousha video create --model <id> --prompt <text> --seconds <n> [--ratio 16:9] [--audio] [--n 1]
  dousha video get <task_id>
  dousha image create --model <id> --prompt <text> [--size 1024x1024] [--n 1]
  dousha image get <task_id>

Env:
  DOUSHA_API_KEY   API key from https://doushahelp.win (required for create/get)
  DOUSHA_BASE_URL  Base URL (default: https://doushahelp.win)

Docs & pricing:
  https://doushahelp.win/pricing
  https://doushahelp.win/model-guide`);
}

function parseFlags(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

async function req(path, { method = "GET", body, auth = true } = {}) {
  const headers = { Accept: "application/json" };
  if (auth) {
    if (!API_KEY) {
      throw new Error("Missing DOUSHA_API_KEY environment variable.");
    }
    headers.Authorization = `Bearer ${API_KEY}`;
  }
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = text;
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${typeof parsed === "string" ? parsed : JSON.stringify(parsed)}`);
  }
  return parsed;
}

async function main() {
  const { pos, flags } = parseFlags(process.argv.slice(2));
  const [cmd, sub, arg1] = pos;

  if (!cmd || flags.help || cmd === "help" || cmd === "-h") {
    usage();
    return;
  }

  let out;
  if (cmd === "models") {
    out = await req("/v1/models", { auth: Boolean(API_KEY) });
  } else if (cmd === "video" && sub === "create") {
    if (!flags.model || !flags.prompt || flags.seconds === undefined) {
      throw new Error("Required: --model, --prompt, --seconds");
    }
    const seconds = Number.parseInt(String(flags.seconds), 10);
    if (!Number.isInteger(seconds) || seconds < 1) {
      throw new Error("--seconds must be a positive integer");
    }
    const body = { model: String(flags.model), prompt: String(flags.prompt), seconds };
    if (flags.ratio !== undefined) body.ratio = String(flags.ratio);
    if (flags.audio !== undefined) body.audio = flags.audio === true || flags.audio === "true";
    if (flags.n !== undefined) body.n = Number.parseInt(String(flags.n), 10);
    if (flags.prompt_part2 !== undefined) body.prompt_part2 = String(flags.prompt_part2);
    out = await req("/v1/videos", { method: "POST", body });
  } else if (cmd === "video" && sub === "get") {
    if (!arg1) throw new Error("Usage: dousha video get <task_id>");
    out = await req(`/v1/videos/${encodeURIComponent(arg1)}`);
  } else if (cmd === "image" && sub === "create") {
    if (!flags.model || !flags.prompt) {
      throw new Error("Required: --model, --prompt");
    }
    const body = { model: String(flags.model), prompt: String(flags.prompt) };
    if (flags.size !== undefined) body.size = String(flags.size);
    if (flags.n !== undefined) body.n = Number.parseInt(String(flags.n), 10);
    out = await req("/v1/images/generations", { method: "POST", body });
  } else if (cmd === "image" && sub === "get") {
    if (!arg1) throw new Error("Usage: dousha image get <task_id>");
    out = await req(`/v1/images/tasks/${encodeURIComponent(arg1)}`);
  } else {
    throw new Error(`Unknown command: ${pos.join(" ")}. Run with --help.`);
  }

  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error(String(err?.message || err));
  process.exit(1);
});
