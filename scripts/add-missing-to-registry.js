/**
 * Auto-add missing icons from collections to registry
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const REGISTRY_PATH = path.join(PROJECT_ROOT, 'projects/olkit/src/lib/icon/icons.registry.ts');
const COLLECTIONS_DIR = path.join(PROJECT_ROOT, 'projects/olkit/src/lib/icon/collections');

// Missing icons that exist in collections (from find-missing-icons output)
const missingIcons = {
  mynaui: [
    'book-open',
    'chart-bar',
    'chart-pie',
    'chevron-down',
    'chevron-left',
    'chevron-right',
    'cog',
    'credit-card',
    'edit',
    'filter',
    'globe',
    'headphones',
    'inbox-full',
    'link',
    'list',
    'mail',
    'menu',
    'minus',
    'pencil',
    'phone',
    'plus',
    'printer',
    'rocket',
    'search',
    'shield-check',
    'shopping-bag',
    'shuffle',
    'sort',
    'sparkles',
    'store',
    'trash',
    'x',
  ],
  solar: ['wallet', 'play'],
  olkit: [
    // Add olkit icons if any
  ],
};

console.log('📝 Adding missing icons to registry...\n');

// Read current registry
let registryContent = fs.readFileSync(REGISTRY_PATH, 'utf8');

// Find the export statement location
const exportMatch = registryContent.match(/export const ICONS_REGISTRY[^{]*\{/);
if (!exportMatch) {
  console.error('❌ Could not find ICONS_REGISTRY export');
  process.exit(1);
}

const insertPosition = exportMatch.index + exportMatch[0].length;

// Generate entries to add
const entriesToAdd = [];

Object.keys(missingIcons).forEach((collection) => {
  const icons = missingIcons[collection];
  icons.forEach((icon) => {
    const constantName = icon.toUpperCase().replace(/-/g, '_');
    let constantRef;

    if (collection === 'solar') {
      // Solar icons have variants
      constantRef = `SOLAR_${constantName}_LINEAR`;
    } else {
      constantRef = `${collection.toUpperCase()}_${constantName}`;
    }

    entriesToAdd.push(`  '${icon}': () => ${constantRef},`);
  });
});

// Insert entries at the beginning of the registry object
const before = registryContent.substring(0, insertPosition);
const after = registryContent.substring(insertPosition);

const newRegistry = before + '\n' + entriesToAdd.join('\n') + after;

// Backup
fs.writeFileSync(REGISTRY_PATH + '.backup2', registryContent, 'utf8');

// Write new registry
fs.writeFileSync(REGISTRY_PATH, newRegistry, 'utf8');

console.log(`✅ Added ${entriesToAdd.length} icons to registry`);
console.log('✅ Backup created: icons.registry.ts.backup2\n');

console.log('📝 Now run:');
console.log('   node scripts/split-icons-registry-v2.js\n');
