/**
 * Script để generate registries với async dynamic imports
 * Mỗi icon → lazy import path → bundler tách thành chunk riêng
 */

const fs = require('fs');
const path = require('path');

const COLLECTIONS = ['olkit', 'solar', 'mynaui', 'lucide'];
const COLLECTIONS_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/collections');
const REGISTRIES_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/registries');

/**
 * Lấy danh sách tất cả icon files trong một collection
 */
function getIconFiles(collectionName) {
  const collectionDir = path.join(COLLECTIONS_DIR, collectionName);
  const files = fs
    .readdirSync(collectionDir)
    .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && !f.endsWith('.icons.ts'));

  return files
    .map((f) => {
      const name = f.replace('.ts', '');
      // Đọc file để lấy constant name
      const content = fs.readFileSync(path.join(collectionDir, f), 'utf-8');
      // Regex phải bao gồm cả số: [A-Z0-9_]+ thay vì [A-Z_]+
      const match = content.match(/export const ([A-Z0-9_]+) =/);
      const constantName = match ? match[1] : null;

      return { name, constantName, fileName: f };
    })
    .filter((icon) => icon.constantName);
}

/**
 * Generate nội dung registry file với async imports
 */
function generateRegistryContent(collectionName, icons) {
  const collectionUpper = collectionName.toUpperCase();
  const prefix = collectionName;

  // Tạo mapping entries - sử dụng Set để tránh duplicate keys
  const keyMap = new Map();

  icons.forEach((icon) => {
    const importPath = `() => import('../collections/${collectionName}/${icon.name}').then(m => m.${icon.constantName})`;

    // File name dùng underscore (a_arrow_down.ts)
    // Nhưng khi dùng icon thì dùng dấu gạch ngang (lucide:a-arrow-down)
    const keyUnderscore = icon.name;
    const keyDash = icon.name.replace(/_/g, '-');
    const keyWithPrefixUnderscore = `${prefix}:${keyUnderscore}`;
    const keyWithPrefixDash = `${prefix}:${keyDash}`;

    // Chỉ thêm key nếu chưa tồn tại
    if (!keyMap.has(keyUnderscore)) keyMap.set(keyUnderscore, importPath);
    if (keyDash !== keyUnderscore && !keyMap.has(keyDash)) keyMap.set(keyDash, importPath);
    if (!keyMap.has(keyWithPrefixUnderscore)) keyMap.set(keyWithPrefixUnderscore, importPath);
    if (keyWithPrefixDash !== keyWithPrefixUnderscore && !keyMap.has(keyWithPrefixDash)) {
      keyMap.set(keyWithPrefixDash, importPath);
    }
  });

  const entries = Array.from(keyMap.entries())
    .map(([key, importPath]) => `  '${key}': ${importPath},`)
    .join('\n');

  return `/**
 * ${collectionUpper} Icons Registry
 * Async lazy-loaded registry for optimal tree-shaking
 * Auto-generated: ${new Date().toISOString()}
 *
 * Each icon is a separate dynamic import that bundlers can split into individual chunks.
 * Only icons that are actually used will be included in the final bundle.
 */

export const ${collectionUpper}_ICONS_REGISTRY: Record<string, () => Promise<string>> = {
${entries}
};
`;
}

/**
 * Process một collection
 */
function processCollection(collectionName) {
  console.log(`\n📦 Generating registry for: ${collectionName}`);

  const icons = getIconFiles(collectionName);
  console.log(`  ✓ Found ${icons.length} icons`);

  const registryContent = generateRegistryContent(collectionName, icons);
  const registryPath = path.join(REGISTRIES_DIR, `${collectionName}.registry.ts`);

  fs.writeFileSync(registryPath, registryContent, 'utf-8');
  console.log(`  ✓ Generated ${collectionName}.registry.ts`);

  return icons.length;
}

/**
 * Main execution
 */
function main() {
  console.log('🚀 Generating async registries...\n');
  console.log(`Collections: ${COLLECTIONS.join(', ')}`);

  const stats = {};

  for (const collection of COLLECTIONS) {
    try {
      const count = processCollection(collection);
      stats[collection] = count;
    } catch (error) {
      console.error(`❌ Error processing ${collection}:`, error.message);
      console.error(error.stack);
      stats[collection] = 0;
    }
  }

  console.log('\n✅ Registry generation complete!');
  console.log('\nStatistics:');
  let total = 0;
  for (const [collection, count] of Object.entries(stats)) {
    console.log(`  ${collection}: ${count} icons`);
    total += count;
  }
  console.log(`  Total: ${total} icons`);

  console.log('\n💡 Next step:');
  console.log('  Update icon.service.ts to support async registry loaders');
}

main();
