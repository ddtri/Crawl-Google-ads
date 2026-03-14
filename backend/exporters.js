const fs = require('fs');
const path = require('path');
const { stringify } = require('csv-stringify/sync');

/**
 * Export data to CSV format
 * @param {Array} data - Array of business objects
 * @param {string} filename - Output filename
 * @returns {string} File path
 */
function exportToCSV(data, filename = 'results.csv') {
  try {
    const output = stringify(data, {
      header: true,
      columns: [
        'name',
        'address',
        'rating',
        'review_count',
        'category',
        'phone',
        'website',
        'latitude',
        'longitude',
        'cid',
        'google_maps_url'
      ]
    });

    const filepath = path.join(__dirname, '../exports', filename);
    ensureExportDir();
    fs.writeFileSync(filepath, output);
    
    console.log(`[Exporter] CSV exported to ${filepath}`);
    return filepath;
  } catch (error) {
    console.error('[Exporter] CSV export error:', error);
    throw error;
  }
}

/**
 * Export data to TXT format
 * @param {Array} data - Array of business objects
 * @param {string} filename - Output filename
 * @returns {string} File path
 */
function exportToTXT(data, filename = 'results.txt') {
  try {
    let content = '='.repeat(120) + '\n';
    content += 'GOOGLE MAPS BUSINESS LISTINGS\n';
    content += '='.repeat(120) + '\n\n';
    content += `Total Results: ${data.length}\n`;
    content += `Generated: ${new Date().toLocaleString()}\n`;
    content += '='.repeat(120) + '\n\n';

    data.forEach((business, index) => {
      content += `\n[${index + 1}] ${business.name}\n`;
      content += '-'.repeat(80) + '\n';
      content += `Address:        ${business.address || 'N/A'}\n`;
      content += `Category:       ${business.category || 'N/A'}\n`;
      content += `Rating:         ${business.rating || 'N/A'} (${business.review_count || 0} reviews)\n`;
      content += `Phone:          ${business.phone || 'N/A'}\n`;
      content += `Website:        ${business.website || 'N/A'}\n`;
      content += `Latitude:       ${business.latitude || 'N/A'}\n`;
      content += `Longitude:      ${business.longitude || 'N/A'}\n`;
      content += `CID:            ${business.cid || 'N/A'}\n`;
      content += `Maps URL:       ${business.google_maps_url || 'N/A'}\n`;
    });

    content += '\n' + '='.repeat(120) + '\n';
    content += 'End of Report\n';
    content += '='.repeat(120) + '\n';

    const filepath = path.join(__dirname, '../exports', filename);
    ensureExportDir();
    fs.writeFileSync(filepath, content);
    
    console.log(`[Exporter] TXT exported to ${filepath}`);
    return filepath;
  } catch (error) {
    console.error('[Exporter] TXT export error:', error);
    throw error;
  }
}

/**
 * Export data to JSON format
 * @param {Array} data - Array of business objects
 * @param {string} filename - Output filename
 * @returns {string} File path
 */
function exportToJSON(data, filename = 'results.json') {
  try {
    const output = {
      metadata: {
        total: data.length,
        generated: new Date().toISOString(),
        version: '1.0'
      },
      data: data
    };

    const filepath = path.join(__dirname, '../exports', filename);
    ensureExportDir();
    fs.writeFileSync(filepath, JSON.stringify(output, null, 2));
    
    console.log(`[Exporter] JSON exported to ${filepath}`);
    return filepath;
  } catch (error) {
    console.error('[Exporter] JSON export error:', error);
    throw error;
  }
}

/**
 * Ensure exports directory exists
 */
function ensureExportDir() {
  const exportDir = path.join(__dirname, '../exports');
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }
}

/**
 * Export to multiple formats
 * @param {Array} data - Array of business objects
 * @param {Array} formats - Array of format strings ('csv', 'txt', 'json')
 * @param {string} basename - Base filename without extension
 * @returns {Object} Object with format keys and file paths
 */
function exportAll(data, formats = ['csv', 'txt', 'json'], basename = 'results') {
  const results = {};

  if (formats.includes('csv')) {
    results.csv = exportToCSV(data, `${basename}.csv`);
  }
  if (formats.includes('txt')) {
    results.txt = exportToTXT(data, `${basename}.txt`);
  }
  if (formats.includes('json')) {
    results.json = exportToJSON(data, `${basename}.json`);
  }

  return results;
}

module.exports = {
  exportToCSV,
  exportToTXT,
  exportToJSON,
  exportAll,
  ensureExportDir
};