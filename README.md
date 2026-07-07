# AI Room Planner

An AI-powered interior room layout design tool. Enter your room dimensions, type, and style, and let
Claude generate a furniture layout that fits — then refine it on an interactive, true-to-scale floor
plan. You can also scan a real room with your camera and get spatial suggestions from Claude's vision model.

Built with **React 18 + Vite**, **Tailwind CSS**, **Supabase** (Auth + Postgres + Storage), and the
**Anthropic Claude API** (`claude-sonnet-4-6`) via a server-side proxy so the API key is never exposed
to the browser.

## Features

- **Real Supabase auth** — sign up / sign in / sign out, persistent sessions, protected routes.
- **Dashboard** — grid of saved rooms with live floor-plan thumbnails; open, rename, delete.
- **Room creation** — name, dimensions (ft/m toggle), room type, style, free-text preferences.
- **Room-type-specific furniture catalog** — palette changes per room type (bedroom, living room,
  kitchen, office, study, dining room, kids room). Defined in `src/config/furnitureCatalog.js`.
- **AI layout generation** — Claude returns structured JSON placed onto the SVG plan, plus a rationale.
- **Interactive SVG floor plan** — drag/rotate/delete furniture with mouse **and** touch; snap-to-grid,
  scale reference, add items from the catalog, regenerate with AI (with revert), save to Supabase.
- **Camera / photo room scan** — capture or upload a photo, get annotated suggestions from Claude vision;
  photo stored in Supabase Storage, suggestions saved to `room_photos`.
- **Mobile-first & responsive** — touch-friendly 44px targets, bottom-sheet palette, toasts, spinners.

## Tech stack

| Layer     | Tech |
|-----------|------|
| Frontend  | React 18, Vite, React Router, Tailwind CSS |
| Backend   | Express proxy (`server/index.js`) for Anthropic |
| AI        | Anthropic Claude (`claude-sonnet-4-6`, vision-capable) |
| Data/Auth | Supabase (Postgres, Auth, Storage) with Row Level Security |

---

## Setup

### 1. Create a Supabase project

1. Go to <https://supabase.com> → **New project**.
2. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.

### 2. Run the database migration

Open **SQL Editor** in the Supabase dashboard, paste the contents of
[`supabase/schema.sql`](supabase/schema.sql), and **Run**. This creates the `profiles`, `rooms`,
`layouts`, and `room_photos` tables, an `updated_at` trigger, a new-user → profile trigger, and enables
**Row Level Security** with owner-only policies on every table.

### 3. Create the Storage bucket

In **Storage**, create a bucket named **`room-photos`** (public read is fine for this demo). The storage
RLS policies in `schema.sql` scope uploads to a per-user folder (`<user-id>/…`).

### 4. Configure environment variables

Copy the example file and fill it in:

```bash
cp .env.example .env
```

```env
# Frontend (safe to expose — anon key only)
VITE_SUPABASE_URL=https://YOUR-PROJECT-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_ROOM_PHOTOS_BUCKET=room-photos

# Server proxy only (NEVER exposed to the browser)
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-6
PORT=8787
```

Get an Anthropic API key at <https://console.anthropic.com>.

### 5. Install & run

```bash
npm install
npm run dev
```

This starts **both** the Vite dev server (<http://localhost:5173>) and the Express proxy
(<http://localhost:8787>) together. Vite proxies `/api/*` to the Express server, which is the only place
the `ANTHROPIC_API_KEY` is used.

> Prefer separate terminals? Run `npm run dev:client` and `npm run dev:server`.

### Production build

```bash
npm run build     # outputs static site to dist/
npm run start     # runs the Express proxy (serve dist/ behind your host of choice)
```

---

## How the API key stays private

The browser never calls Anthropic directly. It calls same-origin routes:

- `POST /api/ai/layout` — text-based layout generation
- `POST /api/ai/scan` — vision-based photo analysis

Both are handled by `server/index.js`, which holds the `ANTHROPIC_API_KEY` server-side and returns only
parsed JSON to the client.

## Project structure

```
ai-room-planner/
├── server/index.js              # Express proxy for Anthropic (text + vision)
├── supabase/schema.sql          # Postgres schema + RLS + storage policies
├── src/
│   ├── config/furnitureCatalog.js   # room_type -> furniture items (extensible)
│   ├── context/                     # AuthContext, ToastContext
│   ├── lib/                         # supabaseClient, aiApi, layoutUtils
│   ├── components/                  # Navbar, FloorPlan, FurniturePalette, ...
│   └── pages/                       # Landing, SignIn/Up, Dashboard, CreateRoom, Editor, Scan
└── .env.example
```

## Data model

- `profiles` — `id` (FK auth.users), `name`, `email`, `created_at`
- `rooms` — `id`, `user_id`, `name`, `room_type`, `length`, `width`, `unit`, `style_preference`,
  `preferences`, `created_at`, `updated_at`
- `layouts` — `id`, `room_id`, `furniture_items` (jsonb), `source` (`ai_generated|manual|photo_scan`),
  `rationale`, `created_at`
- `room_photos` — `id`, `room_id`, `photo_url`, `ai_suggestions` (jsonb), `created_at`

RLS ensures a user can only read/write their own rooms and anything that belongs to them.

## Notes

- If email confirmation is enabled on your Supabase project, sign-up will ask users to confirm before
  they can sign in. Disable it under **Authentication → Providers → Email** for a frictionless demo.
- The AI layout endpoint validates and clamps every item to the room bounds client-side
  (`src/lib/layoutUtils.js`), so malformed AI output degrades gracefully.
