document.addEventListener("DOMContentLoaded", () => {
  // --- BOOT SEQUENCE ---
  setTimeout(() => {
    document.getElementById("boot-screen").style.opacity = "0";
    setTimeout(() => {
      document.getElementById("boot-screen").classList.add("hidden");
      document.getElementById("hud-interface").classList.remove("hidden");
      initializeGPS();
    }, 500);
  }, 2500); // 2.5s simulated boot time

  // --- CLOCK ---
  setInterval(() => {
    const now = new Date();
    document.getElementById("clock").innerText =
      now.toLocaleTimeString("en-GB");
  }, 1000);

  // --- BATTERY MANAGER (If supported) ---
  if ("getBattery" in navigator) {
    navigator.getBattery().then(function (battery) {
      updateBattery(battery.level);
      battery.addEventListener("levelchange", function () {
        updateBattery(battery.level);
      });
    });
  } else {
    // Fallback static battery
    updateBattery(0.85);
  }
});

function updateBattery(level) {
  const batLevelDiv = document.querySelector(".bat-level");
  batLevelDiv.style.width = level * 100 + "%";
  if (level < 0.2) batLevelDiv.style.background = "#ffab00"; // Amber warning
}

// --- GPS LOGIC ---
function initializeGPS() {
  const statusDiv = document.querySelector(".gps-status");

  if (!navigator.geolocation) {
    statusDiv.innerText = "NO SENSOR";
    alert("Geolocation not supported by this browser.");
    return;
  }

  const options = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0,
  };

  const watchId = navigator.geolocation.watchPosition(success, error, options);
}

function success(pos) {
  const crd = pos.coords;

  // UPDATE STATUS
  const statusDiv = document.querySelector(".gps-status");
  statusDiv.style.color = "#00ff41"; // Green
  statusDiv.innerText = "LOCKED";

  // UPDATE COORDINATES
  document.getElementById("lat-val").innerText = crd.latitude.toFixed(6);
  document.getElementById("lon-val").innerText = crd.longitude.toFixed(6);

  // UPDATE ALTITUDE
  const alt = crd.altitude !== null ? crd.altitude.toFixed(1) : "---";
  document.getElementById("alt-val").innerText = alt;

  // UPDATE SPEED
  // Speed is in m/s, convert to km/h (x 3.6)
  const speedKmh = crd.speed !== null ? (crd.speed * 3.6).toFixed(1) : "0.0";
  document.getElementById("speed-val").innerText = speedKmh;

  // UPDATE HEADING (COMPASS)
  if (crd.heading !== null && !isNaN(crd.heading)) {
    document.getElementById("compass-arrow").style.transform =
      `rotate(${crd.heading}deg)`;
    // Also rotate the ring opposite to keep user "forward" (optional, but fixed ring usually better for simple HUD)
    // Let's rotate the arrow to point North relative to device?
    // Standard Compass: Device Heading is 0deg (North).
    // If heading is 90 (East), Arrow should point East?
    // Actually for a HUD, usually the Ring Rotates so "North" is at the correct bearing.
    // Let's rotate the RING so N points to North.
    // If I am facing 90deg (East), North is -90deg (to my left).
    const ringRotation = -crd.heading;
    document.querySelector(".compass-ring").style.transform =
      `rotate(${ringRotation}deg)`;
    // Keep arrow pointing UP (User's direction)
    document.getElementById("compass-arrow").style.transform = `rotate(0deg)`;
  }

  // UPDATE ACCURACY & SIGNAL BARS
  const acc = crd.accuracy; // meters
  document.getElementById("acc-val").innerText = Math.round(acc);

  updateSignalVisuals(acc);
}

function updateSignalVisuals(accuracy) {
  const bars = document.querySelectorAll(".bar");
  const sourceDiv = document.getElementById("source-type");

  // Reset bars
  bars.forEach((b) => b.classList.remove("active"));

  // Logic:
  // < 10m: Excellent (4 bars, Satellite)
  // < 30m: Good (3 bars, GPS/Mixed)
  // < 100m: Fair (2 bars, WiFi)
  // > 100m: Poor (1 bar, Cell)

  if (accuracy <= 10) {
    bars[0].classList.add("active");
    bars[1].classList.add("active");
    bars[2].classList.add("active");
    bars[3].classList.add("active");
    sourceDiv.innerText = "GNSS (SATELLITE)";
    sourceDiv.style.color = "#00ff41";
  } else if (accuracy <= 30) {
    bars[0].classList.add("active");
    bars[1].classList.add("active");
    bars[2].classList.add("active");
    sourceDiv.innerText = "GPS/A-GPS";
    sourceDiv.style.color = "#ccff00";
  } else if (accuracy <= 100) {
    bars[0].classList.add("active");
    bars[1].classList.add("active");
    sourceDiv.innerText = "WIFI/CELL";
    sourceDiv.style.color = "#ffab00";
  } else {
    bars[0].classList.add("active");
    sourceDiv.innerText = "CELLULAR (WEAK)";
    sourceDiv.style.color = "#ff0000";
  }
}

function error(err) {
  const statusDiv = document.querySelector(".gps-status");
  statusDiv.style.color = "#ff0000";

  if (err.code === 1) {
    // PERMISSION_DENIED
    statusDiv.innerText = "DENIED";
    alert("Please allow location access to use the HUD.");
  } else if (err.code === 2) {
    // POSITION_UNAVAILABLE
    statusDiv.innerText = "NO SIGNAL";
  } else {
    statusDiv.innerText = "ERROR";
  }
  console.warn("ERROR(" + err.code + "): " + err.message);
}
