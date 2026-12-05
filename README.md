# ⚽ Football Scoreboard — OBS Live Stream Overlay!

## Quick Start

```bash
cd football-scoreboard
node server.js
```

Then open:

| URL | Purpose |
|-----|---------|
| `http://localhost:3000/admin.html` | **Admin Panel** — control the scoreboard |
| `http://localhost:3000/overlay.html` | **OBS Overlay** — add as Browser Source |

---

## OBS Setup

1. In OBS, click **+** under Sources → **Browser**
2. Set URL to: `http://localhost:3000/overlay.html`
3. Set Width: `1920`, Height: `1080`
4. Check **"Shutdown source when not visible"** → OFF
5. Check **"Refresh browser when scene becomes active"** → OFF (data auto-syncs)
6. Click OK — the scoreboard appears in your scene

**Background:** The overlay uses a transparent background, so it layers over your video feed!

---

## Features

- ✅ Persistent database (JSON file — survives server restarts)
- ✅ Real-time sync via Server-Sent Events (SSE)
- ✅ Live preview in admin panel
- ✅ Score increment / decrement
- ✅ Match status: PRE / LIVE / HALF TIME / FULL TIME
- ✅ Minute tracker
- ✅ Show/hide scoreboard toggle
- ✅ Team name, short name, kit color customization
- ✅ Goal flash animation + toast notification on overlay
- ✅ Match event log (goals, cards, subs)
- ✅ Reset match (preserves team names)

---

## File Structure

```
football-scoreboard/
├── server.js          # Express server + REST API
├── db.json            # Persistent database (auto-created)
├── package.json
└── public/
    ├── index.html     # Redirects to admin
    ├── admin.html     # Control panel
    └── overlay.html   # OBS browser source overlay
```
