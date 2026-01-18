# Future Development & Agents Context 🤖

This file tracks the roadmap, active tasks, and context for future AI agents working on the Sounny GPS project.

## 🧠 Project Context

- **Goal**: Create a web-based replacement for handheld GPS units for field geography/WebGIS education.
- **Design Philosophy**: "Tactical", "Professional", "Sci-Fi", "Dark Mode". No "toy" aesthetics.
- **Core Constraint**: Must run in a standard mobile web browser (Chrome/Safari) without native app wrappers.

## 📋 Roadmap & Backlog

### Phase 1: Core Functionality (✅ Completed)

- [x] Basic Geolocation implementation (Lat/Long/Alt/Acc).
- [x] "Tactical" UI/UX design (CSS Dark Mode).
- [x] Signal Source inference logic.
- [x] Speed and Heading display.

### Phase 2: Advanced Visualization (🚧 In Progress)

- [ ] **Satellite Sky Plot**: Implement a visual "radar" view showing actual satellite positions overhead.
  - _Tech_: Requires integrating TLE (Two-Line Element) data and a library like `satellite.js`.
  - _Data Source_: CelesTrak or similar open API.
- [x] **Moving Map**: Add a small, toggleable map view (Leaflet.js) to show the user's breadcrumb trail.
- [ ] **Data Export**: Button to download the session's GPX or KML track log for use in ArcGIS/QGIS.

### Phase 3: Offline & Robustness

- [x] **PWA (Progressive Web App)**: Add a `manifest.json` and Service Worker so the app can be "installed" to the home screen and work offline.
- [ ] **Compass Calibration**: Add a UI helper to instruct users to figure-8 calibrate their phones if heading is stuck.

## 🐛 Known Issues / Limitations

1.  **HTTPS Requirement**: The Geolocation API is blocked on non-secure contexts (http://). Local testing requires `localhost` or SSL forwarding.
2.  **Heading Jitter**: The `heading` property in standard Geolocation API can be erratic when stationary.
    - _Possible Fix_: Implement a low-pass filter or threshold (only update heading if speed > 2 km/h).
3.  **iOS Battery API**: The Battery Status API is not supported on Safari/iOS. The UI currently falls back to a static level.
4.  **Leaflet Gray Map**: If the map container is hidden during initialization, it may appear gray when revealed.
    - _Fix Implemented_: The `map.invalidateSize()` is called when the toggle button is pressed to fix this.

## 💡 Notes for Future Agents

- When adding the Sky Plot, remember that browser-based TLE calculation can be CPU intensive. Optimize for mobile.
- Maintain the generic "index.html" structure for easy GitHub Pages deployment.
- **Tone**: Keep the UI text "system-like" (e.g., "ACQUIRING...", "SIGNAL LOCK", "TERMINATING").
