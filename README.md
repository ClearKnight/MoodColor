# MoodColor

MoodColor turns a mood, memory, or visual idea into a harmonious 3-8 color palette. It is designed as a focused creative tool: describe a feeling, generate a palette, then copy, save, export, or share it.

![MoodColor interface](./public/55shots_so.png)

## What works

- Natural-language palette generation in English and Chinese
- Optional Tongyi Qwen generation with strict response validation
- Deterministic local mode when no API key is configured
- Automatic local fallback when the AI provider is unavailable
- Individual color and full-palette copy feedback
- Browser-local saved palette collection with reopen and delete flows
- PNG, CSS, SCSS, HEX, RGB, and HSL exports
- Share-image generation
- Responsive desktop and mobile layouts
- Production Docker image with a health check

## Run locally

Requirements: Node.js 20 or 22.

```bash
git clone https://github.com/ClearKnight/MoodColor.git
cd MoodColor
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are required: the app starts in deterministic local mode, so the complete product flow can be evaluated immediately.

## Enable AI mode

Create `.env.local` from the example and provide a Tongyi DashScope key:

```bash
cp .env.example .env.local
```

```env
TONGYI_API_KEY=your_key_here
```

The key is read only by the server-side API route. It is never sent to the browser. If the provider times out or returns an invalid payload, MoodColor returns a local palette instead of breaking the user flow.

## Docker

```bash
docker compose up --build
```

To enable AI mode in Docker:

```bash
TONGYI_API_KEY=your_key_here docker compose up --build
```

The container runs the Next.js standalone production server as a non-root user on port `3000`.

## Architecture

```mermaid
flowchart LR
    UI["Next.js creative studio"] --> API["POST /api/palette"]
    API --> V["Input validation"]
    V --> K{"Tongyi key present?"}
    K -- Yes --> AI["Qwen provider"]
    AI --> R["Schema + HEX validation"]
    R -- Valid --> Result["Palette result"]
    R -- Invalid / timeout --> Local["Deterministic local engine"]
    K -- No --> Local
    Local --> Result
    Result --> Session["sessionStorage handoff"]
    Result --> Saved["localStorage collection"]
```

The application deliberately keeps the core workflow account-free. Generated results move between pages through `sessionStorage`, so the user's mood and explanation are not placed in the URL. Saved palettes stay in that browser through `localStorage`.

More detail: [architecture](./docs/architecture.md) and [UX decisions](./docs/ux-decisions.md).

## API contract

Request:

```json
{
  "mood": "A quiet Sunday morning by the sea",
  "colorCount": 5
}
```

Response:

```json
{
  "colors": ["#243B53", "#3F6C7A", "#6FA6A0", "#B8D8C8", "#EEF3E8"],
  "explanation": "A concise explanation of the palette progression.",
  "mode": "local"
}
```

`mode` is `ai` when the validated result comes from Tongyi, otherwise `local`.

## Quality checks

```bash
npm test -- --runInBand
npm run lint
npm run build
```

Tests cover deterministic generation, multilingual keyword handling, supported color counts, valid provider parsing, and malformed provider responses. They use a mocked provider and never consume a real API key.

## Security and privacy

- Inputs are limited to 500 characters and validated again on the server.
- Color counts and every provider-generated HEX value are strictly validated.
- Provider errors are not returned verbatim to the client.
- API keys remain server-side and all `.env*` files are ignored except `.env.example`.
- Generated text is not logged by the palette API.
- The public repository starts from a clean history and does not include private development history.

## Stack

Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Lucide icons, Jest, Tongyi DashScope, html2canvas, and Docker.

## License

[MIT](./LICENSE)
