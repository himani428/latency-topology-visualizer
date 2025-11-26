# Latency Topology Visualizer

An interactive **3D latency topology viewer** for crypto exchange infrastructure.  
Built with **Next.js (App Router), TypeScript, and react-three-fiber**, it visualizes:

- Exchange server locations on a 3D globe
- Real-time latency between regions (via public APIs)
- Historical latency trends
- Cloud provider regions (AWS, GCP, Azure)
- Optional heatmap and topology overlays

---

## 🌍 Core Features

### 1. 3D World Map

- 3D globe rendered with **react-three-fiber** and **@react-three/drei**
- High-resolution earth texture + subtle atmosphere + starfield background
- Smooth **OrbitControls** for rotate, zoom, and pan
- Performance-conscious geometry and lighting

### 2. Exchange Server Locations

- Static topology of major exchanges (Binance, Bybit, OKX, Deribit, etc.)
- Each server has:
  - Exchange
  - Cloud provider (AWS / GCP / Azure)
  - Region (e.g., `us-east-1`, `europe-west1`)
  - Lat/Lng for globe positioning
- Server markers:
  - Colored by provider
  - Show details on hover / click
- Legend explaining marker color and mapping

### 3. Real-time Latency Visualization

- Next.js API route: `GET /api/latency`
- Ping-like latency measured against public exchange time endpoints:
  - `https://api.binance.com/api/v3/time`
  - `https://api.bybit.com/v5/market/time`
  - `https://api.coinbase.com/v2/time`
  - `https://api.kraken.com/0/public/Time`
- Latency values mapped to logical server-to-server links
- Animated arcs between regions:
  - Color-coded: green/yellow/red by latency range
  - Pulsing animation to indicate active traffic
- Updated approximately every **10 seconds**

> If an external API is slow or unreachable, the app logs a warning and uses a **synthetic fallback latency**, keeping the UI responsive.

### 4. Historical Latency Trends

- Right-hand **Latency (historical)** panel
- Range selectors: **1h / 24h / 7d / 30d**
- Clicking a connection on the globe selects a pair and updates the chart
- Custom SVG sparkline chart + min / avg / max stats

> Historical data is **simulated** for demo purposes, following realistic latency ranges and variability per time range.

### 5. Cloud Provider Regions

- Cloud provider overlays for **AWS, GCP, Azure**
- Each overlay shows:
  - Provider name
  - Region code
  - Associated servers
- Region overlays rendered as labeled markers/cluster indicators
- Control panel filters to show/hide providers

### 6. Interactive Controls

- **Control Panel** includes:
  - Search by exchange / region
  - Provider filters (AWS / GCP / Azure)
  - Latency range slider
  - Layer toggles:
    - Realtime links
    - Historical overlays
    - Cloud regions
    - Heatmap
  - CSV export button (demo export)
- **Performance Panel**:
  - Realtime sample count
  - Latency stats (min / avg / max)
  - Approximate FPS (based on animation frame deltas)

### 7. Responsive Design

- App layout built with **CSS Grid**:
  - Left: controls & performance
  - Center: 3D globe
  - Right: legend & historical chart
- On smaller screens:
  - Columns reflow and stack vertically
  - Number of stars and active links reduced for performance
- OrbitControls supports **touch gestures** (pan, zoom, rotate) on mobile.

### 8. Bonus Features

- ✅ Latency **heatmap overlay** (toggle via layers)
- ✅ Network topology visualization via animated arcs
- ✅ Animated data flow (pulsing arcs)
- ✅ CSV export (basic)
- ❌ Dark/light theme toggle (intentionally omitted in this version; the app uses a focused dark “trading dashboard” theme)

---

## 🧱 Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **3D:** `@react-three/fiber`, `@react-three/drei`, `three`
- **Styling:** CSS (custom, with CSS variables for theme)
- **Data fetching:** Fetch API via Next.js API routes
- **State management:** React hooks (`useState`, `useEffect`, `useMemo`)
- **Build & Deploy:** Vercel

---

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm or yarn

### Install dependencies

```bash
git clone https://github.com/<your-username>/latency-topology-visualizer.git
cd latency-topology-visualizer
npm install
