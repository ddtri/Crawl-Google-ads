const puppeteer = require('puppeteer');
const config = require('./config');

class GoogleMapsScraper {
  constructor() {
    this.browser = null;
    this.page = null;
    this.results = new Map(); // Using Map for deduplication by CID
  }

  /**
   * Initialize browser and page
   */
  async initialize() {
    try {
      this.browser = await puppeteer.launch(config.puppeteer);
      this.page = await this.browser.newPage();
      this.page.setDefaultNavigationTimeout(config.puppeteer.timeout);
      this.page.setDefaultTimeout(config.puppeteer.timeout);
      console.log('[Scraper] Browser initialized');
    } catch (error) {
      console.error('[Scraper] Failed to initialize browser:', error);
      throw error;
    }
  }

  /**
   * Close browser
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('[Scraper] Browser closed');
    }
  }

  /**
   * Main scraping function
   * @param {string} keyword - Search keyword (e.g., "cafe")
   * @param {string} location - Location (e.g., "Ho Chi Minh, Vietnam")
   * @param {number} limit - Maximum number of results
   * @param {function} onProgress - Callback function for progress updates
   * @returns {Array} Array of business objects
   */
  async scrape(keyword, location, limit = 1000, onProgress = null) {
    try {
      const searchQuery = `${keyword} in ${location}`;
      console.log(`[Scraper] Starting scrape: \