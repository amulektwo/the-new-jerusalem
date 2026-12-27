# Ariel Microphone Policy & Embedded Frame Contract

## 1. Document Permissions-Policy Header (Branch Payload)
Staging previously returned `Permissions-Policy: geolocation=(), microphone=(), camera=()`, which hard-blocked `SpeechRecognition` and `navigator.mediaDevices.getUserMedia({ audio: true })` at the browser layer.

This branch configures the document response header in both `.htaccess` (Apache / LiteSpeed / Hostinger) and `_headers` (static edge parity):

```http
Permissions-Policy: geolocation=(), microphone=(self), camera=()
```

`.htaccess` also declares `DirectoryIndex index.html` so root directory requests (`GET /`) resolve cleanly to `index.html`.

## 2. Embedded Frame Requirement
If The New Jerusalem or Ariel is ever embedded inside an `<iframe>` on a parent site, the host `<iframe>` element **must** delegate microphone permission explicitly:

```html
<iframe
  src="https://newjerusalem.thesphereoflight.org/"
  allow="microphone"
  title="The New Jerusalem — Interactive 3D Scripture Sanctuary"
></iframe>
```

Without `allow="microphone"` on the enclosing `<iframe>`, browsers will deny microphone access even when the inner document serves `Permissions-Policy: microphone=(self)`.

## 3. Client Honesty Guarantee
- Ariel never requests microphone access on page load, city entry, pearl tap, drag, chapter navigation, or Hide/Show.
- Microphone consent appears **only** after the visitor explicitly chooses **Ask**.
- Ariel never displays `Listening` unless a real `SpeechRecognition` session or `getUserMedia` audio stream actually starts; any refusal or device error returns immediately to `Open` with a kind note and inline typing fallback.
