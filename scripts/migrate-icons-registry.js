/**
 * Migration script: Convert icons.registry.ts from namespace imports to named imports
 * This enables proper tree-shaking in production builds
 */

const fs = require('fs');
const path = require('path');

const REGISTRY_PATH = path.join(__dirname, '../projects/olkit/src/lib/icon/icons.registry.ts');
const COLLECTIONS_DIR = path.join(__dirname, '../projects/olkit/src/lib/icon/collections');

// Đọc registry hiện tại
const registryContent = fs.readFileSync(REGISTRY_PATH, 'utf8');

// Parse tất cả entries từ registry
const entries = [];
const regex = /'([^']+)':\s*\(\)\s*=>\s*(\w+)\.(\w+)/g;
let match;
while ((match = regex.exec(registryContent)) !== null) {
  const [_, key, namespace, constantName] = match;
  entries.push({ key, namespace, constantName });
}

console.log(`📊 Parsed ${entries.length} icon entries`);

// Group constants by namespace để tìm source file
const byNamespace = {
  Olkit: [],
  Solar: [],
  Mynaui: [],
};

entries.forEach((entry) => {
  if (byNamespace[entry.namespace]) {
    byNamespace[entry.namespace].push(entry);
  }
});

console.log('📦 Icons by namespace:');
console.log(`  - Olkit: ${byNamespace.Olkit.length}`);
console.log(`  - Solar: ${byNamespace.Solar.length}`);
console.log(`  - Mynaui: ${byNamespace.Mynaui.length}`);

// Đọc tất cả collection files để map constant → source file
const constantToFile = {};

function scanCollectionFiles(collectionName) {
  const collectionDir = path.join(COLLECTIONS_DIR, collectionName.toLowerCase());
  const files = fs.readdirSync(collectionDir).filter((f) => f.endsWith('.icons.ts'));

  files.forEach((file) => {
    const filePath = path.join(collectionDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    const exportRegex = /export const (\w+) = /g;
    let m;
    while ((m = exportRegex.exec(content)) !== null) {
      constantToFile[m[1]] = `./collections/${collectionName.toLowerCase()}/${file}`;
    }
  });
}

console.log('\n🔍 Scanning collection files...');
scanCollectionFiles('olkit');
scanCollectionFiles('solar');
scanCollectionFiles('mynaui');

console.log(`✅ Mapped ${Object.keys(constantToFile).length} constants to source files`);

// Group imports by source file
const importsByFile = {};
entries.forEach((entry) => {
  const sourceFile = constantToFile[entry.constantName];
  if (!sourceFile) {
    console.warn(`⚠️  Warning: No source file found for ${entry.constantName}`);
    return;
  }

  if (!importsByFile[sourceFile]) {
    importsByFile[sourceFile] = [];
  }
  importsByFile[sourceFile].push(entry.constantName);
});

// Generate new registry content
let newContent = `/**
 * Icons Registry - Lazy Getter Map
 * Tree-shakeable architecture: Only imported icons are bundled
 * Auto-generated from migration script
 * Generated: ${new Date().toISOString()}
 */

`;

// Generate import statements
console.log('\n📝 Generating import statements...');
const sortedFiles = Object.keys(importsByFile).sort();
sortedFiles.forEach((file) => {
  const constants = importsByFile[file].sort();
  newContent += `import {\n`;
  constants.forEach((c) => {
    newContent += `  ${c},\n`;
  });
  newContent += `} from '${file.replace(/\.ts$/, '')}';\n`;
});

newContent += `\n/**
 * Registry map: icon name → lazy getter function
 * Bundler will tree-shake unused icons automatically
 */\n`;
newContent += `export const ICONS_REGISTRY: Record<string, () => string> = {\n`;

// Generate registry entries
entries.forEach((entry) => {
  if (constantToFile[entry.constantName]) {
    newContent += `  '${entry.key}': () => ${entry.constantName},\n`;
  }
});

newContent += `};\n`;

// Backup original file
const backupPath = REGISTRY_PATH + '.backup';
fs.copyFileSync(REGISTRY_PATH, backupPath);
console.log(`💾 Backup created: ${path.basename(backupPath)}`);

// Write new registry
fs.writeFileSync(REGISTRY_PATH, newContent, 'utf8');

console.log('\n✅ Migration completed successfully!');
console.log(`📄 Generated ${sortedFiles.length} import statements`);
console.log(`🎯 Registry entries: ${entries.filter((e) => constantToFile[e.constantName]).length}`);
console.log(`\n⚡ Tree-shaking is now enabled!`);
