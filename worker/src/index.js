import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-4-8";

import { MODES, SYSTEM, EN_MODES, EN_SYSTEM } from "./prompts.mjs";

const json = (data, status, origin) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...cors(origin),
    },
  });

function cors(origin) {
  return {
    "access-control-allow-origin": origin || "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

// ALLOWED_ORIGINS 是逗号分隔的白名单；留空则放行任意来源（仅建议本地开发时如此）。
function resolveOrigin(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!allowed.length) return origin || "*";
  return allowed.includes(origin) ? origin : null;
}

// 基于 KV 的粗粒度限流：每 IP 每分钟 N 次。未绑定 KV 时自动跳过。
async function rateLimited(request, env) {
  if (!env.RATE_LIMIT) return false;
  const limit = Number(env.RATE_LIMIT_PER_MIN || 20);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = `rl:${ip}:${Math.floor(Date.now() / 60000)}`;
  const used = Number((await env.RATE_LIMIT.get(key)) || 0);
  if (used >= limit) return true;
  await env.RATE_LIMIT.put(key, String(used + 1), { expirationTtl: 120 });
  return false;
}

export default {
  async fetch(request, env) {
    const origin = resolveOrigin(request, env);

    if (request.method === "OPTIONS") {
      if (origin === null) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: cors(origin) });
    }

    if (origin === null) {
      return json({ error: "forbidden_origin", message: "来源不在白名单内" }, 403, "*");
    }

    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return json({ ok: true, model: MODEL }, 200, origin);
    }
    if (url.pathname !== "/api/mouthpiece") {
      return json({ error: "not_found", message: "没有这个接口" }, 404, origin);
    }
    if (request.method !== "POST") {
      return json({ error: "method_not_allowed", message: "只接受 POST" }, 405, origin);
    }
    if (!env.ANTHROPIC_API_KEY) {
      return json(
        { error: "not_configured", message: "服务端未配置 ANTHROPIC_API_KEY" },
        500,
        origin,
      );
    }
    if (await rateLimited(request, env)) {
      return json(
        { error: "rate_limited", message: "发疯太频繁了，缓一分钟再来" },
        429,
        origin,
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "bad_json", message: "请求体不是合法 JSON" }, 400, origin);
    }

    const mode = String(body?.mode || "");
    const quote = String(body?.quote || "").trim().slice(0, 500);
    const en = body?.lang === "en";
    const spec = (en ? EN_MODES : MODES)[mode];

    if (!Object.hasOwn(MODES, mode)) {
      return json(
        { error: "bad_mode", message: `mode 必须是 ${Object.keys(MODES).join(" / ")}` },
        400,
        origin,
      );
    }
    if (!quote && mode !== "letter") {
      return json({ error: "empty_quote", message: "先把老板那句话粘进来" }, 400, origin);
    }

    const userText = en ? (quote ? "Manager: " + quote : "Draft my resignation.") + "\n\n" + spec.style : quote
      ? `老板/HR 说的原话是：「${quote}」\n\n${spec.style}`
      : `用户没有提供具体语录，就写一封通用的辞职信。\n\n${spec.style}`;

    try {
      const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: spec.maxTokens,
        system: en ? EN_SYSTEM : SYSTEM,
        thinking: { type: "adaptive" },
        output_config: { effort: "low" },
        messages: [{ role: "user", content: userText }],
      });

      if (response.stop_reason === "refusal") {
        return json(
          { error: "refused", message: "这条内容模型不方便接，换句话试试" },
          422,
          origin,
        );
      }

      const text = response.content
        .filter((b) => b.type === "text")
        .map((b) => b.text)
        .join("")
        .trim();

      if (!text) {
        return json({ error: "empty_output", message: "没生成出内容，再试一次" }, 502, origin);
      }

      return json({ text, mode, label: spec.label, source: "ai" }, 200, origin);
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) {
        return json({ error: "upstream_rate_limited", message: "上游限流，稍后再试" }, 429, origin);
      }
      if (err instanceof Anthropic.AuthenticationError) {
        return json({ error: "bad_api_key", message: "服务端 API key 无效" }, 500, origin);
      }
      if (err instanceof Anthropic.APIError) {
        return json({ error: "upstream_error", message: `上游返回 ${err.status}` }, 502, origin);
      }
      return json({ error: "internal_error", message: "服务端出错了" }, 500, origin);
    }
  },
};
