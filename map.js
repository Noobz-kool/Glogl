// GLOGL Map Utilities

// Initialize and configure the map
function initializeMap() {
    // Create map instance
    const map = L.map('map').setView([20, 0], 3);
    
    // Add tile layer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        minZoom: 2
    }).addTo(map);
    
    // Add scale control
    L.control.scale({imperial: false}).addTo(map);
    
    // Add custom controls
    addCustomControls(map);
    
    // Add initial popup
    addWelcomePopup(map);
    
    return map;
}

// Add custom controls to map
function addCustomControls(map) {
    // Add a custom control for instructions
    const instructionsControl = L.control({position: 'bottomleft'});
    
    instructionsControl.onAdd = function() {
        const div = L.DomUtil.create('div', 'map-instructions');
        div.innerHTML = `
            <div style="
                background: white;
                padding: 10px;
                border-radius: 5px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                font-size: 12px;
                max-width: 200px;
            ">
                <strong>How to use:</strong>
                <ul style="margin: 5px 0; padding-left: 15px;">
                    <li>Click anywhere on map</li>
                    <li>Discover random facts</li>
                    <li>Save interesting locations</li>
                </ul>
            </div>
        `;
        return div;
    };
    
    instructionsControl.addTo(map);
}

// Add welcome popup
function addWelcomePopup(map) {
    const welcomePopup = L.popup()
        .setLatLng([0, 0])
        .setContent(`
            <div style="text-align: center; padding: 10px;">
                <h3 style="margin-top: 0;">🌍 Welcome to GLOGL!</h3>
                <p>Click anywhere on Earth to discover amazing facts!</p>
                <p><small>Try clicking on oceans, cities, or remote islands!</small></p>
            </div>
        `);
    
    // Open popup after map loads
    setTimeout(() => {
        welcomePopup.openOn(map);
    }, 1000);
    
    // Close popup when map is clicked
    map.on('click', () => {
        map.closePopup(welcomePopup);
    });
}

// Add a custom marker with animation
function addAnimatedMarker(map, lat, lng, options = {}) {
    const marker = L.marker([lat, lng], {
        icon: L.divIcon({
            html: options.html || '<div class="custom-marker">📍</div>',
            iconSize: [30, 30],
            className: options.className || 'animated-marker'
        }),
        title: options.title || 'Discovered location'
    }).addTo(map);
    
    // Add pulse animation
    if (options.animate) {
        const el = marker.getElement();
        if (el) {
            el.style.animation = 'pulse 1s ease 3';
        }
    }
    
    return marker;
}

// Fit map to show all saved locations
function fitToSavedLocations(map) {
    const saved = JSON.parse(localStorage.getItem('glogl_saved_locations') || '[]');
    
    if (saved.length === 0) return;
    
    const bounds = L.latLngBounds(
        saved.map(loc => [loc.lat, loc.lng])
    );
    
    map.fitBounds(bounds, {padding: [50, 50]});
}

// Add a location pin with custom styling
function addLocationPin(map, lat, lng, label = '') {
    const pinIcon = L.divIcon({
        html: `
            <div style="
                position: relative;
                width: 24px;
                height: 24px;
                background: #e74c3c;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                box-shadow: 0 2px 5px rgba(0,0,0,0.3);
            ">
                <div style="
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%) rotate(45deg);
                    color: white;
                    font-weight: bold;
                    font-size: 12px;
                ">${label || '!'}</div>
            </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        className: 'custom-pin'
    });
    
    return L.marker([lat, lng], {icon: pinIcon}).addTo(map);
}

// Draw a circle around a location
function drawDiscoveryRadius(map, lat, lng, radiusKm = 100) {
    return L.circle([lat, lng], {
        color: '#3498db',
        fillColor: '#2980b9',
        fillOpacity: 0.1,
        radius: radiusKm * 1000
    }).addTo(map);
}

// Add style for map elements
function addMapStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .animated-marker {
            animation: bounce 0.5s ease;
        }
        
        @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
        }
        
        .custom-pin {
            animation: drop 0.3s ease;
        }
        
        @keyframes drop {
            0% { transform: translateY(-20px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
        }
        
        .map-instructions {
            font-family: Arial, sans-serif;
        }
        
        .leaflet-popup-content {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
    `;
    document.head.appendChild(style);
}

// Initialize map styles when document loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addMapStyles);
} else {
    addMapStyles();
}
