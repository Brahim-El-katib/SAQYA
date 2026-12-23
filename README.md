# SAQYA (سقيا) — Smart Agriculture & Water Intelligence

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-Responsive_RTL%2FLTR-1572B6?style=flat-square&logo=css3&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8+-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-GIS_Maps-199900?style=flat-square&logo=leaflet&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Optional_Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=white)

> "Water Smart. Farm Smart." — "ذكاء مائي. زراعة ذكية."

SAQYA is a professional web application designed for farmers and precision agriculture specialists to optimize irrigation water usage through autonomous soil moisture inspection.

The central concept is an autonomous agricultural rover that navigates a farm, scans the soil, measures moisture levels, and identifies zones requiring localized irrigation versus areas with sufficient moisture.

---

## 1. Core Capabilities

- **Interactive Geographical Map (Real Leaflet + Turf.js)**:
  - OpenStreetMap tiles with pan, zoom, and geodesic area/perimeter calculations.
  - Interactive polygon boundary drawing, editing, and deletion.
  - Initial CMC demonstration reference field (`30.3897425, -9.4635559` — approx 3m × 3m / 9 m²).
  - Clearly marked with an approximate demo location badge.
  - Soil moisture inspection points plotted with categorized color codes.
  - Export capabilities: CSV measurements table, GeoJSON boundary, print-ready PDF reports.
- **Autonomous Robot Simulation & Architecture**:
  - Professional illustrative vector rover visual with sensor mast and soil probe.
  - Honest simulation mode: clearly marked as simulation data.
  - Functional simulation controls: connection verification, start mission, pause, resume, stop, reset.
  - Real-time zigzag route traversal with simulated soil measurements, battery consumption, and progress tracking.
- **Live Weather Forecast (Real Open-Meteo API)**:
  - Fetches real-time weather and 7-day forecast using the farm's exact coordinates.
  - Temperature, humidity, precipitation, wind speed, and FAO-56 reference evapotranspiration (ET0).
  - WMO weather code mapping to official meteorological conditions.
- **Transparent Agricultural Recommendation Engine**:
  - Safe, rule-based alerts distinguishing weather-derived advice from in-situ sensor readings.
  - Prevents over-irrigation when rainfall is forecast.
  - Flags localized moisture deficits without making assumptions about uninspected field sectors.
- **Trilingual UI with Full RTL/LTR Support**:
  - Supports Arabic (`العربية`, RTL), French (`Français`, LTR), and English (`English`, LTR).
  - Seamless header language switch with persistent preference and dark/light theme support.
- **Agricultural Marketplace (`SAQYA Market`)**:
  - Clean e-commerce catalogue for irrigation systems, soil amendments, drought-resistant seeds, and tools.
  - Store management, community posts, ads/offers packages, and admin dashboards.
- **Authentication, Persistence & Optional Backends**:
  - Built-in local persistence (`localStorage`) for instant demo setup without external services.
  - Optional Supabase cloud auth and PHP / MySQL backend (`backend/`, `backend-php/`).
  - Environment-based secrets and strict `.gitignore` rules (no hardcoded passwords or live DB files committed).

---

## 2. Technology Stack

- **Frontend**: React 19, Vite 8, JavaScript (ES6+), React Router v7
- **Backend API**: PHP 8+ REST API (`backend/`, `backend-php/`) with PDO & Bcrypt password hashing
- **Database**: MySQL / MariaDB (with optional Supabase cloud auth & local demo storage)
- **Styling**: Modern CSS with CSS custom properties (design tokens), Dark/Light themes, and full RTL/LTR support
- **Maps & GIS**: Leaflet 1.9, React-Leaflet 5, Turf.js 7
- **Localization**: i18next & react-i18next (Arabic, French, English)
- **Charts & Icons**: Recharts, Lucide React, custom 3D vector SVG icons
- **Weather API**: Open-Meteo public forecast API
- **Testing**: Vitest

---

## 3. Data Honesty & Source Attribution

Every critical data point in SAQYA displays its honest origin:
- **Real**: OpenStreetMap geographical tiles, Turf.js geodesic computations, Open-Meteo live forecasts.
- **Simulation**: Robot status, battery level, route traversal, live moisture readings.
- **Demo**: Initial 3m × 3m demonstration field, market product catalogue and prices.
- **Unavailable / Not Inspected**: Missing readings or areas without physical sensor data.

---

## 4. Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or pnpm

### Installation

```bash
# Clone the repository and navigate into the workspace
cd "SAQYA 2"

# Install dependencies
npm install
```

### Environment & Supabase Configuration

Create a local environment file from the template:

```bash
cp .env.example .env.local
```

Then configure your optional Supabase project credentials:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Leave `VITE_SUPABASE_*` empty to run in local demo database mode. Never commit `.env.local`, database files (`*.sqlite`, `*.db`), or real passwords.

### Running the Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. The application will load in Arabic (RTL) with the demonstration farm pre-initialized.

### Running Unit Tests

```bash
npm run test
```

### Building for Production

```bash
npm run build
```

---

## 5. Documentation Links

- [Robot Integration Architecture](docs/ROBOT_INTEGRATION.md)
- [Data Model & Schema Specifications](docs/DATA_MODEL.md)
