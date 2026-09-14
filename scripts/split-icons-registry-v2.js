/**
 * Split icons.registry.ts into 3 separate registries with NAMED imports
 * This enables proper tree-shaking when users install olkit
 */

const fs = require('fs');
const path = require('path');

const REGISTRY_PATH = path.join(__dirname, '../projects/olkit/src/lib/icon/icons.registry.ts');
const OUTPUT_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/registries');

console.log('🔍 Reading icons.registry.ts...\n');

// Read registry file
const registryContent = fs.readFileSync(REGISTRY_PATH, 'utf8');

// Parse all registry entries: 'icon-name': () => CONSTANT_NAME
const entries = [];
const entryRegex = /'([^']+)':\s*\(\)\s*=>\s*([A-Z][A-Z0-9_]*),/g;
let match;

while ((match = entryRegex.exec(registryContent)) !== null) {
  const [_, key, constantName] = match;

  // Determine collection from constant prefix
  let collection = null;
  if (constantName.startsWith('OLKIT_')) collection = 'olkit';
  else if (constantName.startsWith('SOLAR_')) collection = 'solar';
  else if (constantName.startsWith('MYNAUI_')) collection = 'mynaui';

  if (collection) {
    entries.push({ key, constantName, collection });
  }
}

console.log(`📊 Parsed ${entries.length} registry entries`);
console.log(`  - Olkit: ${entries.filter((e) => e.collection === 'olkit').length}`);
console.log(`  - Solar: ${entries.filter((e) => e.collection === 'solar').length}`);
console.log(`  - Mynaui: ${entries.filter((e) => e.collection === 'mynaui').length}\n`);

// Now we need to find which source files contain which constants
// Read all collection files to build a reverse map: CONSTANT_NAME -> source file path

function findConstantSourceFiles(collectionDir) {
  const constantToFile = {};

  const files = fs.readdirSync(collectionDir).filter((f) => f.endsWith('.icons.ts'));

  files.forEach((file) => {
    const filePath = path.join(collectionDir, file);
    const content = fs.readFileSync(filePath, 'utf8');

    // Find all exported constants: export const CONSTANT_NAME =
    const exportRegex = /export const ([A-Z][A-Z0-9_]*) = /g;
    let m;
    while ((m = exportRegex.exec(content)) !== null) {
      constantToFile[m[1]] = file.replace('.icons.ts', '');
    }
  });

  return constantToFile;
}

// Build maps for each collection
const olkitMap = findConstantSourceFiles(
  path.join(__dirname, '../projects/olkit/src/lib/icon/collections/olkit'),
);
const solarMap = findConstantSourceFiles(
  path.join(__dirname, '../projects/olkit/src/lib/icon/collections/solar'),
);
const mynauiMap = findConstantSourceFiles(
  path.join(__dirname, '../projects/olkit/src/lib/icon/collections/mynaui'),
);

const collectionMaps = {
  olkit: olkitMap,
  solar: solarMap,
  mynaui: mynauiMap,
};

console.log('📦 Source file maps built\n');

// Create output directory
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Generate separate registry files for each collection
['olkit', 'solar', 'mynaui'].forEach((collection) => {
  console.log(`\n🔨 Generating ${collection}.registry.ts...`);

  const collectionEntries = entries.filter((e) => e.collection === collection);
  const sourceMap = collectionMaps[collection];

  // Group constants by source file
  const fileGroups = {};
  const missingConstants = [];

  collectionEntries.forEach((entry) => {
    const sourceFile = sourceMap[entry.constantName];
    if (!sourceFile) {
      missingConstants.push(entry.constantName);
      return;
    }

    if (!fileGroups[sourceFile]) {
      fileGroups[sourceFile] = [];
    }
    fileGroups[sourceFile].push(entry);
  });

  if (missingConstants.length > 0) {
    console.warn(`  ⚠️  Warning: ${missingConstants.length} constants not found in source files`);
    console.warn(`      Sample: ${missingConstants.slice(0, 3).join(', ')}`);
  }

  // Generate file content
  let content = `/**
 * ${collection.toUpperCase()} Icons Registry
 * Tree-shakeable with named imports
 * Auto-generated: ${new Date().toISOString()}
 * 
 * When users only use specific icons, bundlers will tree-shake unused imports.
 */

`;

  // Generate named imports grouped by source file
  const sourceFiles = Object.keys(fileGroups).sort();

  sourceFiles.forEach((sourceFile) => {
    // Remove duplicate constants using Set
    const constantsSet = new Set(fileGroups[sourceFile].map((e) => e.constantName));
    const constants = Array.from(constantsSet).sort();

    content += `import {\n`;
    constants.forEach((c) => {
      content += `  ${c},\n`;
    });
    content += `} from '../collections/${collection}/${sourceFile}.icons';\n`;
  });

  content += `\nexport const ${collection.toUpperCase()}_ICONS_REGISTRY: Record<string, () => string> = {\n`;

  // Generate registry entries sorted by key
  collectionEntries
    .filter((e) => sourceMap[e.constantName]) // Only include found constants
    .sort((a, b) => a.key.localeCompare(b.key))
    .forEach((entry) => {
      content += `  '${entry.key}': () => ${entry.constantName},\n`;
    });

  content += `};\n`;

  const outputPath = path.join(OUTPUT_DIR, `${collection}.registry.ts`);
  fs.writeFileSync(outputPath, content, 'utf8');

  const validEntries = collectionEntries.filter((e) => sourceMap[e.constantName]).length;
  console.log(`  ✅ ${validEntries} icons registered`);
  console.log(`  📁 ${sourceFiles.length} source files imported`);
});

// Create index.ts
const indexContent = `/**
 * Icon Registries Index
 * Lazy-loadable registries by collection
 */

export * from './olkit.registry';
export * from './solar.registry';
export * from './mynaui.registry';
`;

fs.writeFileSync(path.join(OUTPUT_DIR, 'index.ts'), indexContent, 'utf8');

console.log('\n\n✅ Registry split completed!');
console.log('📁 Created files:');
console.log('   - registries/olkit.registry.ts');
console.log('   - registries/solar.registry.ts');
console.log('   - registries/mynaui.registry.ts');
console.log('   - registries/index.ts');
console.log('\n💡 Tree-shaking will now work when users install olkit package!\n');
