// Configuration settings for Google Maps Scraper

module.exports = {
  // Server configuration
  server: {
    port: process.env.PORT || 3000,
    host: process.env.HOST || 'localhost'
  },

  // Puppeteer configuration
  puppeteer: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--single-process'
    ],
    timeout: 30000
  },

  // Scraping configuration
  scraping: {
    defaultLimit: 1000,
    maxLimit: 5000,
    scrollDelay: 1000, // milliseconds between scrolls
    scrollPauseTime: 500, // time to wait for content to load
    retryAttempts: 3,
    retryDelay: 2000 // milliseconds between retries
  },

  // Export configuration
  export: {
    formats: ['csv', 'txt', 'json'],
    outputDir: './exports'
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info'
  }
};