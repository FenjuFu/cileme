# 辞了么 · 职场嘴替 API

一个极薄的 Cloudflare Worker，把「老板语录 + 风格」转成一条嘴替回复。
模型 key 只存在服务端，前端永远看不到。

## 接口

### `POST /api/mouthpiece`

```json
{ "quote": "把公司当成家", "mode": "yy" }
```

| 字段 | 说明 |
| --- | --- |
| `quote` | 老板/HR 的原话，最长 500 字。`mode` 为 `letter` 时可省略。 |
| `mode` | `eq` 高情商 / `yy` 阴阳怪气 / `mad` 发疯文学 / `letter` 辞职信 |

成功返回：

```json
{ "text": "……", "mode": "yy", "label": "阴阳怪气", "source": "ai" }
```

失败返回 `{ "error": "<code>", "message": "<中文提示>" }`，常见 code：
`bad_mode`、`empty_quote`、`rate_limited`、`refused`、`upstream_error`、`not_configured`。

### `GET /health`

返回 `{ "ok": true, "model": "..." }`，用来确认部署成功。

## 部署

```bash
cd worker
npm install
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

部署完拿到 `https://cileme-api.<你的子域>.workers.dev`，
在网页端 [index.html](../index.html) 将 `API_BASE` 设为该 Worker 的 HTTPS 地址，并把页面中的云端提示改为实际供应商。生产环境请配置来源白名单和限流。

本地调试：

```bash
npx wrangler dev
```

## 建议配置

- **`ALLOWED_ORIGINS`**（`wrangler.toml` 的 `[vars]`）：填上前端的实际域名，
  逗号分隔。留空等于任何网站都能白嫖你的 key，上线前务必设置。
- **限流**：绑定一个 KV 即可开启每 IP 每分钟的请求上限。

  ```bash
  npx wrangler kv namespace create RATE_LIMIT
  ```

  把返回的 id 填进 `wrangler.toml` 的 `[[kv_namespaces]]` 并取消注释。
  不绑定也能跑，只是不限流。

## 成本与模型

用 `claude-opus-4-8`，开自适应思考并把 `effort` 设为 `low` —— 这是短文本创作，
低 effort 在质量和延迟/成本之间最平衡。四种风格各自限定了 `max_tokens`
（512～900），单次调用的输出规模可控。

前端在接口不可用时会自动回退到本地语料库，所以 Worker 挂了 App 也不会白屏。
