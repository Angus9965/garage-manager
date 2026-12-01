# Garage Manager

A personal garage manager web app with a dark, automotive-inspired design. Track all of
your vehicles, their maintenance history, modifications and expenses — entirely in your
browser.

## Features

- **Dashboard** — vehicle cards, fleet stats (vehicle count, total expenses, average
  mileage, spend this month), 12-month expense bar chart and spending-by-category donut.
- **Vehicles** — add, edit and delete vehicles with name, make, model, year, mileage,
  photo (file upload or image URL) and notes.
- **Vehicle profiles** — individual pages per vehicle with spec summary and tabs for
  Maintenance, Modifications and Expenses.
- **Maintenance log** — dated service records with description, cost and odometer
  reading (odometer entries automatically keep the vehicle's mileage current).
- **Modifications** — dated build/upgrade records with cost and odometer.
- **Expenses** — categorized costs (fuel, maintenance, modification, repair, insurance,
  registration, other) with per-vehicle totals, monthly trend chart and category
  breakdown.
- **Service reminders** — per-vehicle reminders with month and/or mileage intervals.
  The dashboard shows a "Needs attention" panel with overdue/due-soon items, vehicle
  cards carry alert chips, and each reminder can be marked as done in one click.
- **Backup & restore** — one-click JSON export of the whole garage and import with
  confirmation, so your data survives cleared browser storage.
- **Search & filtering** — live text search plus make filter and six sort options.
- **Persistence** — everything is saved to `localStorage`; uploaded photos are
  downscaled and stored as compressed JPEG data URLs. A one-click demo garage is
  available from the empty state.

No build step, no frameworks, no dependencies — plain HTML, CSS and JavaScript with
hand-rolled SVG charts.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
index.html        App shell, fonts, topbar
css/styles.css    Full design system (dark theme, responsive)
js/storage.js     localStorage layer, data model, demo data
js/charts.js      Dependency-free SVG bar & donut charts
js/app.js         Hash router, dashboard, vehicle profiles, forms
```

## Data

All data lives under the `garage-manager:data:v1` key in your browser's localStorage.
Clearing site data resets the garage. Nothing ever leaves your machine.
