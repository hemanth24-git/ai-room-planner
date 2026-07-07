# AI Room Planner — Live Demo Walkthrough

A step-by-step script for showing the app to someone external, from the sign-in page all the way through the full experience.

---

## 0. Before you start (do this off-screen)

1. Open a terminal in the project folder and run:
   ```
   npm run dev
   ```
   This starts **both** the web app (Vite, http://localhost:5173) and the Claude proxy server (Express, port 8787).
2. Confirm the API keys are set in `.env` (Supabase + `ANTHROPIC_API_KEY`). If the AI steps error out, this is almost always the cause.
3. Open the browser to **http://localhost:5173** and have a room photo (JPEG/PNG) ready on your desktop for the scan/redesign demo.

---

## 1. The Landing page

- Open the site. Point out the hero: **"Design your dream room with Artificial Intelligence"**, the "Powered by Claude" badge, and the warm luxury look (obsidian + brass).
- Scroll through the "how it works" and feature sections so they see the value proposition.
- Click **"Get started — it's free"** (or **Sign in** in the header).

## 2. Sign in / Sign up

- On the **Sign up** page, enter an email + password to create a demo account (or use an existing one on **Sign in**).
- Talk track: *"Auth, the database, and file storage are all handled by Supabase, with row-level security so every user only sees their own rooms."*
- After signing in you land on the **Dashboard**.

## 3. Dashboard

- Show that the dashboard lists saved rooms (empty on a fresh account).
- Click **"New Room"** (or **Create Room**).

## 4. Create a Room

- Fill in the form:
  - **Name** (e.g. "Living Room")
  - **Room type** (e.g. Living Room)
  - **Dimensions** — length × width + unit (try a large room, e.g. 20 × 16 ft, to show furniture scaling)
  - **Style preference** (e.g. Modern / Scandinavian)
  - Any extra preferences.
- Submit. This creates the room and takes you into the **Editor**, and (if you chose to) auto-generates a layout.

## 5. Editor — the core experience

- **Generate with AI:** click **"Regenerate with AI"** (✨). Claude returns a scaled 2D furniture layout in seconds.
  - Talk track: *"The browser never talks to Claude directly — the request goes to our own server, which holds the API key and calls Claude. The model returns structured JSON that we render on the floor plan."*
- **2D Floor Plan:** drag furniture around, select an item to rotate or delete it. Add more pieces from the **furniture palette** on the right.
- **AI rationale:** point out the panel explaining *why* Claude placed things the way it did.
- **Revert:** show that you can undo a regenerate.
- **3D View:** switch to **🧊 3D View** to show the same layout rendered as a walk-around 3D room (Three.js).
- **Save Layout:** save so it persists to the dashboard.

## 6. Scan Room (Claude vision)

- From the editor header, click **📷 Scan Room**.
- Upload a real room photo. Claude's vision analyzes it and returns:
  - detected room type, existing furniture it can see, and
  - practical rearrangement suggestions that reference visible landmarks (windows, doors, corners).
- Talk track: *"Same Claude model, but now reading an actual photograph."*

## 7. Redesign brief (Photo Studio)

- Go to **🖼️ Photo Studio** (or the **/redesign** page).
- Upload a photo and set preferences (style, palette, budget).
- Claude returns a full **redesign brief**: a color palette with real hex codes, key changes, furniture recommendations with cost ranges, lighting and decor ideas — plus a rich "enhanced prompt."
- Show the **before/after slider** and the palette swatches.
- Talk track: *"Claude produces the complete design plan in words and colors. It doesn't paint pixels — this is the professional design brief a decorator would hand you."*

## 8. Wrap up

- Return to the **Dashboard** to show the saved room(s) now listed.
- Recap the loop: **create a room → AI layout → edit in 2D/3D → scan or redesign from a real photo → save.**
- Sign out to close the demo cleanly.

---

### If something breaks mid-demo
- **"AI generation failed" / 500:** the proxy server isn't running or `ANTHROPIC_API_KEY` is missing — restart `npm run dev`.
- **404 on an AI call:** the server was started before a code change; stop it (Ctrl+C) and run `npm run dev` again (Node doesn't hot-reload the server).
- **Blank room / not signed in:** Supabase keys missing in `.env`.
