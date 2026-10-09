/**
 * Restore TypeScript icon files from consolidated JSON format
 * Purpose: Convert 4 JSON files → 13,847+ TS files to support exclude/copy strategy
 */

const fs = require('fs');
const path = require('path');

const COLLECTIONS_DIR = path.resolve(__dirname, '../projects/olkit/src/lib/icon/collections');
const COLLECTIONS = ['solar', 'mynaui', 'lucide', 'olkit'];

/**
 * Convert icon name to constant name
 * solar/add_bold → SOLAR_ADD_BOLD
 * @param {string} collectionName
 * @param {string} iconName
 * @returns {string}
 */
function getConstantName(collectionName, iconName) {
  return `${collectionName.toUpperCase()}_${iconName.toUpperCase()}`;
}

/**
 * Generate TypeScript file content
 * @param {string} constantName
 * @param {string} svgContent
 * @returns {string}
 */
function generateTsContent(constantName, svgContent) {
  return `export const ${constantName} = \`${svgContent}\`;\n`;
}

/**
 * Restore a collection from JSON to individual TS files
 * @param {string} collectionName - e.g., 'solar', 'mynaui'
 * @param {boolean} dryRun - If true, only count without writing
 * @returns {Object} - Stats about the restoration
 */
function restoreCollectionFromJson(collectionName, dryRun = false) {
  const jsonPath = path.join(COLLECTIONS_DIR, `${collectionName}.json`);
  const outputDir = path.join(COLLECTIONS_DIR, collectionName);
  
  if (!fs.existsSync(jsonPath)) {
    console.warn(`⚠️  JSON file not found: ${jsonPath}`);
    return { total: 0, success: 0, failed: 0 };
  }
  
  console.log(`\n📦 Processing ${collectionName}.json...`);
  
  // Read JSON file
  let icons;
  try {
    const jsonContent = fs.readFileSync(jsonPath, 'utf-8');
    icons = JSON.parse(jsonContent);
  } catch (error) {
    console.error(`❌ Error reading JSON: ${error.message}`);
    return { total: 0, success: 0, failed: 0 };
  }
  
  const iconNames = Object.keys(icons);
  console.log(`   Found ${iconNames.length} icons`);
  
  if (!dryRun) {
    // Create collection directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
  }
  
  let successCount = 0;
  let failedCount = 0;
  
  for (const iconName of iconNames) {
    const svgContent = icons[iconName];
    const constantName = getConstantName(collectionName, iconName);
    const tsContent = generateTsContent(constantName, svgContent);
    const outputPath = path.join(outputDir, `${iconName}.ts`);
    
    if (!dryRun) {
      try {
        fs.writeFileSync(outputPath, tsContent, 'utf-8');
        successCount++;
      } catch (error) {
        console.error(`   ❌ Failed to write ${iconName}.ts: ${error.message}`);
        failedCount++;
      }
    } else {
      successCount++;
    }
  }
  
  if (!dryRun) {
    console.log(`✅ Created ${successCount} TypeScript files in ${outputDir}`);
    if (failedCount > 0) {
      console.log(`   ❌ Failed: ${failedCount} files`);
    }
  } else {
    console.log(`   Would create ${successCount} TypeScript files in ${outputDir}`);
  }
  
  return {
    total: iconNames.length,
    success: successCount,
    failed: failedCount,
    outputDir: dryRun ? null : outputDir
  };
}

/**
 * Main restoration function
 * @param {Object} options
 * @param {boolean} options.dryRun - Preview without writing files
 * @param {string[]} options.collections - Collections to restore (default: all)
 */
function main(options = {}) {
  const { dryRun = false, collections = COLLECTIONS } = options;
  
  console.log('🚀 Icon JSON → TypeScript Restorer');
  console.log('===================================');
  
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
    const result = restoreCollectionFromJson(collection, dryRun);
    stats.totalFiles += result.total;
    stats.totalSuccess += result.success;
    stats.totalFailed += result.failed;
    stats.collections[collection] = result;
  }
  
  console.log('\n📊 Summary');
  console.log('==========');
  console.log(`Total icons processed: ${stats.totalFiles}`);
  console.log(`✅ Successfully restored: ${stats.totalSuccess}`);
  console.log(`❌ Failed: ${stats.totalFailed}`);
  
  if (!dryRun) {
    console.log('\n✨ Restoration complete!');
    console.log('\nNext steps:');
    console.log('1. Configure tsconfig to exclude icon collections');
    console.log('2. Add copy-webpack-plugin to copy TS files as assets');
    console.log('3. Update registries to use dynamic imports');
    console.log('4. Test the application');
  }
  
  return stats;
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run') || args.includes('-d');
  const testMode = args.includes('--test') || args.includes('-t');
  
  if (testMode) {
    console.log('🧪 TEST MODE - Processing only first 5 icons per collection\n');
    // Override for test mode
    const originalRestore = restoreCollectionFromJson;
    restoreCollectionFromJson = function(collectionName, dryRun) {
      const jsonPath = path.join(COLLECTIONS_DIR, `${collectionName}.json`);
      const outputDir = path.join(COLLECTIONS_DIR, `${collectionName}_test`);
      
      if (!fs.existsSync(jsonPath)) {
        return { total: 0, success: 0, failed: 0 };
      }
      
      console.log(`\n📦 Testing ${collectionName} (first 5 icons)...`);
      
      const jsonContent = fs.readFileSync(jsonPath, 'utf-8');
      const icons = JSON.parse(jsonContent);
      const iconNames = Object.keys(icons).slice(0, 5);
      
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      let successCount = 0;
      
      for (const iconName of iconNames) {
        const svgContent = icons[iconName];
        const constantName = getConstantName(collectionName, iconName);
        const tsContent = generateTsContent(constantName, svgContent);
        const outputPath = path.join(outputDir, `${iconName}.ts`);
        
        fs.writeFileSync(outputPath, tsContent, 'utf-8');
        successCount++;
        console.log(`   ✓ ${iconName}.ts`);
      }
      
      console.log(`✅ Test files created in ${outputDir}`);
      
      return {
        total: iconNames.length,
        success: successCount,
        failed: 0,
        outputDir
      };
    };
  }
  
  const stats = main({ dryRun, collections: COLLECTIONS });
  
  process.exit(stats.totalFailed > 0 ? 1 : 0);
}

module.exports = { main, restoreCollectionFromJson, getConstantName, generateTsContent };
