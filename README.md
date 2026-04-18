# BaliuagGuessr

A GeoGuessr-style web game set entirely in **Baliuag, Bulacan, Philippines**. You're dropped into a random Google Street View location inside the municipality and must pin your guess on a map. Score is based on how close you are to the actual location.

---

## Getting a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project (or select an existing one)
3. Navigate to **APIs & Services → Library** and enable:
   - **Maps JavaScript API**
   - **Street View Static API** (used by the location generator)
4. Go to **APIs & Services → Credentials** and create an **API Key**
5. (Optional but recommended) Restrict the key to your domain in production

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Add your API key
cp .env.example .env
# Edit .env and set VITE_GOOGLE_MAPS_API_KEY=your_actual_key

# 3. Generate Street View locations (one-time, ~2–5 minutes)
node scripts/generateLocations.js
# Writes public/locations.json with up to 200 valid Street View points

# 4. Start dev server
npm run dev
# Open http://localhost:5173
```

---

## Build for Production

```bash
npm run build
# Output is in the dist/ folder — deploy to Vercel, Netlify, or GitHub Pages
```

For **Vercel / Netlify**: set `VITE_GOOGLE_MAPS_API_KEY` as an environment variable in the dashboard. The build command is `npm run build` and the publish directory is `dist`.

---

## How to Play

- You are dropped into a random Street View location somewhere in Baliuag
- Walk around and explore to figure out where you are
- Click on the map on the right to place your guess pin
- Hit **Submit Guess** to score the round
- 5 rounds total — max score is **25,000 points**

### Scoring

| Distance | Points |
|---|---|
| < 50 m | 5,000 |
| < 200 m | 4,000 |
| < 500 m | 3,000 |
| < 1 km | 2,000 |
| < 3 km | 1,000 |
| ≥ 3 km | 0–500 |

---

## Known Limitations

- **Street View coverage is uneven** — Baliuag's interior barangays and rural roads may have sparse or no coverage. The generator automatically validates each point, but you may see panoramas from the same main roads repeatedly.
- If the generator finds fewer than 200 locations after 2,000 attempts, try running it again (it picks random points, so results vary) or expand `BALIUAG_BOUNDS` in `src/constants.js`.
- The guess map is restricted to the Baliuag bounding box (`strictBounds: true`), so you cannot pan outside the municipality.
- Street View labels (addresses, road names) are hidden, but Google's UI chrome (navigation arrows, compass) is preserved intentionally.

---

## Project Structure

```
src/
  components/
    GameScreen.jsx       — main layout (Street View + guess map)
    StreetViewPanel.jsx  — imperative google.maps.StreetViewPanorama
    GuessMap.jsx         — @vis.gl/react-google-maps Map + AdvancedMarker
    TopBar.jsx           — round indicator + score + Give Up
    RoundResultModal.jsx — post-guess overlay with result map
    FinalScoreScreen.jsx — end-of-game summary
  hooks/
    useGameState.js      — all game logic
  utils/
    distance.js          — Haversine formula
    scoring.js           — score + distance formatting
  constants.js           — bounds, center, round count
scripts/
  generateLocations.js   — Node 18+ script to build locations.json
public/
  locations.json         — pre-validated Street View points
```
