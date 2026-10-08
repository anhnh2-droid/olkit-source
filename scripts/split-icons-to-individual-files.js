/**
 * Script để split icon constants thành individual files
 * Mỗi icon constant → 1 file riêng để bundler tree-shake tốt hơn
 */

const fs = require('fs');
const path = require('path');

const COLLECTIONS = ['olkit', 'solar', 'mynaui', 'lucide'];
const COLLECTIONS_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/collections');

/**
 * Parse một file .icons.ts và trích xuất các icon constants
 * @param {string} content - Nội dung file
 * @returns {Array<{name: string, constantName: string, svg: string}>}
 */
function parseIconFile(content) {
  const icons = [];
  // Match: export const ICON_NAME = `<svg>...</svg>`;
  // Regex phải bao gồm cả số: [A-Z0-9_]+ thay vì [A-Z_]+
  const regex = /export const ([A-Z0-9_]+) = `([^`]+)`;/g;
  let match;
  
  while ((match = regex.exec(content)) !== null) {
    const constantName = match[1];
    const svg = match[2];
    
    // Convert CONSTANT_NAME → kebab-case
    const name = constantName
      .toLowerCase()
      .replace(/^(olkit|solar|mynaui|lucide)_/, '');
    
    icons.push({ name, constantName, svg });
  }
  
  return icons;
}

/**
 * Tạo nội dung file cho một icon riêng lẻ
 */
function generateIconFileContent(constantName, svg) {
  return `/**
 * Auto-generated individual icon file
 * This allows optimal tree-shaking
 */

export const ${constantName} = \`${svg}\`;
`;
}

/**
 * Tạo index.ts barrel export cho một collection
 */
function generateCollectionIndex(icons) {
  const exports = icons
    .map(icon => `export * from './${icon.name}';`)
    .join('\n');
  
  return `/**
 * Collection barrel export
 * Auto-generated - do not edit manually
 */

${exports}
`;
}

/**
 * Process một collection
 */
function processCollection(collectionName) {
  console.log(`\n📦 Processing collection: ${collectionName}`);
  
  const collectionDir = path.join(COLLECTIONS_DIR, collectionName);
  const files = fs.readdirSync(collectionDir)
    .filter(f => f.endsWith('.icons.ts'));
  
  const allIcons = [];
  
  // Đọc tất cả category files
  for (const file of files) {
    const filePath = path.join(collectionDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const icons = parseIconFile(content);
    
    console.log(`  ✓ Parsed ${file}: ${icons.length} icons`);
    allIcons.push(...icons);
  }
  
  console.log(`  → Total: ${allIcons.length} icons`);
  
  // Tạo individual files
  let created = 0;
  for (const icon of allIcons) {
    const iconFilePath = path.join(collectionDir, `${icon.name}.ts`);
    
    // Skip nếu file đã tồn tại với nội dung đúng
    if (fs.existsSync(iconFilePath)) {
      const existing = fs.readFileSync(iconFilePath, 'utf-8');
      const expected = generateIconFileContent(icon.constantName, icon.svg);
      if (existing === expected) continue;
    }
    
    fs.writeFileSync(
      iconFilePath,
      generateIconFileContent(icon.constantName, icon.svg),
      'utf-8'
    );
    created++;
  }
  
  console.log(`  ✓ Created/updated ${created} individual files`);
  
  // Tạo index.ts
  const indexPath = path.join(collectionDir, 'index.ts');
  fs.writeFileSync(indexPath, generateCollectionIndex(allIcons), 'utf-8');
  console.log(`  ✓ Generated index.ts`);
  
  return allIcons;
}

/**
 * Main execution
 */
function main() {
  console.log('🚀 Starting icon splitting process...\n');
  console.log(`Collections: ${COLLECTIONS.join(', ')}`);
  
  const stats = {};
  
  for (const collection of COLLECTIONS) {
    try {
      const icons = processCollection(collection);
      stats[collection] = icons.length;
    } catch (error) {
      console.error(`❌ Error processing ${collection}:`, error.message);
      stats[collection] = 0;
    }
  }
  
  console.log('\n✅ Split complete!');
  console.log('\nStatistics:');
  let total = 0;
  for (const [collection, count] of Object.entries(stats)) {
    console.log(`  ${collection}: ${count} icons`);
    total += count;
  }
  console.log(`  Total: ${total} icons`);
  
  console.log('\n💡 Next steps:');
  console.log('  1. Run: node scripts/generate-async-registries.js');
  console.log('  2. Update icon.service.ts to support async loaders');
  console.log('  3. Test with a few icons');
}

main();
