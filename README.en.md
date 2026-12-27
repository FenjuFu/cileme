# Quit Yet?

It’s 5:01 p.m. Your boss types “Quick sync?” You type “Sure!” Then you delete it. Ask Spark to help you clarify what’s needed. If something more serious happens at work, look up official resources, organise what happened, and draft a request for help.

[Try it online](https://cileme.awesome-astron-workflow.dev/?lang=en) · [Download the Android beta APK](https://github.com/FenjuFu/cileme/releases/download/v0.3.2/cileme-0.3.2-arm64.apk) · [v0.3.2 release notes](https://github.com/FenjuFu/cileme/releases/tag/v0.3.2) · [中文](README.md)

| Check in | Play | Quit math | Replies |
| --- | --- | --- | --- |
| ![Daily check-in](docs/en-today.png) | ![A day at work](docs/en-story.png) | ![A USD receipt](docs/en-calc.png) | ![An English draft from Spark](docs/en-reply.png) |

*Mobile web screenshots with sample inputs.*

## What you can do

- **Check in.** Keep a streak, pick a mood and save a card.
- **Play a week at work.** Watch Stress, Chill and Savings change with each choice. Practise how to respond to four workplace incidents.
- **Do the quit math.** Compare take-home pay with hours worked, and see how long your savings might last. Leave monthly spending blank to use 60% of take-home pay.
- **Draft a reply.** Try Diplomatic, Deadpan, Unhinged or I quit. Review and copy the draft when you’re ready.
- **Find workplace help.** Look up official resources, copy an incident log template, or draft a request with Spark.

Mood cards, story endings and quit receipts can be saved as 1080 × 1440 PNGs. English uses USD and Chinese uses CNY. Switching languages keeps your check-in streak.

## Workplace rights

[Open the guide](https://cileme.awesome-astron-workflow.dev/?lang=en#rights) · [Download the open catalogue (JSON)](https://cileme.awesome-astron-workflow.dev/workplace-rights.json)

Browse 44 official resources on workplace bullying, sexual harassment, work injuries and occupational diseases, covering 11 countries, the EU and international organisations including the ILO and WHO. For other locations, look up the country in ILO NATLEX.

![Workplace rights and the Android download link on the web](docs/en-rights.png)

Both the web and Android versions include practice scenarios, a private incident log template and built-in help drafts. The log takes its cue from the [chronology skill](https://github.com/anthropics/claude-for-legal/blob/main/litigation-legal/skills/chronology/SKILL.md) by keeping a record of each event, its source and open questions. Enter what happened under My experience. Build a local draft right away or use web Spark for general questions. The web sends only the topic, language and output format. Your account is added on the page. An imported Spark model on Android drafts from your account on the phone, and official links open in the system browser. New drafts preserve your edits.

The MIT-licensed catalogue links to each publisher’s original material. To contribute, edit `rights-catalogue` and the region list in [index.html](index.html), including the jurisdiction, topics, publisher, bilingual titles, official URL and type.

## Android beta v0.3.2

1. Install the [ARM64 APK](https://github.com/FenjuFu/cileme/releases/download/v0.3.2/cileme-0.3.2-arm64.apk) on Android 10 or later. It uses the same signing certificate as v0.2.0 for in-place updates. All five sections and built-in drafts are available offline.
2. For on-device drafting, download [Spark-X2.6-4B-Q4_K_M.gguf](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF/resolve/fae6a00409d2eca299624e8690f8f15617c4552e/Spark-X2.6-4B-Q4_K_M.gguf) separately. The GGUF is about 3.54 GB. Allow 4 GB of extra space for the app’s copy.
3. Select **Import Spark GGUF** in **Replies** or **Rights**. The app checks the SHA-256 and runs the model with llama.cpp. An existing model stays available. **Remove model** deletes only the app’s copy.

The app requests no internet permission. Available memory affects model loading and performance. See the [Android build and verification notes](android/README.md).

## Where your data goes

| Where you run it | Drafts | Data handling |
| --- | --- | --- |
| [Web](https://cileme.awesome-astron-workflow.dev/?lang=en) | iFLYTEK MaaS · Spark-X2.6-4B, with built-in drafts available | Replies send text, tone and language. Rights drafts send topic ID, language and output format |
| Android ARM64 | Built-in drafts or an imported Spark GGUF | Inference runs on the phone. The model copy stays in app storage |
| A downloaded `index.html` | Built-in drafts | Runs offline in your browser |

In the web Replies view, check **Use offline drafts only** to keep reply drafting in the browser. Check-ins stay on the device. Pay, savings and game choices stay on the current page. Fill in incident records privately after copying the template.

## Development

Run `npm run build` for `public/index.html` and `public/workplace-rights.json`, and `node --test api.test.mjs` to test the API. Use `npx vercel dev` to run the full app. Set `ASTRON_MAAS_API_KEY` on the server. The optional `ASTRON_MAAS_BASE_URL` and `ASTRON_MAAS_MODEL` override the chat endpoint and model.

- Reply request example `{"lang":"en","mode":"eq","quote":"Quick sync?"}`
- Rights request example `{"lang":"en","mode":"rights","topic":"injury"}`
- Both use [POST /api/mouthpiece](api/mouthpiece.js). The function allows six requests per IP per minute on each instance.
- The [Cloudflare Worker](worker/README.md) supports the four original reply tones through Anthropic.

[MIT](LICENSE) · [llama.cpp](https://github.com/ggml-org/llama.cpp) · [Model license](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF)
