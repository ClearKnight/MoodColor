# MoodColor

> Turn a feeling into a color direction.

MoodColor is a mood-driven color studio for designers, creators, and anyone who needs a visual starting point. Describe a memory, atmosphere, brand idea, or emotion in your own words, and MoodColor translates it into a cohesive palette you can actually use.

![MoodColor turns a mood description into a color palette](./public/55shots_so.png)

## Why MoodColor?

Choosing colors is often the moment where an idea becomes difficult to explain. A client says “quiet but optimistic.” A product needs to feel “warm, trustworthy, and modern.” A personal project has a feeling, but no visual language yet.

MoodColor gives those abstract inputs a concrete, editable direction in seconds. It is not a random color picker: the input, the color progression, and the written interpretation stay connected as one creative prompt.

## The experience

1. **Describe the feeling**
   Write naturally: a mood, a place, a memory, a brand personality, or a visual brief.

2. **Shape the palette**
   Choose between 3 and 8 colors, select where the palette will be used, and set a calm, bold, warm, or minimal direction.

3. **Explore the result**
   Read the interpretation, see suggested color roles, and try balanced, deeper, or brighter local variations instantly.

4. **Take it into your work**
   Save the palette locally, export PNG/CSS/SCSS/HEX/RGB/HSL, or create a share image for your team or portfolio.

## Made for real creative work

- **UI/UX design**: establish a visual direction before opening a design file.
- **Brand exploration**: turn positioning words into a first color system.
- **Marketing and content**: create a consistent mood for a campaign or social series.
- **Illustration and art direction**: move from atmosphere to a usable set of tones.
- **Everyday inspiration**: capture the color of a place, a season, or a moment.

## Highlights

- Natural-language input in English and Chinese
- Creative context for UI, brand, and social design
- Calm, bold, warm, and minimal style directions
- Instant local variations without another AI request
- Suggested palette roles for practical application
- A calm, glass-like interface that keeps the creative prompt in focus
- Deterministic local studio mode with no account or API key required
- Optional AI mode powered by Tongyi Qwen
- Automatic local fallback when an AI provider is unavailable
- One-click copy for individual colors and full palettes
- Browser-local collection with reopen, duplicate protection, and delete
- PNG image and developer-ready CSS, SCSS, HEX, RGB, and HSL exports
- Shareable palette image generation
- Responsive behavior designed for both desktop and mobile

## Try it in two minutes

Requirements: Node.js 20 or 22.

```bash
git clone https://github.com/ClearKnight/MoodColor.git
cd MoodColor
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter a description, and select **Transform to Colors**. The local studio works immediately, so you can experience the complete product without configuring a service.

## Optional AI mode

For semantic generation through Tongyi Qwen, create a local environment file:

```bash
cp .env.example .env.local
```

```env
TONGYI_API_KEY=your_key_here
```

The key is read only by the server-side route. It never reaches the browser. If the provider times out or returns malformed data, MoodColor automatically returns a local palette so the creative flow does not stop.

## Run it with Docker

```bash
docker compose up --build
```

The production image runs the Next.js standalone server as a non-root user on port `3000` and includes a health check. AI mode can be enabled with:

```bash
TONGYI_API_KEY=your_key_here docker compose up --build
```

## Product principles

- **Prompt first**: the user's words remain visible and editable throughout the flow.
- **Useful by default**: no login, database, or API key is required for the core experience.
- **Graceful degradation**: a provider failure should never turn a creative session into an error page.
- **Ready to leave the app**: every result has a practical next step, whether that is copying, saving, exporting, or sharing.
- **Quiet by design**: the original MoodColor visual language uses soft gradients, ambient color fields, glass surfaces, and a continuous palette strip to keep attention on color.

## Under the hood

```mermaid
flowchart LR
    Prompt["Mood + use case + style"] --> Studio["MoodColor studio"]
    Studio --> API["Palette API"]
    API --> Choice{"AI key configured?"}
    Choice -- Yes --> Provider["Tongyi Qwen"]
    Provider --> Validate["Validate JSON + HEX"]
    Validate -- Invalid / timeout --> Local["Local palette engine"]
    Choice -- No --> Local
    Validate -- Valid --> Result["Palette result"]
    Local --> Result
    Result --> Direction["Roles + local variations"]
    Direction --> Actions["Copy / Save / Export / Share"]
```

The core workflow is account-free. The current result moves between screens through `sessionStorage`, while saved palettes stay in the user's browser through `localStorage`. New generations do not put the mood text or explanation in the URL.

Technical notes: [architecture](./docs/architecture.md) and [UX decisions](./docs/ux-decisions.md).

## Quality and privacy

```bash
npm test -- --runInBand
npm run lint
npm run build
```

The test suite uses a mocked provider and covers deterministic generation, multilingual keywords, supported color counts, valid AI responses, and malformed AI responses.

- Inputs are limited to 500 characters and validated on the server.
- Provider colors must be strict six-digit HEX values before they reach the UI.
- Provider errors are replaced with a stable user-facing fallback.
- API keys stay server-side; local `.env` files are ignored by Git.
- The public repository was created from a clean history and contains no private development commits.

## Tech

Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Lucide, Jest, Tongyi DashScope, html2canvas, and Docker.

## License

[MIT](./LICENSE)
