const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const GoogleMapsScraper = require('./scraper');
const { exportAll } = require('./exporters');

const app = express();
let scraper = null;
let scrapingInProgress = false;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

/**
 * GET /
 * Serve the main dashboard
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

/**
 * POST /api/scrape
 * Start scraping Google Maps
 * Body: { keyword, location, limit }
 */
app.post('/api/scrape', async (req, res) => {
  const { keyword, location, limit = 1000 } = req.body;

  // Validation
  if (!keyword || !location) {
    return res.status(400).json({
      success: false,
      message: 'Keyword and location are required'
    });
  }

  if (scrapingInProgress) {
    return res.status(400).json({
      success: false,
      message: 'Scraping already in progress'
    });
  }

  try {
    scrapingInProgress = true;

    // Initialize scraper
    scraper = new GoogleMapsScraper();
    await scraper.initialize();

    // Start scraping with progress updates
    const results = await scraper.scrape(
      keyword,
      location,
      Math.min(limit, config.scraping.maxLimit),
      (progress) => {
        console.log(`Progress: ${progress.current}/${progress.target} (${progress.percentage.toFixed(1)}%)`);
      }
    );

    // Close browser
    await scraper.close();

    scrapingInProgress = false;

    res.json({
      success: true,
      message: 'Scraping completed successfully',
      data: results,
      count: results.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Server] Scraping error:', error);
    
    // Close browser on error
    if (scraper) {
      await scraper.close();
    }
    
    scrapingInProgress = false;

    res.status(500).json({
      success: false,
      message: 'Scraping failed',
      error: error.message
    });
  }
});

/**
 * POST /api/export
 * Export results to specified format
 * Body: { data, format, filename }
 */
app.post('/api/export', (req, res) => {
  try {
    const { data, format = 'csv', filename = 'results' } = req.body;

    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        success: false,
        message: 'Data array is required'
      });
    }

    const validFormats = ['csv', 'txt', 'json'];
    if (!validFormats.includes(format.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid format. Must be one of: ${validFormats.join(', ')}`
      });
    }

    const timestamp = new Date().toISOString().split('T')[0];
    const outputFilename = `${filename}-${timestamp}`;
    
    const results = exportAll(data, [format.toLowerCase()], outputFilename);
    
    res.json({
      success: true,
      message: 'Export completed successfully',
      format: format.toLowerCase(),
      filepath: results[format.toLowerCase()],
      count: data.length
    });
  } catch (error) {
    console.error('[Server] Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Export failed',
      error: error.message
    });
  }
});

/**
 * GET /api/status
 * Get current scraping status
 */
app.get('/api/status', (req, res) => {
  res.json({
    scraping_in_progress: scrapingInProgress,
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /api/stop
 * Stop ongoing scraping (if implemented with cancellation token)
 */
app.post('/api/stop', (req, res) => {
  if (scrapingInProgress && scraper) {
    // Note: Proper implementation would use cancellation tokens
    scrapingInProgress = false;
    scraper.close().catch(err => console.error('[Server] Error closing scraper:', err));
    
    res.json({
      success: true,
      message: 'Scraping stopped'
    });
  } else {
    res.json({
      success: false,
      message: 'No scraping in progress'
    });
  }
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Start server
const PORT = config.server.port;
app.listen(PORT, config.server.host, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║  Google Maps Business Listings Scraper                        ║
║  Server running at: http://${config.server.host}:${PORT}                   ║
║  Open your browser and navigate to http://localhost:${PORT}  ║
╚══════════════════════════════════════════════════════════════╝
  `);
});
