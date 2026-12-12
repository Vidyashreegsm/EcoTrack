# EcoTrack — Personal Carbon Footprint Tracker

EcoTrack is a responsive, browser-based sustainability dashboard that helps people record everyday activities and understand their estimated carbon footprint.

## Features

- Log transport, household energy, food, and shopping activities
- Estimate emissions using simple illustrative emission factors
- Monthly dashboard with total emissions, activity count, and daily average
- Category breakdown with visual progress bars
- Custom monthly emissions goal
- Search, filter, and delete activity records
- Export the activity log as CSV
- Light and dark themes
- Data is saved locally in the browser using `localStorage`
- Responsive layout for desktop, tablet, and mobile

## Run locally

No framework, package installation, or backend is required.

1. Download and extract the ZIP.
2. Open the `EcoTrack` folder in VS Code.
3. Open `index.html` in your browser.

Recommended: install the **Live Server** extension in VS Code, right-click `index.html`, and select **Open with Live Server**.

## Project structure

```text
EcoTrack/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Important note about the estimates

The emission factors are simplified illustrative averages intended for learning and personal awareness. Actual emissions vary by location, electricity mix, vehicle type, supply chain, product, and other factors. EcoTrack is not a certified carbon accounting tool.

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage and Blob APIs

## Possible future improvements

- User accounts and cloud sync
- Location-specific emission factors
- Charts comparing multiple months
- Downloadable monthly impact reports
- Goal suggestions based on activity history

---
Built as a portfolio project for learning frontend development and sustainability technology.
