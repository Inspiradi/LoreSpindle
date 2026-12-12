# LoreSpindle

**A privacy-first, multi-genre story bible and writing studio that runs 100% in your browser.**

LoreSpindle helps fiction writers, web-novel authors, and worldbuilders organize separate stories by writing style—complete with custom character sheets, interactive timelines, visual relationship webs, continuity checks, and a distraction-free chapter draft pad. Everything auto-saves locally in your browser with zero accounts, zero external servers, and zero AI dependencies.

---

## Key Features

### Multi-Genre Story Library & Style Templates
- **8 Built-In Writing Style Templates:** Cultivation & Xianxia, System Leveling & LitRPG, Isekai & Portal Fantasy, Romance & Slow Burn, High Drama & Intrigue, Dark Fantasy & Grimdark, Sci-Fi & Space Opera, and Urban Thriller & Noir—plus **Custom Style Templates** you can build from scratch.
- **Interactive Card Decks:** Browse your stories and style templates through animated spring-out card decks that reduce visual clutter on both desktop and mobile.
- **2.5D Depth Parallax Diorama:** Multi-plane hero diorama and genre banners with custom transparent focal cutouts for each genre (toggleable in the Sound & Atmosphere menu and respectful of Reduced Motion).
- **Cross-Story Tag Index:** Collapsible library-wide tag explorer to jump directly to tagged characters and lore across all projects.
- **Live Typography & Font Pairings:** Switch display serif, body sans, and monospace pairings globally across the studio.

### Story Workspace & Worldbuilding
- **Overview & Story Progress:** Track overall completion automatically (by chapters, words, beats, or manual slider) alongside story analytics and quick arc management.
- **Continuity & Plot-Hole Radar:** Runs deterministic local checks across your cast, timeline, arcs, mysteries, and lore to catch deceased/missing character conflicts, overdue mystery reveals, pacing gaps, and unlinked threads—with one-click jumps to fix them.
- **Characters & Status Tracker:** Genre-tailored character cards tracking present status, status history timelines, power meters, custom attributes, secrets, and inventory.
- **Story Timeline (3 Views + Play Story):**
  - **Event Grid:** Interactive 2D drag-and-drop beat board with arc drop targets.
  - **Thread Loom:** Horizontal braided silk-thread weave showing where character arcs converge at shared knots and highlighting absence gaps.
  - **Chronological Spine:** Classic vertical beat progression.
  - **Play Story Narrator:** Auto-scrolls through timeline beats with adjustable pace, timeline scrubber, and optional local browser voice synthesis.
- **Interactive Relationship Web:** Pan, zoom, drag, and connect character ties across an interactive D3-powered relationship canvas.
- **Plot & Mysteries Board:** Separate reader-facing surface clues from hidden truths and track open vs. solved plot threads.
- **Lore Codex:** Categorized worldbuilding encyclopedia linked directly to characters and timeline events.

### Drafting, Reading & Exporting
- **Chapter Draft Pad:** Distraction-free drafting with **Focus Mode** (`Ctrl/Cmd + Shift + F`), side-by-side **Peek Bible** reference drawer, **Version Snapshots**, Sepia/Default paper surfaces, and a **Daily Writing Goal** tracker with sprint timer.
- **Read as a Book Preview Mode:** Preview any chapter typeset as a published two-page spread (single page on mobile) with drop-cap opening letters, ornamental scene dividers, Ivory/Sepia/Midnight Ink paper themes, and keyboard page turns.
- **Shareable Story Card Studio (PNG):** Render and download crisp 2× Retina PNG progress cards (Landscape `16:9` or Portrait `4:5`) in multiple editorial styles directly on HTML5 Canvas.
- **Printable Story Bible & JSON Backups:** Export full story bibles to print/Markdown, or export/import complete `.json` backups of your entire library anytime.
- **Optional Studio Sound & Atmosphere:** Toggle locally synthesized Tone.js genre ambient soundscapes, subtle UI sound effects, WebGL ambient mist, and 2.5D parallax depth (audio and shaders default to off to keep sessions quiet and battery-friendly).
- **Offline PWA Support:** Installable directly to desktop or mobile as a Progressive Web App.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling & Animation:** Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **Interactions & Visualization:** `@dnd-kit` (drag-and-drop), D3.js (relationship graph), HTML5 Canvas (PNG Story Card exporter & transparent cutout matting)
- **Audio & Feedback:** Tone.js (optional local Web Audio synthesis), Sonner (toasts)
- **Offline:** `vite-plugin-pwa` + `localStorage` persistence

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start the development server (runs on http://localhost:3000)
npm run dev
```

### Build & Type-Check
```bash
# Type-check with TypeScript
npm run lint

# Create a production build
npm run build

# Preview the production build locally
npm run preview
```

---

## Data & Privacy

All stories, drafts, custom style templates, typography choices, and studio preferences are stored **exclusively in your browser's `localStorage`**. Nothing is uploaded to external servers. To move your library between devices or keep an archival copy, use **Export** in Library Settings to download a `.json` backup at any time.
