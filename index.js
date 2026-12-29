#!/usr/bin/env node
/**
 * Zero-dependency MCP stdio server for Dousha unified AI video & image API.
 * Env:
 *   DOUSHA_API_KEY   (required for generation/task calls)
 *   DOUSHA_BASE_URL  (optional, defaults to https://doushahelp.win)
 */
import readline from "node:readline";

const BASE_URL = (process.env.DOUSHA_BASE_URL || "https://doushahelp.win").replace(/\/+$/, "");
const API_KEY = (process.env.DOUSHA_API_KEY || "").trim();

const TOOLS = [
  {
    name: "dousha_list_models",
    description: "List currently available Dousha video models and their capabilities/pricing metadata (GET /v1/models).",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "dousha_create_video",
    description: "Submit an asynchronous AI video generation task (POST /v1/videos). Auto-refunded if the task fails.",
    inputSchema: {
      type: "object",
      required: ["model", "prompt", "seconds"],
      properties: {
        model: { type: "string", description: "Model ID from dousha_list_models or https://doushahelp.win/pricing" },
        prompt: { type: "string", description: "Main video generation prompt" },
        seconds: { type: "integer", minimum: 1, maximum: 120, description: "Output video duration in seconds" },
        n: { type: "integer", minimum: 1, description: "Optional number of videos" },
        ratio: { type: "string", description: "Optional aspect ratio (e.g. 16:9, 9:16, 1:1)" },
        audio: { type: "boolean", description: "Optional native audio toggle (when supported by model)" },
        prompt_part2: { type: "string", description: "Optional second prompt segment (when supported by model)" },
        face_processing: { type: "boolean", description: "Optional face processing toggle (when supported by model)" },
        references: {
          type: "array",
          description: "Optional uploaded reference assets from /v1/files",
          items: {
            type: "object",
            required: ["file_id", "role"],
            properties: {
              file_id: { type: "string" },
              role: { type: "string" },
            },
            additionalProperties: false,
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "dousha_get_video",
    description: "Check the status and result metadata of a video generation task (GET /v1/videos/:id).",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string", description: "Task ID returned by dousha_create_video" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "dousha_create_image",
    description: "Generate an image with Dousha (POST /v1/images/generations).",
    inputSchema: {
      type: "object",
      required: ["model", "prompt"],
      properties: {
        model: { type: "string", description: "Image model ID from https://doushahelp.win/pricing" },
        prompt: { type: "string", description: "Image generation prompt" },
        size: { type: "string", description: "Optional image size (e.g. 1024x1024)" },
        n: { type: "integer", minimum: 1, description: "Optional number of images" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "dousha_get_image_task",
    description: "Check the status of an async image generation task (GET /v1/images/tasks/:id).",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string", description: "Image task ID" },
      },
      additionalProperties: false,
    },
  },
];

function requireKey() {
  if (!API_KEY) {
    throw new Error("Missing DOUSHA_API_KEY environment variable.");
  }
}

async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = { Accept: "application/json" };
  if (auth) {
    requireKey();
    headers.Authorization = `Bearer ${API_KEY}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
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
    parsed = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${typeof parsed === "string" ? parsed : JSON.stringify(parsed)}`);
  }
  return parsed;
}

async function callTool(name, args = {}) {
  switch (name) {
    case "dousha_list_models":
      return await apiRequest("/v1/models", { auth: Boolean(API_KEY) });
    case "dousha_create_video": {
      const payload = {
        model: args.model,
        prompt: args.prompt,
        seconds: args.seconds,
      };
      for (const k of ["n", "ratio", "audio", "prompt_part2", "face_processing", "references"]) {
        if (args[k] !== undefined) payload[k] = args[k];
      }
      return await apiRequest("/v1/videos", { method: "POST", body: payload });
    }
    case "dousha_get_video":
      return await apiRequest(`/v1/videos/${encodeURIComponent(args.id)}`);
    case "dousha_create_image": {
      const payload = { model: args.model, prompt: args.prompt };
      if (args.size !== undefined) payload.size = args.size;
      if (args.n !== undefined) payload.n = args.n;
      return await apiRequest("/v1/images/generations", { method: "POST", body: payload });
    }
    case "dousha_get_image_task":
      return await apiRequest(`/v1/images/tasks/${encodeURIComponent(args.id)}`);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

async function handle(req) {
  if (!req || req.jsonrpc !== "2.0") return;
  const { id, method, params } = req;

  // Notifications have no id
  if (id === undefined) return;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "dousha-mcp-server", version: "0.1.0" },
        },
      });
      return;
    }
    if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
      return;
    }
    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }
    if (method === "tools/call") {
      const out = await callTool(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(out, null, 2) }],
        },
      });
      return;
    }
    send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    if (method === "tools/call") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: String(err?.message || err) }],
        },
      });
      return;
    }
    send({
      jsonrpc: "2.0",
      id,
      error: { code: -32000, message: String(err?.message || err) },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handle(JSON.parse(trimmed));
  } catch {
    // ignore malformed lines
  }
});
