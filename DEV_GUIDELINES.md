# Development Guidelines — AI-Powered Web Apps

> **Purpose:** A reference document for starting and running AI-powered web app projects. Written to be shared with Claude Code or other AI assistants at the start of a new project session so standards are followed from the first line of code.
>
> **Scope:** Any project that (a) calls an LLM (primarily Claude/Anthropic), (b) is built on Next.js with the App Router, and (c) may be embedded in an Articulate Storyline 360 eLearning course. Sections that apply only to the eLearning embedding case are clearly marked.

---

## 1. Stack Defaults

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router, latest stable) | TypeScript mandatory |
| Styling | Tailwind CSS | No CSS-in-JS libraries |
| AI Provider | Anthropic (`@anthropic-ai/sdk`) | Model: `claude-sonnet-4-6` |
| Deployment | Vercel (preferred) or Railway | See §7 |
| Package manager | npm | Lock file committed |

Do not introduce additional dependencies without a clear reason. Prefer what Next.js ships natively (server components, route handlers, streaming).

---

## 2. Project Structure

```
project-root/
├── .env.local              ← NEVER committed (see §3)
├── .env.example            ← ALWAYS committed (placeholders only)
├── .gitignore              ← must include `.env*`
├── next.config.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
│
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── [feature]/
│   │   └── page.tsx
│   └── api/
│       └── [endpoint]/
│           └── route.ts    ← server-side only; API key lives here
│
├── components/             ← pure React, no server-side imports
├── hooks/                  ← custom React hooks (useChat.ts, etc.)
├── lib/                    ← server-side utilities (never imported in components directly)
│   ├── anthropic.ts        ← singleton Anthropic client
│   ├── prompt-builder.ts   ← assembles system prompts
│   └── types.ts            ← shared TypeScript interfaces
└── data/                   ← static JSON content (scenarios, configs)
    └── [domain]/
        └── index.json      ← registry mapping id → filename
```

**Server vs Client boundary rule:** Anything in `lib/` or `app/api/` is server-only. Components in `components/` are client-only. Never import `lib/anthropic.ts` or any file that touches `process.env.ANTHROPIC_API_KEY` from a component or hook.

---

## 3. Security Rules (Non-Negotiable)

### API Key Safety

- `.gitignore` **must** contain `.env*` on its own line — this blocks every variant (`.env`, `.env.local`, `.env.production`, `.env.development`, etc.)
- Run `git ls-files --cached | grep '\.env'` before the first push to confirm zero env files are tracked
- Verify no env files appear in full history: `git log --all --full-history -- '*.env*'`
- `.env.example` is the only env file ever committed; it contains placeholder values only (e.g., `ANTHROPIC_API_KEY=sk-ant-api03-...`)

### Server-Side-Only Data

Any data that must not be visible to learners/users (rubric answers, expected reasoning, scoring weights, sensitive business logic) lives only in:
- `lib/` files loaded by API route handlers
- `data/` JSON files read server-side in `app/api/` routes

Never send rubric content or scoring details in an API response. The browser should receive only the AI-generated natural language text.

### Verify in Browser DevTools

Before shipping any feature, open the Network tab and confirm:
- No request to Anthropic's API originates from the browser (all go through `/api/`)
- No API response body contains rubric scores, expected answers, or API keys

---

## 4. AI Integration Pattern (Claude/Anthropic)

### Singleton Client (`lib/anthropic.ts`)

```typescript
import Anthropic from '@anthropic-ai/sdk';

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}
```

The singleton pattern avoids creating a new client on every request in serverless environments.

### System Prompt Assembly (`lib/prompt-builder.ts`)

Always assemble the system prompt in four parts:

1. **Role/stance** — who the AI is, its pedagogical or professional purpose, tone rules
2. **Context** — the specific scenario, task, or domain data the AI needs for this session
3. **Rubric or criteria** — what a good response looks like (never sent to the browser)
4. **Output format** — how the AI should structure its reply (markdown, JSON, plain text)

Keep each section clearly delimited in the prompt string so future edits are surgical.

### Model Selection

| Use case | Model |
|---|---|
| Default (reasoning, feedback, tutoring) | `claude-sonnet-4-6` |
| Fast, low-cost, simple extraction | `claude-haiku-4-5-20251001` |
| Complex multi-step reasoning | `claude-opus-4-8` |

Always specify the model explicitly in the API call — never rely on a default.

### Message History

Send the full conversation history (`messages[]`) with every API call. Do not implement server-side session storage unless the conversation has grown beyond ~50 turns. The stateless pattern is simpler and adequate for most use cases.

---

## 5. Streaming (SSE) Pattern

All Claude responses should stream — never wait for a complete response before rendering.

### Route Handler (`app/api/chat/route.ts`)

```typescript
export async function POST(req: Request) {
  const { messages, contextId } = await req.json();

  const systemPrompt = buildSystemPrompt(contextId); // server-side only
  const client = getAnthropicClient();

  const stream = await client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`));
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

### Client Hook (`hooks/useChat.ts`)

- Open an `EventSource` or use `fetch` with a `ReadableStream` reader
- Accumulate text tokens into a `streamingText` state variable as they arrive
- On `[DONE]`, move `streamingText` into the `messages[]` array and clear the buffer
- Expose: `messages`, `sendMessage(text)`, `isStreaming`, `error`

---

## 6. TypeScript Conventions

- All interfaces go in `lib/types.ts` (single source of truth for shared types)
- No `any` types — use `unknown` and narrow explicitly
- Server-only code should import from `lib/` only within `app/api/` route handlers
- Run `npx tsc --noEmit` and resolve all errors before every commit

---

## 7. Environment & Deployment

### Environment Variables

| Variable | Location | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | Vercel env vars / Railway env | Never in code or git |
| `NEXT_PUBLIC_APP_TITLE` | `.env.example` + hosting platform | Safe to commit (no secret) |

Only variables prefixed `NEXT_PUBLIC_` are exposed to the browser. Everything else is server-side only.

### Pre-Deploy Checklist

- [ ] `npx tsc --noEmit` passes with zero errors
- [ ] `npm run build` completes successfully
- [ ] `git ls-files --cached | grep '\.env'` returns empty
- [ ] Browser DevTools Network tab: no direct Anthropic API calls from browser
- [ ] Browser DevTools Network tab: no rubric/sensitive data in API responses

### Vercel Deployment Steps

1. Push branch to GitHub
2. Connect repo in Vercel dashboard → set root directory to the project subfolder if monorepo
3. Add `ANTHROPIC_API_KEY` in Vercel → Settings → Environment Variables
4. Deploy; verify the production URL loads and streaming works

### Railway (Alternative)

Same steps, but manually set:
- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Root directory:** project subfolder (if monorepo)

Railway requires these explicit commands; Vercel auto-detects them for Next.js.

---

## 8. eLearning / Storyline Embedding *(section applies to LMS-embedded projects only)*

### iframe Headers (`next.config.ts`)

```typescript
async headers() {
  return [{
    source: '/(.*)',
    headers: [
      { key: 'X-Frame-Options', value: 'ALLOWALL' },
      {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'self' https://*.your-lms.com https://review.articulate.com",
      },
    ],
  }];
}
```

Replace `*.your-lms.com` with the actual LMS domain before production. The wildcard `*` is acceptable during development only.

### Storyline Web Object Setup

1. Insert → Web Object on a dedicated slide (not a layer — layers cause iframe reloads)
2. URL: your deployed HTTPS URL
3. Check "Load automatically" and "Display in slide"
4. Size the placeholder to fill the full slide stage

### postMessage Bridge (`hooks/useStorylineBridge.ts`)

```typescript
useEffect(() => {
  const handler = (e: MessageEvent) => {
    if (e.data?.event === 'init') {
      setLearnerContext(e.data.payload);
    }
  };
  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}, []);

export function notifyStorylineComplete() {
  window.parent.postMessage({ event: 'activity-complete' }, '*');
}
```

- Storyline trigger to send context: **Execute JavaScript** → `player.SendMessage(...)` or direct `postMessage`
- Storyline trigger to advance slide: listen for `activity-complete` event → Jump to next slide

### Storyline-Specific Checks

- [ ] App loads inside Storyline Preview (not just browser)
- [ ] App loads inside Articulate Review (HTTPS required)
- [ ] "Return to Course" button fires `notifyStorylineComplete()` and Storyline advances
- [ ] iframe does not reload when Storyline layers are toggled

---

## 9. Content Authoring (JSON Schema Pattern)

For apps driven by structured content (scenarios, quizzes, exercises), define a canonical TypeScript interface first — this is the contract everything else builds on.

**General principles:**

- One `index.json` file maps IDs to filenames; load it to build navigation/menus
- Each content file is self-contained (it carries its own metadata, data, and rubric)
- Keep fields that must stay server-side (rubric answers, scoring weights) inside the JSON but load the file only in `lib/scenario-loader.ts` or equivalent — never in a component
- Version field on every content file (e.g., `"version": "1.0.0"`) so future schema changes are trackable
- Validate content files against the TypeScript interface during build using `tsc --noEmit`

**Naming convention:**

```
data/[domain]/[topic]-[context].json
```

Example: `data/scenarios/doe-paint-adhesion.json`

---

## 10. When Starting a New Project

Copy this checklist and paste it into your first message to Claude Code:

```
Project: [name]
Type: AI-powered web app / eLearning tool (pick one or both)
Stack: Next.js App Router, TypeScript, Tailwind, Anthropic SDK
Deployment target: Vercel / Railway

Follow DEV_GUIDELINES.md throughout:
- .gitignore must include `.env*` before first commit
- API key server-side only; never in components or hooks
- SSE streaming for all AI responses
- Full TypeScript strict mode
- Pre-deploy checklist before every push
[add any project-specific context here]
```

---

*Last updated: 2026-05-31 | Project origin: DoE Interactive Tutor (fayhsueh/Investment)*
