<div align="center">
  <img src="./public/logo.webp" alt="CivicPulse PMC & PCMC Emblem" width="110" height="110" />
  <h1>CivicPulse</h1>
  <p><strong>PCMC &amp; PMC Public Infrastructure Projects &amp; Contractor Intelligence Dashboard</strong></p>
  <p>
    <a href="https://rrsathe.github.io/CivicPulse/">
      <img src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-7856ff?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo on GitHub Pages" />
    </a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16.5-15003f?style=flat-square&logo=nextdotjs" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-7856ff?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-472ba0?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/MapLibre_GL-OpenFreeMap-9074ff?style=flat-square" alt="MapLibre GL + OpenFreeMap" />
    <img src="https://img.shields.io/badge/TanStack_Table-v8-1f2023?style=flat-square" alt="TanStack Table" />
    <img src="https://img.shields.io/badge/Recharts-v3-ff7557?style=flat-square" alt="Recharts" />
  </p>
</div>

CivicPulse is a multi-page civic infrastructure and vendor accountability dashboard tracking capital works across **Pune Municipal Corporation (PMC)** and **Pimpri-Chinchwad Municipal Corporation (PCMC)**. It surfaces budget utilization, schedule slippage, contractor risk exposure, ward-level equity, and financial-vs-physical progress anomalies.

> [!NOTE]
> All contractor scorecards, ward allocations, and executive KPIs are dynamically computed from **54 Zod-validated PMC & PCMC projects** across **16 municipal wards** and **18 registered contractors**—ensuring zero hardcoded or out-of-sync aggregates.

---

## Showcase

### Executive Overview (`/`)
![CivicPulse Executive Overview](./docs/screenshots/overview.png)

### Interactive Geospatial Project Map (`/map`)
![CivicPulse Pune & PCMC Geo Map](./docs/screenshots/map.png)

### Public Projects Explorer (`/projects`)
![CivicPulse Public Projects Explorer](./docs/screenshots/projects.png)

### Contractors Directory & Risk Matrix (`/contractors`)
![CivicPulse Contractors Risk Matrix](./docs/screenshots/contractors.png)

### Forensic Budget & Delay Analytics (`/analytics`)
![CivicPulse Forensic Analytics](./docs/screenshots/analytics.png)

---

## Routes & Capabilities

| Route | Purpose | Key Features |
| :--- | :--- | :--- |
| `/` | **Executive Overview** | Municipality (`All \| PMC \| PCMC`), Fiscal Year & Department URL filters, 6-KPI strip with exact INR tooltips, Dept Budget vs. Expenditure, Status Donut, Monthly Spend Velocity, PMC vs. PCMC Scorecard, and Top-5 Watchlist |
| `/projects` | **Public Projects Explorer** | TanStack Table v8 with sorting, multi-facet filtering (`Delay > 0`, `Cost Overrun > 0`), pagination, column visibility, Table/Board view toggle, and UTF-8 BOM CSV / JSON export |
| `/projects/[id]` | **Project Detail & Audit** | Spend-vs-physical anomaly alerts (`>=15%` financial lead), Estimated/Awarded/Revised/Spent breakdown, contractor card, MapLibre site map, and 4-stage milestone stepper |
| `/contractors` | **Contractors & Risk Matrix** | Interactive Recharts bubble matrix (On-Time % vs. Cost Overrun %, sized by portfolio value), sortable leaderboard, and Compliance Watchlist (`Active`, `Under Watch`, `Show-Cause Issued`, `Blacklisted`) |
| `/contractors/[id]` | **Contractor Deep-Dive** | 6-metric performance scorecard, multi-year awarded vs. on-time chart, PMC vs. PCMC & department split, full project portfolio, and penalty/show-cause timeline |
| `/map` | **Geospatial Twin** | MapLibre GL JS + OpenFreeMap (`Positron` / `Liberty` switcher), native GeoJSON clustering, linear road/water/drainage corridors, layer toggles, slide-over project drawer, and ward hotspot cards |
| `/analytics` | **Forensic Analytics** | Cost overrun distribution by department & contractor, 6-category delay root-cause breakdown, interactive Spend-vs-Physical Anomaly Detector, and per-ward investment equity |

### Cross-Cutting UX
- **Global Command Palette (`Ctrl + K` / `Cmd + K`):** Instant keyboard-navigable search across projects (title & tender ID), contractors (name & vendor code), and municipal wards.
- **URL-Driven State:** Primary filters synchronize with URL query parameters so every filtered view is shareable and survives page reloads.
- **Indian Numbering Format:** Consistent `₹124.50 Cr` / `₹42.80 L` formatting with exact `en-IN` Rupee figures on hover tooltips.

---

## Architecture

```mermaid
flowchart LR
    Seed["Zod-Validated Seed Dataset<br/>(54 Projects · 18 Contractors · 16 Wards)"] --> Repo["Repository & Pure Selectors<br/>(src/lib/data/)"]
    Repo --> RSC["Next.js App Router<br/>Server Components"]
    RSC --> URL["URL SearchParams<br/>Shareable Filter State"]
    RSC --> Table["TanStack Table v8<br/>CSV / JSON Export"]
    RSC --> Charts["Recharts v3<br/>Custom Eggplant Tooltips"]
    RSC --> Map["MapLibre GL JS v6<br/>OpenFreeMap Vector Tiles"]
```

### Design System (`mixpanel.design.md`)
The UI strictly enforces the chromatic and typographic tokens in [`mixpanel.design.md`](./mixpanel.design.md):
- **Two-Canvas Split:** Crisp white `#ffffff` analytical canvas above the fold transitioning into full-bleed deep eggplant `#15003f` sections with elevated `#2e1670` indigo tiles below the fold.
- **Typographic Discipline:** Weight `400` across all display and heading tiers (`Hanken Grotesk`), paired with `12px` uppercase `Inter Tight` eyebrow labels tracked at `2.4px`.
- **Signature CTAs:** `#1f2023` ink pills with `#0000ee` cobalt underlined text and `100px` pill radii.

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20` (tested on `v22.23.5`)
- **npm** `>= 10`

### Local Development

```bash
# Install dependencies (postinstall copies the MapLibre GL v6 worker to public/maplibre/)
npm install

# Start the development server on port 3005
npm run dev
```

Open [http://localhost:3005](http://localhost:3005) in your browser.

### Production Build & Verification

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```
