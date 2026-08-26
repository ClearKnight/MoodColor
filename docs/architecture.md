# Architecture

## Generation path

`POST /api/palette` accepts a mood string and a color count. The route rejects malformed JSON, moods outside 2-500 characters, non-integer counts, and counts outside 3-8.

When `TONGYI_API_KEY` exists, `TongYiService` asks Qwen for strict JSON. The provider response is accepted only when it contains exactly the requested number of six-digit HEX colors and a non-empty explanation. The call has a 20-second timeout and one retry.

When no key exists, or the provider path fails, `LocalPaletteService` creates a deterministic result. The same input and count always produce the same palette. Keyword profiles select a base hue and a stable hash introduces controlled variation.

## Client state

- `sessionStorage`: current generation and editable draft; avoids sensitive or very long result URLs.
- `localStorage`: optional saved-palette collection; no account or backend is needed.
- component state: copy, save, modal, loading, and error feedback.

Legacy result URLs remain readable for backward compatibility, but new generations never put mood text into the URL.

## Failure behavior

| Failure | User-visible behavior |
| --- | --- |
| Missing API key | Local mode returns a usable palette |
| Provider timeout/error | Request falls back to local mode |
| Invalid provider JSON/HEX | Response is rejected and falls back locally |
| Invalid user input | API returns a stable `400` message |
| Missing result session | Result page presents a recovery action |
| Duplicate save | Existing palette is kept and the user is notified |

## Deployment

The multi-stage Docker build compiles a Next.js standalone server with Node 20. The runtime image uses a non-root user and exposes a health check at the application root.
