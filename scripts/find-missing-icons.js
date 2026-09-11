/**
 * Scan all icons used in the project and check which ones are missing from registry
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.join(__dirname, '..');
// icons.registry.ts đã xoá (gộp vào registries/<bộ>.registry.ts).
// Đọc cả ba registry theo bộ thay thế.
const REGISTRIES_DIR = path.join(PROJECT_ROOT, 'projects/olkit/src/lib/icon/registries');
const REGISTRY_CONTENT = ['olkit', 'solar', 'mynaui']
  .map((bo) => path.join(REGISTRIES_DIR, `${bo}.registry.ts`))
  .filter((f) => fs.existsSync(f))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n');
const SRC_APP = path.join(PROJECT_ROOT, 'src/app');

console.log('🔍 Scanning project for icon usage...\n');

// Read registry to get existing icons
const registryContent = REGISTRY_CONTENT;
const registeredIcons = new Set();

const registryRegex = /'([^']+)':\s*\(\)\s*=>/g;
let match;
while ((match = registryRegex.exec(registryContent)) !== null) {
  registeredIcons.add(match[1]);
}

console.log(`📊 Registry contains: ${registeredIcons.size} icons\n`);

// Find all icon usages in HTML and TS files
const usedIcons = new Set();

// Pattern 1: <ol-icon name="icon-name"
// Pattern 2: <ol-icon-shape icon="icon-name"
// Pattern 3: icon="icon-name" (various components)

function scanFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  
  // More specific patterns for icon attributes
  const iconPatterns = [
    /<ol-icon\s+name="([^"]+)"/g,           // <ol-icon name="icon-name"
    /<ol-icon-shape\s+[^>]*icon="([^"]+)"/g, // <ol-icon-shape icon="icon-name"
    /icon="([^"]+)"/g,                       // Generic icon="..." in components
  ];
  
  // Exclude patterns that are NOT icons
  const excludePatterns = [
    /^[A-Z]/,           // Starts with uppercase (component names, etc.)
    /\$/,               // Template variables {{ }}
    /\(/,               // Function calls
    /\[/,               // Array syntax
    /\{/,               // Object syntax
  ];
  
  iconPatterns.forEach(pattern => {
    let m;
    while ((m = pattern.exec(content)) !== null) {
      const iconName = m[1];
      
      // Skip if matches exclude patterns
      if (excludePatterns.some(exclude => exclude.test(iconName))) {
        return;
      }
      
      // Skip common form field names
      const formFieldNames = ['level', 'plan', 'examType', 'examLevel', 'userRole', 'mainSubject', 'mentorUser', 'planPricing', 'radioSizeDemo', 'id'];
      if (formFieldNames.includes(iconName)) {
        return;
      }
      
      // Only accept valid icon names (lowercase, can have dash)
      if (/^[a-z][a-z0-9-]*$/.test(iconName)) {
        usedIcons.add(iconName);
      }
    }
  });
}

function scanDirectory(dir) {
  const items = fs.readdirSync(dir);
  
  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      scanDirectory(fullPath);
    } else if (stat.isFile() && (fullPath.endsWith('.html') || fullPath.endsWith('.ts'))) {
      scanFile(fullPath);
    }
  });
}

scanDirectory(SRC_APP);

console.log(`🎯 Found ${usedIcons.size} unique icons used in project\n`);

// Find missing icons
const missingIcons = [];
usedIcons.forEach(icon => {
  if (!registeredIcons.has(icon)) {
    missingIcons.push(icon);
  }
});

console.log(`\n❌ Missing ${missingIcons.length} icons in registry:\n`);

if (missingIcons.length > 0) {
  // Group by likely collection
  const sorted = missingIcons.sort();
  sorted.forEach(icon => {
    console.log(`   - ${icon}`);
  });
  
  console.log(`\n📝 Checking which icons exist in collections...\n`);
  
  // Check which missing icons exist in collection files
  const COLLECTIONS_DIR = path.join(PROJECT_ROOT, 'projects/olkit/src/lib/icon/collections');
  
  const foundInCollections = {};
  const notFound = [];
  
  // Read all collection files
  function readCollectionFiles(dir, collection) {
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.icons.ts'));
    const allContent = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    return allContent;
  }
  
  const olkitContent = readCollectionFiles(path.join(COLLECTIONS_DIR, 'olkit'), 'olkit');
  const solarContent = readCollectionFiles(path.join(COLLECTIONS_DIR, 'solar'), 'solar');
  const mynauiContent = readCollectionFiles(path.join(COLLECTIONS_DIR, 'mynaui'), 'mynaui');
  
  missingIcons.forEach(icon => {
    const constantName = icon.toUpperCase().replace(/-/g, '_');
    
    let found = false;
    
    // Check OLKIT
    if (olkitContent.includes(`OLKIT_${constantName} =`)) {
      if (!foundInCollections.olkit) foundInCollections.olkit = [];
      foundInCollections.olkit.push({ icon, constant: `OLKIT_${constantName}` });
      found = true;
    }
    // Check SOLAR
    else if (solarContent.includes(`SOLAR_${constantName}_`) || solarContent.includes(`SOLAR_${constantName} =`)) {
      if (!foundInCollections.solar) foundInCollections.solar = [];
      foundInCollections.solar.push({ icon, constant: `SOLAR_${constantName}_*` });
      found = true;
    }
    // Check MYNAUI
    else if (mynauiContent.includes(`MYNAUI_${constantName} =`)) {
      if (!foundInCollections.mynaui) foundInCollections.mynaui = [];
      foundInCollections.mynaui.push({ icon, constant: `MYNAUI_${constantName}` });
      found = true;
    }
    
    if (!found) {
      notFound.push(icon);
    }
  });
  
  console.log('✅ Found in collections but missing in registry:\n');
  Object.keys(foundInCollections).forEach(collection => {
    console.log(`\n  ${collection.toUpperCase()} (${foundInCollections[collection].length} icons):`);
    foundInCollections[collection].forEach(({icon, constant}) => {
      console.log(`    '${icon}': () => ${constant},`);
    });
  });
  
  if (notFound.length > 0) {
    console.log(`\n\n⚠️  NOT found in any collection (${notFound.length} icons):`);
    notFound.forEach(icon => {
      console.log(`   - ${icon}`);
    });
    console.log('\n   These icons need to be created or are using wrong names!\n');
  }
  
  console.log('\n\n💡 Next steps:');
  console.log('   1. Thêm icon thiếu vào registries/<bộ>.registry.ts');
  console.log('   2. Chạy: node scripts/gen-used-icons.js để sinh lại used.registry.ts');
  console.log('   3. Icons will be available with tree-shaking!\n');
  
} else {
  console.log('✅ All icons are registered! No action needed.\n');
}
