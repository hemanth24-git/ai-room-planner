# AI Room Planner — Project Abstract

## What it is

**AI Room Planner** is a web app that helps anyone design and furnish a room without hiring an
interior designer. You tell it the size of your room and the style you like, and an AI instantly
lays out furniture on a to-scale floor plan. You can drag things around, view the room in 3D, or
even upload a photo of your *actual* room and get tailored redesign advice. Think of it as a smart,
friendly interior designer that lives in your browser.

## Why it exists (the problem it solves)

Furnishing a room is surprisingly hard for normal people:

- It's tough to picture what fits and how to arrange it before you buy anything.
- Professional interior designers are expensive.
- Renters, students, and small-apartment dwellers want quick, low-cost ideas they can act on today.

AI Room Planner removes that friction. In under a minute you go from an empty room (or a photo of a
messy one) to a clear, realistic plan — colors, furniture, placement, and lighting included.

## How it's useful

- **Instant layouts:** Enter dimensions + style, and the AI produces a sensible, functional
  furniture arrangement scaled correctly to your room.
- **Hands-on editing:** Drag, rotate, add, or remove furniture on an interactive 2D floor plan, and
  flip to a **3D view** to "walk around" the design.
- **Real-room scanning:** Upload a photo and the AI reads the actual space — spotting your existing
  furniture, windows, and doors — then gives concrete rearrangement tips.
- **Full redesign brief:** From a photo and your preferences, it generates a professional-style
  design plan: a color palette (with exact hex codes), key changes, furniture suggestions with
  rough costs, and lighting/decor ideas.
- **Saved projects:** Everything is saved to your personal account so you can come back to it.

## Who it's for

Renters, first-time apartment owners, home stagers, students, and anyone who wants design ideas
fast without paying for a professional.

## What we used (the technology)

- **Frontend (what you see):** **React** with **Vite** (a fast single-page web app), styled with
  **Tailwind CSS**, smooth animations via **Framer Motion**, and a **Three.js** 3D room preview.
- **AI brain:** **Anthropic's Claude** model. It does three jobs — generating furniture layouts
  from text, analyzing room photos (vision), and writing full redesign briefs.
- **Backend & data:** **Supabase** handles user sign-in, the database of rooms and layouts, and
  photo storage — with security rules so each user only ever sees their own data.
- **Secure AI proxy:** A small **Node.js / Express** server sits between the app and Claude. This is
  important: the secret AI key lives only on the server and is **never exposed to the browser**, so
  it stays safe.

## How it works, in one sentence

You interact with the React app in your browser → it sends your request to our own small server →
that server securely asks Claude → Claude returns a structured design (layout, analysis, or brief) →
the app renders it beautifully on screen and saves it to your account.

## A note on the AI

Claude generates the **plan** — the arrangement, the palette, the recommendations, and the
reasoning behind them. It writes and analyzes; it does not paint photo-real pixels. That's a
deliberate design choice: the app delivers the kind of detailed, actionable design brief a real
decorator would hand you, grounded in your actual room and preferences.

---

*In short: AI Room Planner turns "I don't know how to arrange my room" into a finished, editable,
good-looking plan in about a minute — powered by Claude, built with React, Supabase, and a secure
Node server.*
