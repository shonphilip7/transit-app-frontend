# KMRL Transit App (Ionic + Angular)

A standalone **Ionic 8 / Angular 20** frontend application for viewing Kochi Metro (KMRL) schedules, exploring route alignments on an interactive raster tile map, and managing user authentication against a **Laravel Sanctum** backend API.

---

## Features

- **Authentication & Session Management**
  - User registration (`/register`) and login (`/login`) built with strongly typed Angular **Reactive Forms** (`FormBuilder.nonNullable`) and server-side `422` validation error mapping.
  - Reactive state management using **Angular Signals** (`signal()`, `computed()`, `asReadonly()`) backed by `localStorage`.
  - Functional route guards (`authGuard` and `guestGuard`) and a functional HTTP interceptor (`authInterceptor`) that automatically attaches `Authorization: Bearer <token>` headers and handles `401` session expiration.
- **Tab 1 — TrainView (Live Schedule Lookup)**
  - Cascading dropdowns for **Routes** (`GET /api/routes`) and **Stops** (`GET /api/routes/{route}/stops`).
  - Displays upcoming **Inbound** and **Outbound** train arrivals (`GET /api/trainview/{route}/{stop}`) in a responsive Ionic grid.
- **Tab 2 — Route Map (Interactive KML Polyline Viewer)**
  - Renders an interactive **Leaflet** map powered by a local raster tile server (`http://localhost:8080/tiles/{z}/{x}/{y}.png`).
  - Fetches track coordinates (`GET /api/kml/{route}/1`) and draws the route polyline with start/end terminal markers and automatic bounds fitting.
- - **Tab 3 — Account**
  - Displays the authenticated user's profile details and revokes the active session via `POST /api/logout`.

---

## Tech Stack

- **Framework:** Angular 20 (Standalone Components, Signals, `@if` / `@for` control flow) & Ionic 8
- **Language:** TypeScript
- **Mapping:** Leaflet (`leaflet`)
- **HTTP & Reactivity:** Angular `HttpClient` + RxJS
- **Containerization:** Docker

---

## Prerequisites

- **Node.js** (v20+) and **npm**
- **Ionic CLI** (`npm install -g @ionic/cli`)
- **<a href="https://github.com/shonphilip7/transit-app-api">Laravel Backend API</a>** running locally (e.g., via Laravel Sail at `http://localhost/api`)
- **<a href="https://github.com/shonphilip7/sample-transit-map">Local Raster Tile Server</a>** running at `http://localhost:8080/tiles/{z}/{x}/{y}.png` _(optional — map polylines still render without background tiles)_

---

## Running with Docker

To build and run the containerized frontend:

```bash
git clone https://github.com/shonphilip7/transit-app-frontend
cd transit-app-frontend
docker build -t sample-ionic-transit-app .
docker run -p 8100:80 sample-ionic-transit-app
```

---

## Backend API Endpoints Consumed

| Method | Endpoint                        | Auth           | Purpose                                             |
| :----- | :------------------------------ | :------------- | :-------------------------------------------------- |
| `POST` | `/api/register`                 | Public         | Register a new user and return a Sanctum token      |
| `POST` | `/api/login`                    | Public         | Authenticate user and return a Sanctum token        |
| `POST` | `/api/logout`                   | `auth:sanctum` | Revoke the current access token                     |
| `GET`  | `/api/routes`                   | Public         | Fetch available transit routes                      |
| `GET`  | `/api/routes/{route}/stops`     | Public         | Fetch stops for a selected route                    |
| `GET`  | `/api/trainview/{route}/{stop}` | Public         | Fetch Inbound & Outbound schedule trips             |
| `GET`  | `/api/kml/{route}/{direction}`  | Public         | Fetch route track coordinates (`lat`, `lng`, `alt`) |
