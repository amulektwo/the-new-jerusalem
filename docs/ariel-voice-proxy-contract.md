# Ariel Voice Proxy — Server Contract & Swap-In Plan

Status: **Contract + browser client only.** This branch implements and tests the browser client against local STUB adapters and local mocked proxy responses. It deploys **no** server, holds **zero** keys, makes **zero** OpenRouter/Azure calls, and spends **$0**. Live proxy deployment, server keys, staging install, and live promotion are each separate Jason approval taps.

Order: `KIMI-ARIEL-UX-REDESIGN-20261226` (Twin A, branch-only proof).
Canon: 66-book Protestant Bible only (KJV verbatim or labeled paraphrase); zero non-canonical terms in pages, comments, filenames, or answers.

---

## 1. Why a separate proxy host

The New Jerusalem city is hosted statically (GitHub Pages). A static host cannot run server code or hold a secret without shipping it to every browser. Ariel therefore uses a tiny separate proxy host (for example a PHP 8 subdomain on existing hosting or a small serverless function) that holds all brain/TTS/STT credentials server-side.

- Browser holds **zero** keys and never sends an `Authorization` header or an API-key header.
- Browser fetches use `credentials: 'omit'` (no cross-site cookies).
- Browser never sends model name, voice name, or system prompt to the brain endpoint. Those are **server-fixed**.
- Default branch behavior with no proxy configured: **local STUB** answering deterministically from the existing 12-city knowledge pack (`src/ariel-knowledge.c80dc972.js`), zero network calls for chat.

### Fixed server identity and models

| Role | Fixed server setting |
|---|---|
| English TTS voice | `en-US-JennyNeural`, rate **−8%** |
| Spanish TTS voice | `es-US-PalomaNeural`, rate **−8%** (Spanish is first-class) |
| TTS audio format | `audio-24khz-48kbitrate-mono-mp3` |
| Brain primary model | `nvidia/nemotron-3.5-super-vl:free` (OpenRouter) |
| Brain fallback model | `openrouter/free` (Free Models Router) |
| System prompt | Server-fixed from Ariel SOUL + boundary sheet: 66-book Bible canon only, 1–3 spoken sentences by default then offer depth, child/scholar depths, never invent scripture (verbatim KJV or labeled paraphrase), unknown always answers exactly: `That is beyond what I hold.` |

---

## 2. Endpoints

Canonical base path: `/ariel` on the proxy origin. All JSON responses and dynamic audio responses use `Cache-Control: no-store`.

### `POST /ariel/chat`

Question + short context in, short spoken-ready answer out.

**Request** (`Content-Type: application/json`, body ≤ `12,288` bytes):

| Field | Type | Required | Rule |
|---|---|---|---|
| `messages` | array | yes | 1–8 items (`{ role: 'user' \| 'assistant', content: string }`); client sends last ≤6. Roles restricted to `user` and `assistant` — **no client-supplied `system` role accepted**. |
| `messages[].content` | string | yes | ≤1,200 chars each; final `user` message ≤1,000 chars. |
| `cityId` | string | yes | One of the 12 city slugs (`jasper-haven`, `sapphire-quay`, `chalcedony-port`, `emerald-terrace`, `sardonyx-citadel`, `sardius-sanctuary`, `chrysolite-crown`, `beryl-harbor`, `topaz-spire`, `chrysoprase-gardens`, `jacinth-promenade`, `amethyst-heights`) or `'city-wide'`. |
| `depth` | enum | yes | `'child'` or `'scholar'`. |
| `lang` | enum | yes | `'en'` or `'es'`. |

Client never sends `model`, `voice`, `prompt`, or `system`. Server drops/rejects unknown fields (400 on `model`/`voice`/`system` fields to fail closed against prompt/model injection).

Example request body (schema illustration only):

```json
{
  "messages": [{ "role": "user", "content": "Tell me about Chalcedony Port" }],
  "cityId": "chalcedony-port",
  "depth": "child",
  "lang": "en"
}
```

**Success response** (`200`, `application/json`):

| Field | Type | Meaning |
|---|---|---|
| `answer` | string | 1–3 short sentences by default; markdown-stripped plain text. |
| `cached` | boolean | Optional. True if served from server answer cache. |
| `capped` | boolean | Optional. True when global/per-IP brain budget reached and graceful resting line returned. |
| `source` | string | Optional diagnostic label (`brain`, `cache`, `resting-cap`). Never include secrets. |

Resting-cap behavior: when daily brain budget or per-IP daily brain cap is exhausted, return HTTP `200` with `capped: true` and a gentle line such as `"I am resting for a little while. Please ask me again later, or explore the twelve cities."` — never expose a raw 429 body to the visitor. Browser also falls back to its local knowledge-pack STUB on any non-OK/network/timeout failure.

### `POST /ariel/tts`

Text + language in, neural MP3 out. Voice is chosen **only** by server `lang` mapping below; client cannot specify a voice name.

**Request** (`Content-Type: application/json`, body ≤ `12,288` bytes):

| Field | Type | Required | Rule |
|---|---|---|---|
| `text` | string | yes | Non-empty, **max 600 characters**. Longer text stays caption-only ("read more") or is split client-side into ≤600-char sentence chunks. |
| `lang` | enum | yes | `'en'` → `en-US-JennyNeural`; `'es'` → `es-US-PalomaNeural`. Anything else → `400`. |

Server TTS rules:
- SSML: `<speak version="1.0" xml:lang="..."><prosody rate="-8%">…</prosody></speak>`.
- Strip markdown before speech (asterisks, backticks, heading markers, link URLs, citation brackets that read awkwardly — keep words); **XML-escape** `& < > " '` before inserting into SSML.
- Hard voice allowlist of exactly two voices (`en-US-JennyNeural`, `es-US-PalomaNeural`) and fixed `rate="-8%"` — never interpolate a client string into voice or rate.
- Output format `audio-24khz-48kbitrate-mono-mp3` from `https://{AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`.
- Server-side disk cache keyed by `sha256(text + '|' + voice + '|' + rate)` so greetings and repeated answers render once and serve as cached MP3 bytes. Cache stores only hash-named MP3s, never transcripts or user identifiers.

**Success response**: `200`, `Content-Type: audio/mpeg` binary MP3 bytes, optional diagnostic headers `X-Ariel-Voice` (one of the two allowlisted voice names) and `X-Ariel-Rate: -8%`, `Cache-Control: no-store`.

### `POST /ariel/stt`

MediaRecorder audio blob in, transcript out (no brain answer in this call).

**Request**: `Content-Type: multipart/form-data; boundary=...` (browser sets header automatically; total multipart body ≤ `4,194,304` bytes = 4 MiB):

| Part | Type | Required | Rule |
|---|---|---|---|
| `audio` | binary file | yes | Audio blob ≤4 MiB, utterance duration ≤30 s. Allowlist MIME types `audio/webm`, `audio/webm;codecs=opus`, `audio/mp4` (Safari/iPad). |
| `lang` | string | no | `'en'` (default) or `'es'`. |

Server calls Azure Speech-to-Text with the server key/region, returns transcript only, and **never writes audio to disk or logs it**. Audio buffer is held in memory only and freed immediately after transcription. Client stops every `MediaStreamTrack` immediately when utterance ends (verified by client counters).

**Success response** (`200`, `application/json`, `Cache-Control: no-store`):

```json
{ "transcript": "Tell me about Emerald Terrace", "language": "en-US", "durationMs": 2400 }
```

### `GET /ariel/status`

Capability probe for silent mode selection on summon. Boolean flags only — no key material, no account identifiers, no balance numbers.

**Response** (`200`, `application/json`, `Cache-Control: no-store`):

```json
{ "brain": true, "tts": true, "stt": true }
```

`brain` = OpenRouter server key configured (and brain budget not disabled); `tts` = Azure Speech server key/region configured; `stt` optional boolean for STT readiness. Client treats unreachable/failed status or failed upstream calls by quietly falling back to local knowledge-pack answers and caption-led floor — visitor never sees an error code from status.

---

## 3. Origin allowlist, methods, caps, rate limits, timeouts

### Origin & CORS
- Allowlist exact origins only:
  - `https://newjerusalem.thesphereoflight.org`
  - `https://staging-nj2.thesphereoflight.org` (include only if Jason wants staging voice testing)
  - Local development origins `http://127.0.0.1:<port>` / `http://localhost:<port>` only behind an explicit server dev flag (`ARIEL_DEV_ORIGINS=1`).
- Never emit `Access-Control-Allow-Origin: *`.
- Validate `Origin` header on every request: foreign/missing origin on cross-origin POST → `403` `{ "error": "forbidden_origin" }`. Same-origin reverse-proxy requests (where `Origin` matches request host) are permitted by matching host.
- Emit `Vary: Origin`, `Access-Control-Allow-Origin: <echoed allowlisted origin>` only for allowlisted origins.
- Preflight `OPTIONS`: `Access-Control-Allow-Methods: GET, POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type`, `Access-Control-Max-Age: 600`. Browser sends only `Content-Type` on JSON requests (no preflight-triggering auth headers).
- Method enforcement: POST-only on `/ariel/chat`, `/ariel/tts`, `/ariel/stt` (`405` + `Allow: POST` otherwise); GET-only on `/ariel/status`. JSON `Content-Type` required on `/chat` and `/tts`.

### Payload caps (enforced before parsing / full buffering)
- Stream-read JSON request bodies with a running byte counter; abort at `12,288` bytes → `413`.
- `/chat`: `messages.length` ≤ 8; each `content` ≤ 1,200 chars; `cityId`, `depth`, `lang` validated against exact enums.
- `/tts`: `text.length` ≤ 600 chars after whitespace normalization (hard reject or trim server-side; never synthesize longer unbounded strings).
- `/stt`: multipart body ≤ `4,194,304` bytes (`413` above cap); file part MIME allowlisted; decoded duration ≤ 30 s.

### Rate limits & budget (academy `flock` pattern, non-blocking)
- Per-IP rate limit: **25 requests per 5 minutes** across `/chat` + `/tts` + `/stt` (file-backed counters in a private server directory outside web root, `flock` with `LOCK_EX | LOCK_NB` so requests never block on lock contention; lock-timeout → serve cached/local-cap response or `429` with `Retry-After`).
- Non-blocking budget lock per day bucket (`LOCK_EX | LOCK_NB`) before incrementing global daily brain counter so concurrent requests cannot overspend the OpenRouter daily cap. OpenRouter free caps: **20 req/min**, **50 req/day** free (or **1,000/day** only after Jason's separate one-time $10 credit decision — still $0/token). Failed upstream attempts count toward OpenRouter caps.
- Per-IP daily brain cap: proposed **~10 brain questions / IP / day** (Jason to rule; env-configurable). Local 12-city knowledge pack answers client-side first, so known city/Chalcedony questions consume **0** brain calls. Server also caches common identical Q&A (keyed by normalized `question|cityId|depth|lang`).
- Rate-limit excess response: `429` with JSON `{ "error": "rate_limited", "retryAfterSec": 60 }` and `Retry-After: 60` (no CORS leak to non-allowlisted origins). Client catches non-OK and answers from local knowledge pack without showing a raw 429.
- Bucket hygiene: rate-limit entries expire after 24 h and old files are unlinked; store salted hash of IP with daily rotating salt rather than raw IP strings.

### Timeouts, retries, upstream errors (copy academy-proven hardening numbers)
- Connect timeout: **5 s** (`CURLOPT_CONNECTTIMEOUT => 5`, IPv4 resolve `CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4`).
- Brain total timeout: **12 s** (`CURLOPT_TIMEOUT => 12`, hard ceiling 15 s).
- TTS total timeout: **15 s** (`CURLOPT_TIMEOUT => 15`).
- STT total timeout: **15 s**.
- Browser side mirrors: `/chat` 12 s abort timeout, `/tts` 15 s, `/stt` 15 s, `/status` 3.5 s, linked to `AbortController` so barge-in/dismiss cancels immediately.
- Retry policy: **one retry max, and only on the fallback model** `openrouter/free` when primary `nvidia/nemotron-3.5-super-vl:free` returns transient error or rate limit. Never retry-loop.
- Upstream error handling: surface numeric `upstreamStatus` (e.g. `503`, `429`) in JSON error body for operator diagnostics — never surface raw upstream stack traces, headers containing credentials, or request bodies containing audio/transcripts in logs. Error responses never echo user text.
- Browser TTS timeout / cap handling: client aborts on barge-in/new question/dismiss and discards stale responses via monotonic `generationId`.

---

## 4. Privacy & consent (no retention by default)

- **Zero browser keys**: no API keys in JS, HTML, CSS, localStorage, URLs, or headers. Endpoint base URL is not a secret (`?arielProxy=`, `window.__ARIEL_PROXY_BASE_URL__`, or `localStorage['ariel_proxy_base_url']` holds only the public HTTPS origin URL).
- **Mic only on explicit tap**: browser permission requested only after user taps Mic (or barge-in orb tap) and confirms the one-line consent sheet (first mic tap per session). Never on page load, never on summon, never autoplay mic/audio, **no wake word, no continuous listening**.
- Consent sheet states plainly what leaves device and to whom: Web Speech sends audio to browser vendor (Apple on Safari, Google on Chrome); MediaRecorder fallback sends audio to Ariel's server / Azure Speech; transcript goes to OpenRouter for the answer; typed questions skip audio entirely. Child mic use is a parent's choice.
- **Bounded listening**: max utterance 30 s; ~1.65 s silence auto-end where Web Speech events exist; visible Listening orb + label + interim caption where supported. Mic tracks stopped the instant utterance ends (also on cancel, barge-in, Escape, dismiss).
- **No retention**: server stores no audio and logs **no transcripts**, prompt/answer text, or audio. Server logs counts, latencies, error codes/upstream status codes only. TTS disk cache stores only hash-keyed MP3s of spoken phrases (not user audio or metadata). Client conversation history lives in page memory only (last 8 messages; last ≤6 sent to `/chat`) and is cleared on dismiss/reload.
- **Captions always on**: captions accompany every speaking/listening state and remain visible when panel is minimized (also covers iPhone silent-switch muting).
- **Single-flight & interruption**: one brain question in flight; new question while thinking **replaces** (aborts prior fetch, increments `generationId`) rather than queues. Tap while speaking = barge-in: pause audio immediately, abort fetches, discard stale responses, start listening. Stop and Mute halt speech immediately. Escape hierarchy closes consent → Chapters → active listening/thinking → story / speaking → open menu / Ariel panel → topmost palace card cleanly.

---

## 5. Server environment variable NAMES only (values never in browser/repo/chat/files)

Set these only in the proxy host's server-side environment or secrets manager, entered by Jason or a human operator with access to server settings — never pasted into chat, git, tickets, or logs.

| Variable NAME | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | Server-only OpenRouter key for `/ariel/chat` upstream `Authorization: Bearer` header. |
| `AZURE_SPEECH_KEY` | Server-only Azure Speech key for neural TTS and STT (reuses academy Speech account pattern — verify quota before production). |
| `AZURE_SPEECH_REGION` | Azure Speech region identifier (builds `https://{region}.tts.speech.microsoft.com/...` and STT endpoint). |
| `ARIEL_PROXY_ALLOWED_ORIGINS` | Optional comma-separated override of exact allowed origins (defaults to section 3 allowlist). |
| `ARIEL_DAILY_BRAIN_BUDGET` | Optional global daily brain budget (default `50` for free tier; `1000` only after Jason's $10 credit tap). |
| `ARIEL_PER_IP_DAILY_BRAIN_CAP` | Optional per-IP daily brain question cap (proposed default `10`). |
| `ARIEL_DEV_ORIGINS` | Optional dev flag (`1` enables `127.0.0.1`/`localhost` origins for local testing; unset/`0` in production). |

Reference upstream endpoints (server-to-server only, HTTPS):
- OpenRouter chat completions: `https://openrouter.ai/api/v1/chat/completions` with `model` server-fixed (`nvidia/nemotron-3.5-super-vl:free` then `openrouter/free` on single retry), server-fixed system prompt, server-fixed `messages`.
- Azure neural TTS: `https://{AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1` (SSML, `audio-24khz-48kbitrate-mono-mp3`).

---

## 6. Local client STUB behavior in this proof (default, zero keys, zero spend)

With no `arielProxy` configured:
- Brain: local `ARIEL_BRAIN_STUB` over `src/ariel-knowledge.c80dc972.js` — answers the 3 Chalcedony questions and all 12 city lookups (by name, tribe, jewel, shore, or foundation order) at Child/Scholar depth; unknown always answers exactly `"That is beyond what I hold."` Brain network calls made = **0**.
- Voice: pre-rendered Microsoft `en-US-JennyNeural` **−8%** MP3 clips already in repo are played through Web Audio `AnalyserNode` when text matches exactly:
  - `assets/audio/ariel-jenny-greeting.mp3` (city-wide greeting)
  - `assets/audio/ariel-chalcedony-jenny.mp3` (Chalcedony Port greeting)
  All other lines use a clearly labeled **STUB fallback voice (caption-led visual cadence)** (`playbackMode: 'stub-cadence-caption'`) driving orb ripple/glow amplitude + full captions; no claim is made of live Jenny synthesis on arbitrary text. Audio amplitude drives orb glow/ripple via `AnalyserNode` on real MP3 playback and synthetic syllable cadence otherwise.
- STT: Web Speech (`window.SpeechRecognition || window.webkitSpeechRecognition`) where present; `MediaRecorder` → `POST /ariel/stt` fallback when SpeechRecognition is absent or errors; if STT proxy is unreachable on static hosting, returns a friendly caption-only fallback to text input (state `error` with text path ready) or `mic-unavailable` when mic permission/device is denied. Typed text input is always present and works in every state.

---

## 7. Swap-in steps (each deployment/spend step = separate Jason tap)

1. **Provision proxy host (separate Jason tap)** — deploy a small PHP 8 or Node 20 serverless service at a dedicated HTTPS subdomain (illustrative placeholder only: `<https://ariel-proxy.example-host>`; none is deployed by this branch). Keep it off GitHub Pages.
2. **Enter server env vars (Jason/human server-side only)** — set the variable NAMES from section 5 in the host's secret store. Verify OpenRouter free quota and decide whether to make the optional one-time **$10** OpenRouter credit purchase (`50/day` → `1,000/day`; separate spend tap) and confirm Azure Speech F0/quota on the academy Speech resource. Never paste key values into chat or git.
3. **Verify contract endpoints read-only/curl** — confirm `GET /ariel/status` returns `{ "brain": true, "tts": true }` (booleans only); confirm disallowed `Origin` gets `403` and no CORS header; confirm payload cap `413` and rate-limit `429` shapes; confirm `/ariel/tts` returns `audio/mpeg` with Jenny `-8%` and Paloma `-8%` only.
4. **Point client at proxy (no rebuild required)** — set `localStorage.setItem('ariel_proxy_base_url', '<https://proxy-origin>')` (or load `?arielProxy=<https://proxy-origin>` or set `window.__ARIEL_PROXY_BASE_URL__` pre-boot). Client normalizes bases given either as origin root or ending in `/ariel`. On summon client checks `/ariel/status` silently and routes `/chat` and `/tts` (and MediaRecorder `/stt`) to proxy; on timeout/cap/offline it falls back to local knowledge pack and caption-led floor.
5. **CSP `connect-src` allowance (separate Jason-approved index.html change)** — current `index.html` CSP `connect-src` allows `'self' blob: data: https://newjerusalem.thesphereoflight.org https://cdn.jsdelivr.net`. If proxy is same-origin (reverse proxy under city domain), **no CSP change needed**. If proxy is on another origin, add **only that exact `https://<proxy-origin>` origin** to `connect-src` before pointing client at it.
   CSP note on `/ariel/tts` playback: client decodes MP3 bytes with Web Audio `decodeAudioData` into `AudioBufferSourceNode` routed through `AnalyserNode`, avoiding `blob:` `<audio>` media URLs so `media-src` does not need `blob:`.

6. **Real-device mic & ear verification (human/Jason tap)** — test on real iPhone/iPad Safari and installed PWA (headless Chrome cannot grant a real physical mic or verify speaker output by ear): test Web Speech `webkit` prefix path, final-only iOS utterances, `MediaRecorder` `audio/mp4` fallback on Safari, permission-denied text path, barge-in while audio playing, silent-switch captions, Night-mode contrast, and measure targets (first caption ≤1.5 s after utterance end, first audio ≤2.5 s). Only after Jason's eye/ear pass: separate **staging install tap**, then separate **live promotion tap** — never bundled with branch build.
