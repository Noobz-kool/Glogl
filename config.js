// GLOGL Configuration

const GLOGL_CONFIG = {
    // GeoNames API

    GEONAMES_USERNAME: 'glogl',  : // Username

    // OpenWeatherMap API

    OPENWEATHER_API_KEY:
    '8409478e918785adffd48bf5d94dc809',
    
    // Map Settings
    MAP_TILE_PROVIDER: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    MAP_ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    
    // App Settings
    DEFAULT_ZOOM: 3,
    DEFAULT_CENTER: [20, 0],
    
    // Game Settings
    STARTING_SCORE: 100,
    FACT_GENERATION_COST: 5,
    DISCOVERY_REWARD: 10,
    SAVE_REWARD: 20,
    
    // Feature Toggles
    ENABLE_WEATHER_API: true,
    ENABLE_COUNTRY_API: true,
    ENABLE_TIMEZONE_API: false
};
