# CLAUDE.md

Ian Bharrat's portfolio site: a chatbot that answers questions about Ian, next to a profile sidebar.
Next.js 14 (App Router), TypeScript, Tailwind 3, OpenAI API.
Live at https://ian-portfolio-chatbot.vercel.app

## Commands

```bash
npm run dev        # http://localhost:3000
npm run lint
npx tsc --noEmit
npm run build      # run before every push
```

There is no test suite. Check visual changes in a browser, at desktop and phone widths.

Chat needs `OPENAI_API_KEY` in `.env.local` (see `.env.example`). Without it, `/api/chat` returns an
error, so stub `fetch` to work on the chat UI, and check real answers on the live site after a deploy.

## Deploying

**Pushing to `main` deploys to production** through Vercel. Commit or push only when Ian asks.

The GitHub repo is public, so never commit secrets or private details.

## Where things are

- `src/lib/ianData.ts`: every fact about Ian, plus the chatbot's `SYSTEM_PROMPT`
- `src/lib/typewriter.ts`: typing animation for the welcome message and replies
- `src/app/page.tsx`: chat state, streaming, input box, `INTRO_TEXT`
- `src/app/api/chat/route.ts`: streams the OpenAI reply as plain text
- `src/app/globals.css`: the theme
- `src/components/`: `Header`, `ProfileSidebar`, `ChatMessage` (markdown and typing cursor)

## Profile content

- Ian's resume is the source of truth. Don't add jobs, projects or skills that aren't on it. The one
  exception is `availability` (full-time from January 2027), which Ian gave separately.
- Edit facts only in `IAN_PROFILE`. The sidebar and `SYSTEM_PROMPT` are both built from it; don't
  retype facts in either one.
- A few strings sit outside it and need checking when the resume changes: the "Ask" button questions
  and GPA badge in `ProfileSidebar.tsx`, and the metadata in `layout.tsx`.
- **Never add Ian's phone number**, even though it is on the resume. Ian had it removed, and the prompt
  tells the bot to offer email instead.
- Software Engineer is the primary target role and comes first.
- Certification links use Credly's `/public_url` form.

## Chatbot answers

Ian wants them short: 1 to 3 sentences or up to 4 one-line bullets, under about 60 words, with no
headings or filler. The rules are at the end of `SYSTEM_PROMPT`. After changing them, ask the live bot
a few questions.

## Typing animation

It should feel like a person typing, not bursts of text: about 40 characters a second, slightly
uneven, with pauses after punctuation and line breaks. Timing constants are at the top of
`typewriter.ts` (a higher `MS_PER_CHAR` is slower).

- Raw markdown must never flash on screen. `closeMarkdown` closes half-typed bold and code, and links
  appear whole.
- Stop freezes the answer where it is; it doesn't reveal the rest.

## Theme: printed ink

Taken from the logo of Ian's LivePlot project. The whole page should look like a real printed
material, not a flat background with gradient outlines.

- Matte, lit at the top left and darkening toward the bottom right, with a fine grain, a shaded lower
  edge and a tight dark shadow. **No glow.**
- Surfaces are mixed from `--accent` with `color-mix`. Each class sets its own `--ink`, and a shared
  rule blends in the grain. Reuse these classes instead of writing new gradients:
  - `paper-canvas`: the page
  - `paper-bar`: header, sidebar, input bar
  - `paper-card`, `paper-bubble-assistant`: dark cut-outs
  - `paper-bubble-user`: bright ink
  - `paper-button`: secondary buttons
  - `ink-dot`: logo and avatar
  - `ink-fill`: primary or active buttons
- Use the radial gradient only on the page and on round shapes. On wide shapes it looks like a glow, so
  use the 155deg diagonal there.
- Keep the grain subtle and under the text. Too strong, it looks like felt; laid over the page, it
  washes everything out.
- Body font is Playfair Display. Keep muted text light enough to read on the ink.
- Text colors, tags, code boxes and the scrollbar are still hardcoded wine shades, so changing
  `--accent` alone doesn't recolor everything.
