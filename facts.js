// GLOGL Facts Database and Generator

// Categories of facts with their generators
const FACT_GENERATORS = {
    geography: (lat, lng, data) => [
        `Located at ${lat.toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${lng.toFixed(2)}°${lng >= 0 ? 'E' : 'W'}`,
        `This is ${lat > 0 ? 'northern' : 'southern'} hemisphere`,
        `Approximately ${Math.round(distanceFromEquator(lat))} km from the equator`,
        `The sun ${isInDaylight(lat, lng) ? 'is currently shining' : 'is not currently shining'} here`,
        `This area experiences ${getSeason(lat)} right now`
    ],
    
    ocean: (lat, lng, data) => [
        'This ocean covers about 71% of Earth\'s surface',
        'The deepest point in any ocean is the Mariana Trench (10,994m)',
        'Ocean currents here flow at about 1-5 km/h',
        'Over 80% of the ocean is unmapped and unexplored',
        'The ocean produces over half of the world\'s oxygen'
    ],
    
    country: (lat, lng, data) => [
        data.country ? `This is ${data.country}` : 'A sovereign territory',
        data.population ? `Population: ~${formatNumber(data.population)}` : 'Home to many communities',
        data.capital ? `Capital: ${data.capital}` : 'Has important administrative centers',
        data.language ? `Official language: ${data.language}` : 'Multiple languages are spoken here',
        data.currency ? `Currency: ${data.currency}` : 'Uses various forms of currency'
    ],
    
    climate: (lat, lng, data) => [
        `Climate zone: ${getClimateZone(lat)}`,
        `Average temperature: ${getAverageTemp(lat)}°C`,
        `Typical rainfall: ${getRainfall(lat)} mm/year`,
        `This region experiences ${getSeasonalChanges(lat)} seasonal changes`,
        `Winds typically come from the ${getPrevailingWind(lat)}`
    ],
    
    fun: (lat, lng, data) => [
        'This location has been photographed from space!',
        'If you dig straight down, you\'d emerge in the ocean on the other side',
        'The magnetic north pole is slowly moving toward this location',
        'This spot rotates at about 1,670 km/h due to Earth\'s rotation',
        'Satellites pass over this location about 15 times per day'
    ],
    
    history: (lat, lng, data) => [
        'Ancient civilizations may have passed through here',
        'This area was formed millions of years ago by tectonic shifts',
        'Explorers have documented this region for centuries',
        'The coordinates here were first calculated in the 18th century',
        'This location appears on maps dating back hundreds of years'
    ]
};

// Get random facts for a location
function getRandomFacts(lat, lng, count = 3) {
    const facts = [];
    const categories = Object.keys(FACT_GENERATORS);
    
    // Get mock data for this location
    const mockData = getMockLocationData(lat, lng);
    
    // Always include a geography fact
    const geoFacts = FACT_GENERATORS.geography(lat, lng, mockData);
    facts.push(getRandomElement(geoFacts));
    
    // Determine additional fact types based on location
    let additionalCategories = [];
    
    if (isOcean(lat, lng)) {
        additionalCategories.push('ocean');
    } else {
        additionalCategories.push('country', 'climate');
    }
    
    additionalCategories.push('fun', 'history');
    
    // Shuffle and get remaining facts
    shuffleArray(additionalCategories);
    
    for (let i = 0; i < count - 1 && i < additionalCategories.length; i++) {
        const category = additionalCategories[i];
        const categoryFacts = FACT_GENERATORS[category](lat, lng, mockData);
        facts.push(getRandomElement(categoryFacts));
    }
    
    return facts;
}

// Check if location is in ocean
function isOcean(lat, lng) {
    // Simple check: if no landmass in approximate area
    // In real app, you'd use a proper land/sea dataset
    const oceanCoordinates = [
        {lat: 0, lng: -160, radius: 5000},  // Pacific
        {lat: 25, lng: -40, radius: 3000},  // Atlantic
        {lat: -50, lng: 90, radius: 4000}   // Indian
    ];
    
    for (const ocean of oceanCoordinates) {
        const distance = getDistance(lat, lng, ocean.lat, ocean.lng);
        if (distance < ocean.radius) {
            return true;
        }
    }
    
    return false;
}

// Get mock data for a location
function getMockLocationData(lat, lng) {
    // Mock data - in real app, fetch from APIs
    const countries = [
        {name: 'United States', capital: 'Washington D.C.', population: 331000000, language: 'English', currency: 'USD'},
        {name: 'India', capital: 'New Delhi', population: 1380000000, language: 'Hindi', currency: 'INR'},
        {name: 'Brazil', capital: 'Brasília', population: 213000000, language: 'Portuguese', currency: 'BRL'},
        {name: 'Japan', capital: 'Tokyo', population: 125000000, language: 'Japanese', currency: 'JPY'},
        {name: 'Germany', capital: 'Berlin', population: 83000000, language: 'German', currency: 'EUR'}
    ];
    
    const randomCountry = getRandomElement(countries);
    
    return {
        country: Math.random() > 0.3 ? randomCountry.name : null,
        capital: Math.random() > 0.4 ? randomCountry.capital : null,
        population: Math.random() > 0.5 ? randomCountry.population + Math.floor(Math.random() * 1000000) : null,
        language: Math.random() > 0.6 ? randomCountry.language : null,
        currency: Math.random() > 0.7 ? randomCountry.currency : null
    };
}

// Helper: Get climate zone based on latitude
function getClimateZone(lat) {
    const absLat = Math.abs(lat);
    if (absLat < 23.5) return 'Tropical';
    if (absLat < 35) return 'Subtropical';
    if (absLat < 50) return 'Temperate';
    if (absLat < 66.5) return 'Subarctic';
    return 'Arctic/Antarctic';
}

// Helper: Get season based on latitude and current date
function getSeason(lat) {
    const now = new Date();
    const month = now.getMonth() + 1;
    
    if (lat > 0) { // Northern hemisphere
        if (month >= 3 && month <= 5) return 'spring';
        if (month >= 6 && month <= 8) return 'summer';
        if (month >= 9 && month <= 11) return 'autumn';
        return 'winter';
    } else { // Southern hemisphere
        if (month >= 3 && month <= 5) return 'autumn';
        if (month >= 6 && month <= 8) return 'winter';
        if (month >= 9 && month <= 11) return 'spring';
        return 'summer';
    }
}

// Helper: Distance from equator in km
function distanceFromEquator(lat) {
    return (lat / 90) * 10000; // Approximate
}

// Helper: Check if location is in daylight
function isInDaylight(lat, lng) {
    const now = new Date();
    const utcHours = now.getUTCHours();
    const localHour = (utcHours + (lng / 15)) % 24;
    return localHour >= 6 && localHour <= 18;
}

// Helper: Get average temperature based on latitude
function getAverageTemp(lat) {
    const absLat = Math.abs(lat);
    const baseTemp = 30 - (absLat * 0.5);
    return Math.round(baseTemp + (Math.random() * 10 - 5));
}

// Helper: Get rainfall based on latitude
function getRainfall(lat) {
    const absLat = Math.abs(lat);
    if (absLat < 10) return 2000 + Math.random() * 1000;
    if (absLat < 30) return 500 + Math.random() * 500;
    if (absLat < 50) return 800 + Math.random() * 700;
    return 300 + Math.random() * 400;
}

// Helper: Get seasonal change description
function getSeasonalChanges(lat) {
    const absLat = Math.abs(lat);
    if (absLat < 10) return 'minimal';
    if (absLat < 30) return 'moderate';
    if (absLat < 50) return 'significant';
    return 'extreme';
}

// Helper: Get prevailing wind direction
function getPrevailingWind(lat) {
    if (lat > 30) return 'west';
    if (lat > 0) return 'east';
    if (lat > -30) return 'east';
    return 'west';
}

// Helper: Calculate distance between two coordinates
function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Helper: Format large numbers
function formatNumber(num) {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + ' billion';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + ' million';
    if (num >= 1000) return (num / 1000).toFixed(1) + ' thousand';
    return num.toString();
}

// Helper: Get random element from array
function getRandomElement(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Helper: Shuffle array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
