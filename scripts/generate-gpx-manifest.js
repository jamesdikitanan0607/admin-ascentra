const fs = require('fs');
const path = require('path');

const GPX_DIR = path.join(__dirname, '../public/gpx');
const OUTPUT_FILE = path.join(__dirname, '../src/assets-map.json');

// Helper to normalize names for matching
const normalize = (name) => name.toLowerCase().replace(/mt\.?\s/g, 'mount ').replace(/-/g, ' ').trim();

// Existing map to preserve images
let existingMap = {};
if (fs.existsSync(OUTPUT_FILE)) {
    let content = fs.readFileSync(OUTPUT_FILE, 'utf8');
    // Strip BOM if present
    if (content.charCodeAt(0) === 0xFEFF) {
        content = content.slice(1);
    }
    existingMap = JSON.parse(content);
}

const newMap = { ...existingMap };

function getGpxFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(getGpxFiles(file));
        } else {
            if (path.extname(file).toLowerCase() === '.gpx') {
                results.push(file);
            }
        }
    });
    return results;
}

try {
    const allGpxFiles = getGpxFiles(GPX_DIR);

    // Group by parent folder name (which should be the spot name)
    const filesBySpot = {};

    allGpxFiles.forEach(absolutePath => {
        const relativePath = path.relative(path.join(__dirname, '../public'), absolutePath).replace(/\\/g, '/');
        const parentDir = path.dirname(relativePath).split('/').pop(); // Get the immediate parent folder name

        // Also try to match with the spot name from the file path if the structure is flat, 
        // but here we assume /gpx/Spot Name/file.gpx

        if (!filesBySpot[parentDir]) {
            filesBySpot[parentDir] = [];
        }
        filesBySpot[parentDir].push('/' + relativePath);
    });

    // Now update the map
    // We iterate through the keys in the existing map to find matches, 
    // AND we also add new entries for found folders if they don't exist (optional, but good for discovery)

    // 1. Update existing keys
    Object.keys(newMap).forEach(key => {
        const normalizedKey = normalize(key);

        // Find a matching group in filesBySpot
        const match = Object.keys(filesBySpot).find(spotName => normalize(spotName) === normalizedKey);

        if (match) {
            const files = filesBySpot[match];
            newMap[key].gpxFiles = files;
            newMap[key].gpx = files[0]; // Default to first file
            console.log(`Updated ${key}: Found ${files.length} GPX files.`);
        } else {
            // Try to find if there's a file directly named after the spot? 
            // For now, if no match, leave as is (or set to null if we want to be strict)
            if (!newMap[key].gpxFiles) {
                newMap[key].gpxFiles = [];
            }
        }
    });

    // 2. Add new keys from folders that didn't match existing keys (Optional, maybe for new spots)
    Object.keys(filesBySpot).forEach(spotName => {
        const normalizedSpotName = normalize(spotName);
        const existingKey = Object.keys(newMap).find(k => normalize(k) === normalizedSpotName);

        if (!existingKey) {
            console.log(`New spot found from folder: ${spotName}`);
            newMap[spotName] = {
                image: null, // Placeholder
                gpx: filesBySpot[spotName][0],
                gpxFiles: filesBySpot[spotName]
            };
        }
    });

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(newMap, null, 4));
    console.log('assets-map.json updated successfully.');

} catch (err) {
    console.error('Error generating manifest:', err);
}
