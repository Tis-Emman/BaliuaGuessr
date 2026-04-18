# BaliuagGuessr

A GeoGuessr-style web game set entirely in **Baliuag, Bulacan, Philippines**. Drop into a random Google Street View location, explore the streets, and pin your guess on the map. The closer you are, the higher you score.

Built with React 18, Vite, Tailwind CSS, and Google Maps via `@vis.gl/react-google-maps`.

---

## Features

- **5-round Street View gameplay** — walk, pan, and zoom to figure out where you are in Baliuag
- **Barangay Challenge** — guess which of the 27 barangays you're in for a +1,000 bonus per round
- **Baliuag Explorer** — tracks which barangays you've visited across all games (persisted in localStorage)
- **Interactive result map** — zoom and pan the result map; tap either pin to open the location in Google Maps Street View
- **Distance scoring** — Haversine-based distance calculation with tiered scoring (up to 5,000 pts per round)
- **Dark theme UI** — responsive design for desktop and mobile
- **No backend** — fully static, runs from a JSON file of pre-validated Street View locations

---

## Scoring

| Distance     | Points |
| ------------ | ------ |
| < 50 m       | 5,000  |
| < 200 m      | 4,000  |
| < 500 m      | 3,000  |
| < 1 km       | 2,000  |
| < 3 km       | 1,000  |
| ≥ 3 km       | 0–500  |

**Barangay bonus:** +1,000 for correctly identifying the barangay.

**Max score per game:** 30,000 (5 rounds × 6,000)

---

## Getting a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project (or select an existing one)
3. Navigate to **APIs & Services → Library** and enable:
   - **Maps JavaScript API**
   - **Street View Static API** (used by the location generator)
4. Go to **APIs & Services → Credentials** and create an **API Key**
5. (Recommended) Restrict the key to your domain in production

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Add your API key
#    Create a .env file in the project root:
#    VITE_GOOGLE_MAPS_API_KEY=your_actual_key

# 3. Generate Street View locations (one-time, ~2–5 minutes)
node scripts/generateLocations.js
# Writes public/locations.json with up to 200 valid Street View points

# 4. Start dev server
npm run dev
# Open http://localhost:5173
```

> The app ships with 5 fallback locations so you can test the game flow before running the generator.

---

## Build for Production

```bash
npm run build
# Output is in dist/ — deploy to any static host
```

For **Vercel / Netlify**: set `VITE_GOOGLE_MAPS_API_KEY` as an environment variable in the dashboard. Build command: `npm run build`, publish directory: `dist`.

---

## Tech Stack

| Layer       | Technology                                    |
| ----------- | --------------------------------------------- |
| Framework   | React 18 + Vite                               |
| Styling     | Tailwind CSS                                  |
| Maps        | `@vis.gl/react-google-maps` (Google official) |
| Icons       | Lucide React                                  |
| Utilities   | clsx                                          |
| Backend     | None — static JSON                            |

---

## Project Structure

```
├── public/
│   └── locations.json         — pre-validated Street View points
├── scripts/
│   └── generateLocations.js   — Node 18+ script to build locations.json
└── src/
    ├── App.jsx                — APIProvider + game state wiring
    ├── main.jsx               — React entry point
    ├── index.css              — Tailwind directives
    ├── constants.js           — bounds, center, rounds, barangay data
    ├── components/
    │   ├── GameScreen.jsx       — main layout (Street View + guess map)
    │   ├── StreetViewPanel.jsx  — imperative google.maps.StreetViewPanorama
    │   ├── GuessMap.jsx         — interactive map + barangay selector
    │   ├── TopBar.jsx           — round indicator, score, Give Up
    │   ├── RoundResultModal.jsx — result overlay with interactive map + links
    │   └── FinalScoreScreen.jsx — final score, explorer progress, breakdown
    ├── hooks/
    │   └── useGameState.js      — all game logic + barangay scoring
    └── utils/
        ├── barangay.js          — barangay detection + explorer localStorage
        ├── distance.js          — Haversine formula
        └── scoring.js           — score calculation + distance formatting
```

---

## Known Limitations

- **Street View coverage is uneven** — Baliuag's interior barangays and rural roads may have sparse or no coverage. The generator validates each point, but you may see panoramas from the same main roads repeatedly.
- If the generator finds fewer than 200 locations after 2,000 attempts, run it again or expand `BALIUAG_BOUNDS` in `src/constants.js`.
- The guess map is restricted to the Baliuag bounding box (`strictBounds: true`).
- Street View labels (addresses, road names) are hidden; navigation UI (arrows, compass) is preserved.
- Barangay detection uses a nearest-center approximation, not official boundary polygons.

---

## License

MIT
