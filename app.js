// GLOGL Main Application Script
document.addEventListener('DOMContentLoaded', function() {
    // State variables
    let currentLat = null;
    let currentLng = null;
    let discoveries = 0;
    let score = 100;
    
    // DOM Elements
    const discoveriesEl = document.getElementById('discoveries');
    const scoreEl = document.getElementById('score');
    const locationNameEl = document.getElementById('location-name');
    const coordinatesEl = document.getElementById('coordinates');
    const factsListEl = document.getElementById('facts-list');
    const newFactsBtn = document.getElementById('new-facts-btn');
    const saveBtn = document.getElementById('save-btn');
    const shareBtn = document.getElementById('share-btn');
    const locateBtn = document.getElementById('locate-btn');
    const randomBtn = document.getElementById('random-btn');
    
    // Initialize map
    const map = initializeMap();
    let currentMarker = null;
    
    // Event Listeners
    map.on('click', onMapClick);
    newFactsBtn.addEventListener('click', generateNewFacts);
    saveBtn.addEventListener('click', saveLocation);
    shareBtn.addEventListener('click', shareLocation);
    locateBtn.addEventListener('click', locateUser);
    randomBtn.addEventListener('click', goToRandomLocation);
    
    // Update stats display
    function updateStats() {
        discoveriesEl.textContent = discoveries;
        scoreEl.textContent = score;
    }
    
    // Map click handler
    function onMapClick(e) {
        currentLat = e.latlng.lat;
        currentLng = e.latlng.lng;
        
        // Update coordinates display
        coordinatesEl.textContent = `Latitude: ${currentLat.toFixed(4)}, Longitude: ${currentLng.toFixed(4)}`;
        
        // Add or update marker
        if (currentMarker) {
            map.removeLayer(currentMarker);
        }
        
        currentMarker = L.marker([currentLat, currentLng], {
            icon: L.divIcon({
                html: '<i class="fas fa-map-pin" style="color: #e74c3c; font-size: 32px;"></i>',
                iconSize: [32, 32],
                className: 'pulse-marker'
            })
        }).addTo(map);
        
        // Get location name and facts
        getLocationName(currentLat, currentLng);
        generateFacts(currentLat, currentLng);
        
        // Enable buttons
        newFactsBtn.disabled = false;
        saveBtn.disabled = false;
        shareBtn.disabled = false;
        
        // Update stats
        discoveries++;
        score += 10;
        updateStats();
        
        // Add animation to marker
        currentMarker.getElement().style.animation = 'pulse 0.5s ease 3';
    }
    
    // Get location name using reverse geocoding
    function getLocationName(lat, lng) {
        // Using OpenStreetMap Nominatim API (free, no key needed)
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                let name = 'Unknown Location';
                
                if (data.address) {
                    if (data.address.city) {
                        name = data.address.city;
                        if (data.address.country) {
                            name += `, ${data.address.country}`;
                        }
                    } else if (data.address.town) {
                        name = data.address.town;
                        if (data.address.country) {
                            name += `, ${data.address.country}`;
                        }
                    } else if (data.address.village) {
                        name = data.address.village;
                        if (data.address.country) {
                            name += `, ${data.address.country}`;
                        }
                    } else if (data.address.country) {
                        name = data.address.country;
                    } else if (data.address.state) {
                        name = data.address.state;
                    }
                } else if (data.display_name) {
                    name = data.display_name.split(',')[0];
                }
                
                locationNameEl.textContent = name;
            })
            .catch(error => {
                console.log('Error fetching location name:', error);
                locationNameEl.textContent = `Location at ${lat.toFixed(2)}, ${lng.toFixed(2)}`;
            });
    }
    
    // Generate facts for location
    function generateFacts(lat, lng) {
        factsListEl.innerHTML = '';
        
        // Get 3 random facts
        const facts = getRandomFacts(lat, lng);
        
        facts.forEach((fact, index) => {
            const factEl = document.createElement('div');
            factEl.className = 'fact-item';
            factEl.innerHTML = `
                <span class="fact-icon">${getFactIcon(index)}</span>
                ${fact}
            `;
            factsListEl.appendChild(factEl);
        });
    }
    
    // Generate new facts for same location
    function generateNewFacts() {
        if (currentLat && currentLng) {
            score -= 5; // Cost for new facts
            updateStats();
            generateFacts(currentLat, currentLng);
        }
    }
    
    // Save current location
    function saveLocation() {
        const location = {
            lat: currentLat,
            lng: currentLng,
            name: locationNameEl.textContent,
            timestamp: new Date().toISOString()
        };
        
        // Save to localStorage
        const savedLocations = JSON.parse(localStorage.getItem('glogl_saved_locations') || '[]');
        savedLocations.push(location);
        localStorage.setItem('glogl_saved_locations', JSON.stringify(savedLocations));
        
        // Update UI
        saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        saveBtn.style.background = '#27ae60';
        score += 20;
        updateStats();
        
        setTimeout(() => {
            saveBtn.innerHTML = '<i class="far fa-bookmark"></i> Save Location';
            saveBtn.style.background = '';
        }, 2000);
    }
    
    // Share location
    function shareLocation() {
        const shareText = `🌍 I discovered "${locationNameEl.textContent}" on GLOGL! Check it out at ${currentLat}, ${currentLng}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'GLOGL Discovery',
                text: shareText,
                url: window.location.href
            });
        } else {
            // Fallback: Copy to clipboard
            navigator.clipboard.writeText(shareText).then(() => {
                shareBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                setTimeout(() => {
                    shareBtn.innerHTML = '<i class="fas fa-share-alt"></i> Share';
                }, 2000);
            });
        }
    }
    
    // Locate user
    function locateUser() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    
                    map.setView([lat, lng], 10);
                    
                    // Simulate click at user's location
                    onMapClick({latlng: {lat, lng}});
                },
                (error) => {
                    alert('Unable to get your location. Please enable location services.');
                }
            );
        } else {
            alert('Geolocation is not supported by your browser.');
        }
    }
    
    // Go to random location
    function goToRandomLocation() {
        // Generate random coordinates (avoiding poles)
        const lat = (Math.random() * 160) - 80; // -80 to 80
        const lng = (Math.random() * 360) - 180; // -180 to 180
        
        map.setView([lat, lng], Math.floor(Math.random() * 10) + 5);
        
        // Simulate click at random location
        setTimeout(() => {
            onMapClick({latlng: {lat, lng}});
        }, 500);
    }
    
    // Helper: Get icon for fact
    function getFactIcon(index) {
        const icons = ['🔍', '🌟', '📚', '🌡️', '👥', '🏛️', '🌋', '🌊', '🐾', '⏰'];
        return icons[index % icons.length];
    }
    
    // Initialize
    updateStats();
    
    // Add style for pulsing marker
    const style = document.createElement('style');
    style.textContent = `
        .pulse-marker {
            animation: pulse 2s infinite;
        }
    `;
    document.head.appendChild(style);
});
