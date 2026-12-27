# Quit Yet?

**Still here. Barely.**

It’s 5:01 p.m. Your boss types, “Quick sync?” You type “Sure!” Then you delete it.

[Try it in English](https://cileme.awesome-astron-workflow.dev/?lang=en) · [Android beta](https://github.com/FenjuFu/cileme/releases/tag/v0.2.0) · [中文](README.md)

| Check in | Play | Quit math | Replies |
| --- | --- | --- | --- |
| ![Daily check-in](docs/en-today.png) | ![A day at work](docs/en-story.png) | ![A USD receipt](docs/en-calc.png) | ![An English draft from Spark](docs/en-reply.png) |

*Mobile web screenshots with sample inputs.*

## Before you hit Send

- **Check in.** Still employed? Keep the streak alive. Pick a mood and save a card for the group chat.
- **Play a week at work.** A Saturday team outing is “optional.” Do you go? Keep an eye on Stress, Chill and Savings as you make your way through seven days.
- **Do the quit math.** Enter monthly take-home pay, hours per day, savings and monthly spending. The calculator assumes 21.75 workdays a month and 16 waking hours a day. Leave spending blank to estimate it at 60% of take-home pay.
- **Draft a reply.** Try Diplomatic for the work chat, Deadpan for a friend, Unhinged for yourself or I quit for a resignation draft. Read it before sending. The app never sends messages on your behalf.

English uses USD, Chinese uses CNY. These are separate examples and calculations. Switching languages reloads the page without converting balances. Your check-in streak stays on the device.

## Where your words go

On the web, choosing a tone or tapping **Try again** sends your message, tone and language to the server for generation via iFLYTEK MaaS (Spark-X2.6-4B). Remove confidential details first. For offline drafts, check **Use offline drafts only** or open a downloaded copy of `index.html` directly. Pay and savings stay in the page.

## Workplace rights

[Open the workplace rights guide](https://cileme.awesome-astron-workflow.dev/?lang=en#rights) · [Download the public catalogue (JSON)](https://cileme.awesome-astron-workflow.dev/workplace-rights.json)

Browse official guidance and help for workplace bullying, sexual harassment, work injuries and occupational diseases. The first release covers 11 countries, alongside international and EU resources. For other countries, search ILO NATLEX by country and topic.

Practise a response, copy a private incident log template, or use an offline help request. The log draws on the [chronology skill](https://github.com/anthropics/claude-for-legal/blob/main/litigation-legal/skills/chronology/SKILL.md) to record each event, its source and open questions. Drafting with Spark-X2.6-4B sends only the topic ID and language. Add details in your own copy and verify procedures and deadlines with the local authority.

The catalogue is MIT-licensed and links to each publisher’s original material. To contribute, edit `rights-catalogue` and the region list in [index.html](index.html). Include the jurisdiction, topics, publisher, titles in both languages, official URL and resource type, then verify the link and scope before opening a PR.

## Run Spark on Android

Install the [ARM64 APK](https://github.com/FenjuFu/cileme/releases/download/v0.2.0/cileme-0.2.0-arm64.apk) on Android 10 or later. The app has no internet permission. Offline drafts work immediately.

For on-device generation, download [Spark-X2.6-4B-Q4_K_M.gguf](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF/resolve/fae6a00409d2eca299624e8690f8f15617c4552e/Spark-X2.6-4B-Q4_K_M.gguf) separately. Allow 4 GB of extra space for the app’s copy. Go to **Replies → Import Spark GGUF**. The app checks the file’s SHA-256 before loading it with llama.cpp. **Remove model** deletes only the app’s copy.

The APK is signed. English generation was tested with the same GGUF on a Windows CPU. Testing on physical Android hardware is pending.

## Development

Run `npm run build` for the static page or `npx vercel dev` for the full web app. Set `ASTRON_MAAS_API_KEY` on the server. The optional `ASTRON_MAAS_BASE_URL` and `ASTRON_MAAS_MODEL` override the chat endpoint and model. Send `{"lang":"en","mode":"eq","quote":"Quick sync?"}` to `POST /api/mouthpiece`. Omitting `lang` keeps Chinese as the API default. Run `node --test api.test.mjs` to check request handling.

For Android builds on Windows, set ANDROID_HOME and install JDK 17, SDK Platform 35, Build Tools 36.0.0, NDK 27.3.13750724 and CMake 3.22.1. Run `powershell -File android/build.ps1`. Keep the generated signing files in `.local` private and backed up.

[MIT](LICENSE) · [llama.cpp](https://github.com/ggml-org/llama.cpp) · [Model license](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF)
