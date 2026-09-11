/**
 * Auto-add 47 icons from collections to registry
 * Based on find-missing-icons.js report
 */

const fs = require('fs');
const path = require('path');

const REGISTRY_PATH = path.join(__dirname, '../projects/olkit/src/lib/icon/icons.registry.ts');

// Icons to add (from report)
const iconsToAdd = [
  // MYNAUI (17 icons)
  { key: 'book-open', constant: 'MYNAUI_BOOK_OPEN' },
  { key: 'chart-bar', constant: 'MYNAUI_CHART_BAR' },
  { key: 'chart-pie', constant: 'MYNAUI_CHART_PIE' },
  { key: 'chevron-down', constant: 'MYNAUI_CHEVRON_DOWN' },
  { key: 'chevron-left', constant: 'MYNAUI_CHEVRON_LEFT' },
  { key: 'chevron-right', constant: 'MYNAUI_CHEVRON_RIGHT' },
  { key: 'cog', constant: 'MYNAUI_COG' },
  { key: 'credit-card', constant: 'MYNAUI_CREDIT_CARD' },
  { key: 'dots-vertical', constant: 'MYNAUI_DOTS_VERTICAL' },
  { key: 'edit', constant: 'MYNAUI_EDIT' },
  { key: 'mail', constant: 'MYNAUI_MAIL' },
  { key: 'pencil', constant: 'MYNAUI_PENCIL' },
  { key: 'search', constant: 'MYNAUI_SEARCH' },
  { key: 'shopping-bag', constant: 'MYNAUI_SHOPPING_BAG' },
  { key: 'sparkles', constant: 'MYNAUI_SPARKLES' },
  { key: 'store', constant: 'MYNAUI_STORE' },
  { key: 'x', constant: 'MYNAUI_X' },
  
  // SOLAR (30 icons) - using LINEAR variant
  { key: 'chat', constant: 'SOLAR_CHAT_ROUND_LINEAR' },
  { key: 'check', constant: 'SOLAR_CHECK_CIRCLE_LINEAR' },
  { key: 'clock', constant: 'SOLAR_CLOCK_CIRCLE_LINEAR' },
  { key: 'database', constant: 'SOLAR_DATABASE_LINEAR' },
  { key: 'document-text', constant: 'SOLAR_DOCUMENT_TEXT_LINEAR' },
  { key: 'filter', constant: 'SOLAR_FILTER_LINEAR' },
  { key: 'globe', constant: 'SOLAR_GLOBE_LINEAR' },
  { key: 'headphones', constant: 'SOLAR_HEADPHONES_LINEAR' },
  { key: 'info', constant: 'SOLAR_INFO_CIRCLE_LINEAR' },
  { key: 'letter-bold', constant: 'SOLAR_TEXT_BOLD_LINEAR' },
  { key: 'link', constant: 'SOLAR_LINK_LINEAR' },
  { key: 'list', constant: 'SOLAR_LIST_LINEAR' },
  { key: 'menu', constant: 'SOLAR_HAMBURGER_MENU_LINEAR' },
  { key: 'microphone', constant: 'SOLAR_MICROPHONE_LINEAR' },
  { key: 'minus', constant: 'SOLAR_MINUS_CIRCLE_LINEAR' },
  { key: 'monitor', constant: 'SOLAR_MONITOR_LINEAR' },
  { key: 'paint', constant: 'SOLAR_PALLETE_LINEAR' },
  { key: 'phone', constant: 'SOLAR_PHONE_LINEAR' },
  { key: 'play', constant: 'SOLAR_PLAY_LINEAR' },
  { key: 'plus', constant: 'SOLAR_PLUS_CIRCLE_LINEAR' },
  { key: 'printer', constant: 'SOLAR_PRINTER_LINEAR' },
  { key: 'qr-code', constant: 'SOLAR_QR_CODE_LINEAR' },
  { key: 'rocket', constant: 'SOLAR_ROCKET_LINEAR' },
  { key: 'shield-check', constant: 'SOLAR_SHIELD_CHECK_LINEAR' },
  { key: 'shuffle', constant: 'SOLAR_SHUFFLE_LINEAR' },
  { key: 'sort', constant: 'SOLAR_SORT_LINEAR' },
  { key: 'trash', constant: 'SOLAR_TRASH_BIN_TRASH_LINEAR' },
  { key: 'users', constant: 'SOLAR_USERS_GROUP_ROUNDED_LINEAR' },
  { key: 'users-group', constant: 'SOLAR_USERS_GROUP_ROUNDED_LINEAR' },
  { key: 'wallet', constant: 'SOLAR_WALLET_LINEAR' },
];

console.log('📝 Adding 47 icons to icons.registry.ts...\n');

// Read registry
let content = fs.readFileSync(REGISTRY_PATH, 'utf8');

// Backup
fs.writeFileSync(REGISTRY_PATH + '.backup-before-add', content, 'utf8');

// Find the last entry in ICONS_REGISTRY
const lastEntryMatch = content.match(/('([^']+)':\s*\(\)\s*=>\s*[A-Z_]+,)\s*\n\};/);
if (!lastEntryMatch) {
  console.error('❌ Could not find registry structure');
  process.exit(1);
}

const insertAfter = lastEntryMatch.index + lastEntryMatch[1].length;

// Generate new entries
const newEntries = iconsToAdd.map(icon => 
  `  '${icon.key}': () => ${icon.constant},`
).join('\n');

// Insert
const before = content.substring(0, insertAfter);
const after = content.substring(insertAfter);
const newContent = before + '\n' + newEntries + after;

// Write
fs.writeFileSync(REGISTRY_PATH, newContent, 'utf8');

console.log(`✅ Added ${iconsToAdd.length} icons to registry`);
console.log('📁 Backup: icons.registry.ts.backup-before-add\n');

console.log('🔄 Now regenerating split registries...\n');

// Run split script
const { execSync } = require('child_process');
try {
  execSync('node scripts/split-icons-registry-v2.js', { 
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit'
  });
  
  console.log('\n✅ All done! Icons are now available.\n');
  console.log('💡 Refresh your browser to see the icons!\n');
} catch (error) {
  console.error('❌ Failed to run split script');
  process.exit(1);
}
