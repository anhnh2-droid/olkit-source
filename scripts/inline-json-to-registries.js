#!/usr/bin/env node

/**
 * Inline JSON to TypeScript Registries
 * 
 * Converts JSON icon files into TypeScript constants and inlines them directly
 * into registry files. This eliminates the need for JSON imports during build.
 * 
 * Usage: node scripts/inline-json-to-registries.js
 */

const fs = require('fs');
const path = require('path');

const COLLECTIONS = ['olkit', 'solar', 'mynaui', 'lucide'];
const COLLECTIONS_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/collections');
const REGISTRIES_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/registries');

/**
 * Escape special characters in SVG strings for TypeScript
 */
function escapeSvgForTs(svg) {
  return svg
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$');
}

/**
 * Convert JSON to TypeScript constant declaration
 */
function jsonToTsConstant(collection, jsonData) {
  const constName = `${collection.toUpperCase()}_ICONS_DATA`;
  const entries = Object.entries(jsonData);
  
  // Build the constant with proper formatting
  let tsCode = `const ${constName}: Record<string, string> = {\n`;
  
  for (let i = 0; i < entries.length; i++) {
    const [key, svg] = entries[i];
    const escapedSvg = escapeSvgForTs(svg);
    const comma = i < entries.length - 1 ? ',' : '';
    tsCode += `  "${key}": \`${escapedSvg}\`${comma}\n`;
  }
  
  tsCode += '};\n';
  
  return { constName, tsCode, iconCount: entries.length };
}

/**
 * Generate registry file content with inlined data
 */
function generateRegistryContent(collection, constName, tsConstCode, iconCount) {
  const upperCollection = collection.toUpperCase();
  const collectionTitle = collection.charAt(0).toUpperCase() + collection.slice(1);
  const timestamp = new Date().toISOString();
  
  return `/**
 * ${upperCollection} Icons Registry
 * Inlined TypeScript constants for optimal build performance
 * Auto-generated: ${timestamp}
 *
 * Icons are stored as TypeScript constants instead of JSON imports.
 * This ensures ng-packagr can bundle them correctly without requiring resolveJsonModule.
 * 
 * Total icons: ${iconCount}
 */

${tsConstCode}
/**
 * Get an icon SVG string by name
 * @param iconName - Icon name (e.g., 'add_bold', 'home_linear')
 * @returns Promise resolving to the SVG string
 */
function getIcon(iconName: string): Promise<string> {
  const svg = ${constName}[iconName];
  
  if (!svg) {
    throw new Error(\`Icon "${collection}:\${iconName}" not found in registry\`);
  }
  
  return Promise.resolve(svg);
}

export const ${upperCollection}_ICONS_REGISTRY: Record<string, () => Promise<string>> = new Proxy({}, {
  get(_target, prop: string) {
    // Support all naming variations: underscore, kebab-case, with/without prefix
    const cleanName = prop
      .replace(/^${collection}:/, '')  // Remove '${collection}:' prefix
      .replace(/-/g, '_');              // Convert kebab-case to underscore
    
    return () => getIcon(cleanName);
  },
  
  // Make the Proxy enumerable for debugging
  ownKeys() {
    const keys: string[] = [];
    for (const iconName of Object.keys(${constName})) {
      // Return all variations for each icon
      keys.push(
        iconName,
        iconName.replace(/_/g, '-'),
        \`${collection}:\${iconName}\`,
        \`${collection}:\${iconName.replace(/_/g, '-')}\`
      );
    }
    return keys;
  },
  
  has(_target, prop: string) {
    const cleanName = prop.replace(/^${collection}:/, '').replace(/-/g, '_');
    return cleanName in ${constName};
  }
});
`;
}

/**
 * Process a single collection
 */
function processCollection(collection) {
  const jsonPath = path.join(COLLECTIONS_DIR, `${collection}.json`);
  const registryPath = path.join(REGISTRIES_DIR, `${collection}.registry.ts`);
  
  console.log(`\n📦 Processing ${collection}...`);
  
  // Read JSON file
  if (!fs.existsSync(jsonPath)) {
    console.error(`❌ JSON file not found: ${jsonPath}`);
    return false;
  }
  
  const jsonContent = fs.readFileSync(jsonPath, 'utf8');
  const jsonData = JSON.parse(jsonContent);
  
  console.log(`   Found ${Object.keys(jsonData).length} icons`);
  
  // Convert to TypeScript constant
  const { constName, tsCode, iconCount } = jsonToTsConstant(collection, jsonData);
  
  // Generate full registry content
  const registryContent = generateRegistryContent(collection, constName, tsCode, iconCount);
  
  // Write to registry file
  fs.writeFileSync(registryPath, registryContent, 'utf8');
  
  const fileSizeKb = (Buffer.byteLength(registryContent, 'utf8') / 1024).toFixed(2);
  console.log(`   ✅ Written to ${collection}.registry.ts (${fileSizeKb} KB)`);
  
  return true;
}

/**
 * Main execution
 */
function main() {
  console.log('🚀 Inline JSON to TypeScript Registries');
  console.log('==========================================');
  
  let successCount = 0;
  let totalIcons = 0;
  
  for (const collection of COLLECTIONS) {
    if (processCollection(collection)) {
      successCount++;
      
      // Count icons
      const jsonPath = path.join(COLLECTIONS_DIR, `${collection}.json`);
      const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      totalIcons += Object.keys(jsonData).length;
    }
  }
  
  console.log('\n==========================================');
  console.log(`✨ Completed: ${successCount}/${COLLECTIONS.length} collections`);
  console.log(`📊 Total icons inlined: ${totalIcons}`);
  
  if (successCount === COLLECTIONS.length) {
    console.log('\n✅ All registries have been updated with inlined TypeScript constants');
    console.log('💡 You can now run: npm run build:lib');
  } else {
    console.log('\n⚠️  Some collections failed to process');
    process.exit(1);
  }
}

// Run the script
main();
