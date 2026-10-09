/**
 * Convert TypeScript icon files to consolidated JSON format
 * Purpose: Reduce 13,847 TS files → 4 JSON files to prevent ng-packagr overload
 */

const fs = require('fs');
const path = require('path');

const COLLECTIONS_DIR = path.resolve(__dirname, '../projects/olkit/src/lib/icon/collections');
const COLLECTIONS = ['solar', 'mynaui', 'lucide', 'olkit'];

/**
 * Parse a TypeScript icon file to extract the SVG string
 * @param {string} filePath - Path to the .ts file
 * @returns {string|null} - The SVG string or null if parsing failed
 */
function parseIconFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Match: export const ICON_NAME = `<svg...>...</svg>`;
    const match = content.match(/export\s+const\s+\w+\s*=\s*`([^`]+)`/);
    
    if (match && match[1]) {
      return match[1].trim();
    }
    
    console.warn(`⚠️  Could not parse: ${path.basename(filePath)}`);
    return null;
  } catch (error) {
    console.error(`❌ Error reading ${filePath}:`, error.message);
    return null;
  }
}

/**
 * Get icon name from file path
 * solar/add_bold.ts → add_bold
 * @param {string} filePath
 * @returns {string}
 */
function getIconName(filePath) {
  return path.basename(filePath, '.ts');
}

/**
 * Convert a collection folder to JSON
 * @param {string} collectionName - e.g., 'solar', 'mynaui'
 * @param {boolean} dryRun - If true, only count files without writing
 * @returns {Object} - Stats about the conversion
 */
function convertCollectionToJson(collectionName, dryRun = false) {
  const collectionDir = path.join(COLLECTIONS_DIR, collectionName);
  const outputPath = path.join(COLLECTIONS_DIR, `${collectionName}.json`);
  
  if (!fs.existsSync(collectionDir)) {
    console.warn(`⚠️  Collection directory not found: ${collectionDir}`);
    return { total: 0, success: 0, failed: 0 };
  }
  
  console.log(`\n📦 Processing ${collectionName}...`);
  
  const files = fs.readdirSync(collectionDir)
    .filter(f => f.endsWith('.ts') && f !== 'index.ts');
  
  if (files.length === 0) {
    console.warn(`⚠️  No TypeScript files found in ${collectionName}`);
    return { total: 0, success: 0, failed: 0 };
  }
  
  const icons = {};
  let successCount = 0;
  let failedCount = 0;
  
  for (const file of files) {
    const filePath = path.join(collectionDir, file);
    const iconName = getIconName(filePath);
    const svgContent = parseIconFile(filePath);
    
    if (svgContent) {
      icons[iconName] = svgContent;
      successCount++;
    } else {
      failedCount++;
    }
  }
  
  if (!dryRun) {
    // Write JSON file with pretty formatting
    fs.writeFileSync(outputPath, JSON.stringify(icons, null, 2), 'utf-8');
    console.log(`✅ Created: ${outputPath}`);
    console.log(`   Icons: ${successCount} success, ${failedCount} failed`);
  } else {
    console.log(`   Would create: ${outputPath}`);
    console.log(`   Icons: ${successCount} parseable, ${failedCount} failed`);
  }
  
  return {
    total: files.length,
    success: successCount,
    failed: failedCount,
    outputPath: dryRun ? null : outputPath
  };
}

/**
 * Main conversion function
 * @param {Object} options
 * @param {boolean} options.dryRun - Preview without writing files
 * @param {string[]} options.collections - Collections to convert (default: all)
 */
function main(options = {}) {
  const { dryRun = false, collections = COLLECTIONS } = options;
  
  console.log('🚀 Icon TypeScript → JSON Converter');
  console.log('====================================');
  
  if (dryRun) {
    console.log('🔍 DRY RUN MODE - No files will be written\n');
  }
  
  const stats = {
    totalFiles: 0,
    totalSuccess: 0,
    totalFailed: 0,
    collections: {}
  };
  
  for (const collection of collections) {
    const result = convertCollectionToJson(collection, dryRun);
    stats.totalFiles += result.total;
    stats.totalSuccess += result.success;
    stats.totalFailed += result.failed;
    stats.collections[collection] = result;
  }
  
  console.log('\n📊 Summary');
  console.log('==========');
  console.log(`Total files processed: ${stats.totalFiles}`);
  console.log(`✅ Successfully converted: ${stats.totalSuccess}`);
  console.log(`❌ Failed to parse: ${stats.totalFailed}`);
  
  if (!dryRun) {
    console.log('\n✨ Conversion complete!');
    console.log('\nNext steps:');
    console.log('1. Update registry files to load from JSON');
    console.log('2. Test the application');
    console.log('3. Delete TypeScript folders after verification');
  }
  
  return stats;
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run') || args.includes('-d');
  const testMode = args.includes('--test') || args.includes('-t');
  
  if (testMode) {
    console.log('🧪 TEST MODE - Processing only first 5 files per collection\n');
    // Override convertCollectionToJson for test mode
    const originalConvert = convertCollectionToJson;
    convertCollectionToJson = function(collectionName, dryRun) {
      const collectionDir = path.join(COLLECTIONS_DIR, collectionName);
      const outputPath = path.join(COLLECTIONS_DIR, `${collectionName}.test.json`);
      
      if (!fs.existsSync(collectionDir)) {
        return { total: 0, success: 0, failed: 0 };
      }
      
      console.log(`\n📦 Testing ${collectionName} (first 5 files)...`);
      
      const files = fs.readdirSync(collectionDir)
        .filter(f => f.endsWith('.ts') && f !== 'index.ts')
        .slice(0, 5);
      
      const icons = {};
      let successCount = 0;
      let failedCount = 0;
      
      for (const file of files) {
        const filePath = path.join(collectionDir, file);
        const iconName = getIconName(filePath);
        const svgContent = parseIconFile(filePath);
        
        if (svgContent) {
          icons[iconName] = svgContent;
          successCount++;
          console.log(`   ✓ ${iconName}`);
        } else {
          failedCount++;
          console.log(`   ✗ ${iconName}`);
        }
      }
      
      fs.writeFileSync(outputPath, JSON.stringify(icons, null, 2), 'utf-8');
      console.log(`✅ Test file: ${outputPath}`);
      
      return {
        total: files.length,
        success: successCount,
        failed: failedCount,
        outputPath
      };
    };
  }
  
  const stats = main({ dryRun, collections: COLLECTIONS });
  
  process.exit(stats.totalFailed > 0 ? 1 : 0);
}

module.exports = { main, convertCollectionToJson, parseIconFile };
