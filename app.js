document.addEventListener('DOMContentLoaded', () => {
    
    // --- PWA INSTALLATION LOGIC ---
    let deferredPrompt;
    const installBtn = document.getElementById('install-btn');

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.classList.remove('hidden');
    });

    installBtn.addEventListener('click', (e) => {
        installBtn.classList.add('hidden');
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                deferredPrompt = null;
            });
        }
    });

    // --- VIEW TOGGLE LOGIC (HUD vs MAP) ---
    const modeBtn = document.getElementById('mode-btn');
    const hudView = document.getElementById('hud-interface');
    const mapView = document.getElementById('map-interface');
    let isMapMode = false;
    let mapInitialized = false;
    let map = null;
    let userMarker = null;
    let accuracyCircle = null;
    
    // Store the last known position so we can use it when map is initialized
    let lastKnownPosition = null;
    let lastKnownAccuracy = null;

    modeBtn.addEventListener('click', () => {
        isMapMode = !isMapMode;
        if (isMapMode) {
            hudView.classList.add('hidden');
            mapView.classList.remove('hidden');
            modeBtn.innerText = "[ VIEW: MAP ]";
            
            // Fix Leaflet resize bug when showing a hidden map
            if (!mapInitialized) {
                initMap();
                mapInitialized = true;
            } else {
                map.invalidateSize();
            }
        } else {
            hudView.classList.remove('hidden');
            mapView.classList.add('hidden');
            modeBtn.innerText = "[ VIEW: HUD ]";
        }
    });

    // --- MAP INITIALIZATION ---
    function initMap() {
        // Default to 0,0 until GPS lock
        map = L.map('map-frame', {
            zoomControl: false,
            attributionControl: false
        }).setView([0, 0], 2);

        // Add OSM Tile Layer (Dark Mode handled by CSS)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
        }).addTo(map);
        
        // If we already have a GPS lock, create the marker immediately
        if (lastKnownPosition) {
            createOrUpdateMapMarker(lastKnownPosition, lastKnownAccuracy);
            map.setView(lastKnownPosition, 16);
        }
    }
    
    // --- Helper function to create/update map elements ---
    function createOrUpdateMapMarker(latLng, accuracy) {
        if (!map) return;
        
        // USER MARKER
        if (!userMarker) {
            userMarker = L.circleMarker(latLng, {
                color: '#00ff41',
                fillColor: '#00ff41',
                fillOpacity: 1,
                radius: 8
            }).addTo(map);
        } else {
            userMarker.setLatLng(latLng);
        }

        // ACCURACY CIRCLE
        if (!accuracyCircle) {
            accuracyCircle = L.circle(latLng, {
                radius: accuracy,
                color: '#00ff41',
                fillColor: '#00ff41',
                fillOpacity: 0.15,
                weight: 2
            }).addTo(map);
        } else {
            accuracyCircle.setLatLng(latLng);
            accuracyCircle.setRadius(accuracy);
        }
    }

    // --- BOOT SEQUENCE ---
    setTimeout(() => {
        document.getElementById('boot-screen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('boot-screen').classList.add('hidden');
            
            // Show Shared Elements
            document.getElementById('header-bar').classList.remove('hidden');
            document.getElementById('hud-interface').classList.remove('hidden');
            document.getElementById('data-container').classList.remove('hidden');
            
            initializeGPS();
        }, 500);
    }, 2500);

    // --- CLOCK ---
    setInterval(() => {
        document.getElementById('clock').innerText = new Date().toLocaleTimeString('en-GB');
    }, 1000);

    // --- BATTERY ---
    if ('getBattery' in navigator) {
        navigator.getBattery().then(function(battery) {
            updateBattery(battery.level);
            battery.addEventListener('levelchange', function() { updateBattery(battery.level); });
        });
    } else {
        updateBattery(0.85);
    }

    // --- GPS LOGIC ---
    function initializeGPS() {
        const statusDiv = document.querySelector('.gps-status');

        if (!navigator.geolocation) {
            statusDiv.innerText = "NO SENSOR";
            alert("Geolocation not supported.");
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        };

        navigator.geolocation.watchPosition(success, error, options);

        function success(pos) {
            const crd = pos.coords;

            // UPDATE STATUS
            statusDiv.style.color = '#00ff41'; 
            statusDiv.innerText = "LOCKED";

            // UPDATE DATA GRID
            document.getElementById('lat-val').innerText = crd.latitude.toFixed(6);
            document.getElementById('lon-val').innerText = crd.longitude.toFixed(6);
            document.getElementById('alt-val').innerText = crd.altitude !== null ? crd.altitude.toFixed(1) : "---";
            const speedKmh = crd.speed !== null ? (crd.speed * 3.6).toFixed(1) : "0.0";
            document.getElementById('speed-val').innerText = speedKmh;
            
            // HEADING
            if (crd.heading !== null && !isNaN(crd.heading)) {
                const ringRotation = -crd.heading;
                document.querySelector('.compass-ring').style.transform = `rotate(${ringRotation}deg)`;
                document.getElementById('compass-arrow').style.transform = `rotate(0deg)`;
            }

            // ACCURACY
            const acc = crd.accuracy;
            document.getElementById('acc-val').innerText = Math.round(acc);
            updateSignalVisuals(acc);

            // STORE LAST KNOWN POSITION (for when map is initialized later)
            const latLng = [crd.latitude, crd.longitude];
            lastKnownPosition = latLng;
            lastKnownAccuracy = acc;

            // UPDATE MAP (If Initialized)
            if (mapInitialized && map) {
                createOrUpdateMapMarker(latLng, acc);
            }
        }

        function error(err) {
            statusDiv.style.color = '#ff0000';
            if (err.code === 1) statusDiv.innerText = "DENIED";
            else if (err.code === 2) statusDiv.innerText = "NO SIGNAL";
            else statusDiv.innerText = "ERROR";
        }
    }
});

function updateBattery(level) {
    const batLevelDiv = document.querySelector('.bat-level');
    batLevelDiv.style.width = (level * 100) + '%';
    if(level < 0.2) batLevelDiv.style.background = '#ffab00';
}

function updateSignalVisuals(accuracy) {
    const bars = document.querySelectorAll('.bar');
    const sourceDiv = document.getElementById('source-type');
    bars.forEach(b => b.classList.remove('active'));

    if (accuracy <= 10) {
        bars.forEach(b => b.classList.add('active'));
        sourceDiv.innerText = "GNSS (SATELLITE)";
        sourceDiv.style.color = "#00ff41";
    } else if (accuracy <= 30) {
        bars[0].classList.add('active'); bars[1].classList.add('active'); bars[2].classList.add('active');
        sourceDiv.innerText = "GPS/A-GPS";
        sourceDiv.style.color = "#ccff00";
    } else if (accuracy <= 100) {
        bars[0].classList.add('active'); bars[1].classList.add('active');
        sourceDiv.innerText = "WIFI/CELL";
        sourceDiv.style.color = "#ffab00";
    } else {
        bars[0].classList.add('active');
        sourceDiv.innerText = "CELLULAR (WEAK)";
        sourceDiv.style.color = "#ff0000";
    }
}
