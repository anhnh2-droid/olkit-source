/**
 * Replace 48 missing icons with available alternatives
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.join(__dirname, '..');
const SRC_APP = path.join(PROJECT_ROOT, 'src/app');

// Mapping: missing icon -> replacement icon (that exists in registry)
const replacements = {
  'academic-cap': 'graduation-cap',
  'adjustments-horizontal': 'cog',
  'adjustments-vertical': 'cog',
  'alert-circle': 'info',
  'alert-triangle': 'warning',
  'align-center': 'text-align-center',
  'align-justify': 'text-align-justify',
  'angle-down': 'chevron-down',
  'angle-left': 'chevron-left',
  'angle-right': 'chevron-right',
  'arrow-right-to-bracket': 'arrow-right',
  'arrows-repeat': 'refresh',
  'backward-step': 'skip-back',
  'bars': 'menu',
  'bullhorn': 'megaphone',
  'caption': 'text',
  'cash-register': 'calculator',
  'chevron-sort': 'sort',
  'code-branch': 'git-branch',
  'desktop-computer': 'monitor',
  'dots-horizontal': 'more-horizontal',
  'envelope': 'mail',
  'expand': 'fullscreen',
  'face-grin': 'smile',
  'file-circle-plus': 'file-plus',
  'font-color': 'palette',
  'font-family': 'text',
  'forward-step': 'skip-forward',
  'inbox-full': 'inbox',
  'insert-table-alt': 'table',
  'letter-italic': 'italic',
  'letter-underline': 'underline',
  'life-saver': 'help-circle',
  'list-music': 'list',
  'mail-box': 'inbox',
  'message-square': 'message',
  'messages': 'message',
  'ordered-list': 'list-ol',
  'phone-hangup': 'phone-x',
  'photograph': 'image',
  'responsive': 'mobile',
  'share-2': 'share',
  'text-size': 'font-size',
  'text-slash': 'text-strike',
  'user-headset': 'headphones',
  'video-camera': 'video',
  'volume-up': 'volume'
};

console.log('🔄 Replacing 48 missing icons with alternatives...\n');

let totalReplacements = 0;

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  Object.keys(replacements).forEach(oldIcon => {
    const newIcon = replacements[oldIcon];
    
    // Pattern 1: name="old-icon"
    const pattern1 = new RegExp(`name="${oldIcon}"`, 'g');
    if (pattern1.test(content)) {
      content = content.replace(pattern1, `name="${newIcon}"`);
      modified = true;
    }
    
    // Pattern 2: icon="old-icon"
    const pattern2 = new RegExp(`icon="${oldIcon}"`, 'g');
    if (pattern2.test(content)) {
      content = content.replace(pattern2, `icon="${newIcon}"`);
      modified = true;
    }
  });
  
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    totalReplacements++;
    console.log(`  ✓ ${path.relative(PROJECT_ROOT, filePath)}`);
  }
}

function scanDirectory(dir) {
  const items = fs.readdirSync(dir);
  
  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      scanDirectory(fullPath);
    } else if (stat.isFile() && (fullPath.endsWith('.html') || fullPath.endsWith('.ts'))) {
      replaceInFile(fullPath);
    }
  });
}

console.log('📁 Scanning and replacing in files...\n');
scanDirectory(SRC_APP);

console.log(`\n✅ Modified ${totalReplacements} files`);
console.log(`\n📝 Icon replacements applied:`);
console.log(`   ${Object.keys(replacements).length} missing icons → available alternatives\n`);

console.log('💡 Next: Check if any icons are still missing\n');
