# Sounny GPS 🛰️

**A professional-grade, browser-based GPS "Heads-Up Display" for field data collection.**

Designed for direct use on mobile devices, Sounny GPS simulates the aesthetic and functionality of a dedicated handheld GPS unit (e.g., Garmin, Trimble) using modern Web Geolocation APIs.

![Sounny GPS](https://via.placeholder.com/800x400?text=Sounny+GPS+Screenshot+Placeholder)
_(Note: Replace this with a real screenshot after deployment)_

## 🎯 Purpose

This tool was built to demonstrate **WebGIS capabilities** and **Science-Policy interfaces**. It allows students and researchers to visualize raw GNSS data (Latitude, Longitude, Altitude, Accuracy) in real-time without needing expensive, proprietary hardware.

## ✨ Features

- **Tactical "Dark Mode" UI**: High-contrast, neon-green-on-black design for visibility in all lighting conditions.
- **Real-Time Data**:
  - **Coordinates**: 6-decimal precision for high accuracy.
  - **Speedometer**: Converts raw m/s to km/h.
  - **Compass Ring**: Rotates based on device heading.
  - **Altitude**: Z-value display.
- **Moving Map Mode**:
  - Live tracking on OpenStreetMap (Dark Mode).
  - Visualizes position error with accuracy circles.
- **Smart Signal Analysis**:
  - Infers signal source (Satellite vs. Cell Tower) based on accuracy metrics.
  - Visual signal bars and color-coded status indicators.
- **Installable App (PWA)**:
  - Supports "Add to Home Screen" on Android and iOS.
  - Works offline via Service Worker caching.
- **Zero Install**: Runs entirely in the browser using HTML5, CSS3, and Vanilla JS.

## 🚀 How to Use

1.  **Deployment**:
    - This app must be hosted on an **HTTPS** server (e.g., GitHub Pages) for the Geolocation API to function on mobile devices.
    - Go to your repository settings -> **Pages** -> Set source to `main` branch.
    - Open the provided URL on your smartphone.
2.  **Permissions**:
    - When prompted, allow access to **Location** permissions.
    - For best results, ensure your phone's GPS is enabled (High Accuracy mode).
3.  **Map Mode**:
    - Tap the **[ VIEW: HUD ]** button to toggle between the Compass Dashboard and the Moving Map.

## 🛠️ Tech Stack

- **Core**: HTML5, CSS3, JavaScript (ES6+)
- **Map**: Leaflet.js with OpenStreetMap Tiles.
- **APIs**: `navigator.geolocation`, Battery Status API, Service Worker.

## 📝 License

This project is open for educational and research use.
_Made with ❤️ by Dr. Sounny & The Antigravity Team_
