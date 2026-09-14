/**
 * Split icons.registry.ts into 3 separate registries by collection
 * This enables lazy loading and better tree-shaking
 */

const fs = require('fs');
const path = require('path');

const REGISTRY_PATH = path.join(__dirname, '../projects/olkit/src/lib/icon/icons.registry.ts');
const OUTPUT_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/registries');

// Đọc registry hiện tại
const registryContent = fs.readFileSync(REGISTRY_PATH, 'utf8');

// Parse imports
const importBlocks = {
  olkit: [],
  solar: [],
  mynaui: [],
};

const importRegex = /import \{([^}]+)\} from '\.\/collections\/(olkit|solar|mynaui)\/([^']+)';/g;
let match;

while ((match = importRegex.exec(registryContent)) !== null) {
  const [fullMatch, constants, collection, file] = match;
  const constantList = constants
    .split(',')
    .map((c) => c.trim())
    .filter((c) => c);

  importBlocks[collection].push({
    file: `./collections/${collection}/${file}`,
    constants: constantList,
  });
}

// Build constantToFile map
const constantToFile = {};
Object.entries(importBlocks).forEach(([collection, imports]) => {
  imports.forEach((imp) => {
    imp.constants.forEach((c) => {
      constantToFile[c] = imp.file;
    });
  });
});

// Parse registry entries
const entries = [];
const entryRegex = /'([^']+)':\s*\(\)\s*=>\s*([A-Z_]+)/g;
while ((match = entryRegex.exec(registryContent)) !== null) {
  const [_, key, constantName] = match;

  // Determine collection from constant prefix
  let collection = null;
  if (constantName.startsWith('OLKIT_')) collection = 'olkit';
  else if (constantName.startsWith('SOLAR_')) collection = 'solar';
  else if (constantName.startsWith('MYNAUI_')) collection = 'mynaui';

  if (collection && importBlocks[collection]) {
    entries.push({ key, constantName, collection });
  }
}

// Group imports by source file
const importsByFile = {};
const missingConstants = new Set();

entries.forEach((entry) => {
  const sourceFile = constantToFile[entry.constantName];
  if (!sourceFile) {
    missingConstants.add(entry.constantName);
    return;
  }

  if (!importsByFile[sourceFile]) {
    importsByFile[sourceFile] = new Set();
  }
  importsByFile[sourceFile].add(entry.constantName);
});

if (missingConstants.size > 0) {
  console.warn(`\n⚠️  Warning: ${missingConstants.size} constants not found in collection files`);
  console.warn('Sample missing constants:', [...missingConstants].slice(0, 5).join(', '));
}

console.log('📊 Parsed entries:');
console.log(`  - Olkit: ${entries.filter((e) => e.collection === 'olkit').length}`);
console.log(`  - Solar: ${entries.filter((e) => e.collection === 'solar').length}`);
console.log(`  - Mynaui: ${entries.filter((e) => e.collection === 'mynaui').length}`);

// Create output directory
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Generate separate registry files
['olkit', 'solar', 'mynaui'].forEach((collection) => {
  const collectionEntries = entries.filter((e) => e.collection === collection);
  const collectionImports = importBlocks[collection];

  let content = `/**
 * ${collection.toUpperCase()} Icons Registry
 * Tree-shakeable lazy-loaded registry
 * Auto-generated: ${new Date().toISOString()}
 */

`;

  // Generate imports
  collectionImports.forEach((imp) => {
    content += `import {\n`;
    imp.constants.forEach((c) => {
      content += `  ${c},\n`;
    });
    content += `} from '../${imp.file.replace(/\.ts$/, '')}';\n`;
  });

  content += `\nexport const ${collection.toUpperCase()}_ICONS_REGISTRY: Record<string, () => string> = {\n`;

  collectionEntries.forEach((entry) => {
    content += `  '${entry.key}': () => ${entry.constantName},\n`;
  });

  content += `};\n`;

  const outputPath = path.join(OUTPUT_DIR, `${collection}.registry.ts`);
  fs.writeFileSync(outputPath, content, 'utf8');

  console.log(`✅ Created ${collection}.registry.ts (${collectionEntries.length} icons)`);
});

// Create index.ts for registries
const indexContent = `/**
 * Icon Registries Index
 * Lazy-loadable registries by collection
 */

export * from './olkit.registry';
export * from './solar.registry';
export * from './mynaui.registry';
`;

fs.writeFileSync(path.join(OUTPUT_DIR, 'index.ts'), indexContent, 'utf8');

console.log('\n✅ Split registry completed!');
console.log('📁 Created files:');
console.log('  - registries/olkit.registry.ts');
console.log('  - registries/solar.registry.ts');
console.log('  - registries/mynaui.registry.ts');
console.log('  - registries/index.ts');
