/**
 * Cleanup assets/icons: Xóa SVG files đã có trong registry
 * Giữ lại: manifest.json, brand icons, và các file không phải SVG icon
 */

const fs = require('fs');
const path = require('path');

const ASSETS_ICONS_DIR = path.join(__dirname, '../src/assets/icons');
// icons.registry.ts đã xoá (gộp vào registries/<bộ>.registry.ts).
// Đọc cả ba registry theo bộ thay thế.
const REGISTRIES_DIR = path.join(__dirname, '..', 'projects/olkit/src/lib/icon/registries');
const REGISTRY_CONTENT = ['olkit', 'solar', 'mynaui']
  .map((bo) => path.join(REGISTRIES_DIR, `${bo}.registry.ts`))
  .filter((f) => fs.existsSync(f))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n');

console.log('🔍 Scanning assets/icons directory...\n');

// Đọc registry để lấy danh sách icons đã đăng ký
const registryContent = REGISTRY_CONTENT;
const registeredIcons = new Set();

// Parse tất cả export constants từ registry
const exportRegex = /export const ([A-Z_]+) = /g;
let match;
while ((match = exportRegex.exec(registryContent)) !== null) {
  registeredIcons.add(match[1]);
}

console.log(`📊 Found ${registeredIcons.size} icons in registry\n`);

// Files cần giữ lại (không phải SVG icons)
const keepFiles = new Set([
  'manifest.json',
  'onluyen-ai.svg',
  'onluyen-logo.svg',
  'THIRD_PARTY_NOTICES.md'
]);

// Scan và phân loại files
const filesToDelete = [];
const filesToKeep = [];

function scanDirectory(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) {
    console.log(`⚠️  Directory not found: ${dir}`);
    return;
  }

  const items = fs.readdirSync(dir);
  
  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      scanDirectory(fullPath, baseDir);
    } else if (stat.isFile()) {
      const relativePath = path.relative(baseDir, fullPath);
      const fileName = path.basename(fullPath);
      
      // Kiểm tra xem có phải file cần giữ không
      if (keepFiles.has(fileName)) {
        filesToKeep.push({ path: fullPath, reason: 'Brand/Config file' });
        return;
      }
      
      // Chỉ xử lý SVG files trong thư mục icons
      if (!fullPath.endsWith('.svg')) {
        filesToKeep.push({ path: fullPath, reason: 'Not an SVG' });
        return;
      }
      
      // Kiểm tra xem SVG có trong registry không
      // Convert path sang constant name format
      // Ví dụ: linear/arrows/alt-arrow-down.svg -> ALT_ARROW_DOWN hoặc OLKIT_ALT_ARROW_DOWN
      const pathParts = relativePath.split(path.sep);
      const svgName = fileName.replace('.svg', '').toUpperCase().replace(/-/g, '_');
      
      // Check các format có thể
      const possibleNames = [
        `OLKIT_${svgName}`,
        `SOLAR_${svgName}`,
        `MYNAUI_${svgName}`,
        svgName
      ];
      
      const foundInRegistry = possibleNames.some(name => registeredIcons.has(name));
      
      if (foundInRegistry) {
        filesToDelete.push(fullPath);
      } else {
        filesToKeep.push({ path: fullPath, reason: 'Not in registry (might be used elsewhere)' });
      }
    }
  });
}

scanDirectory(ASSETS_ICONS_DIR);

console.log('📋 Summary:\n');
console.log(`✅ Files to keep: ${filesToKeep.length}`);
filesToKeep.forEach(f => {
  console.log(`   - ${path.relative(ASSETS_ICONS_DIR, f.path)} (${f.reason})`);
});

console.log(`\n❌ Files to delete: ${filesToDelete.length}`);
if (filesToDelete.length > 0) {
  console.log(`   Sample files to delete:`);
  filesToDelete.slice(0, 10).forEach(f => {
    console.log(`   - ${path.relative(ASSETS_ICONS_DIR, f)}`);
  });
  if (filesToDelete.length > 10) {
    console.log(`   ... and ${filesToDelete.length - 10} more files`);
  }
}

// Delete files
if (filesToDelete.length > 0) {
  console.log(`\n🗑️  Deleting ${filesToDelete.length} SVG files...`);
  
  filesToDelete.forEach(filePath => {
    try {
      fs.unlinkSync(filePath);
    } catch (error) {
      console.error(`   ❌ Failed to delete: ${filePath}`, error.message);
    }
  });
  
  // Clean up empty directories
  console.log('\n🧹 Cleaning up empty directories...');
  function cleanEmptyDirs(dir) {
    if (!fs.existsSync(dir)) return;
    
    const items = fs.readdirSync(dir);
    items.forEach(item => {
      const fullPath = path.join(dir, item);
      if (fs.statSync(fullPath).isDirectory()) {
        cleanEmptyDirs(fullPath);
        
        // Check if directory is now empty
        if (fs.readdirSync(fullPath).length === 0) {
          fs.rmdirSync(fullPath);
          console.log(`   Removed empty dir: ${path.relative(ASSETS_ICONS_DIR, fullPath)}`);
        }
      }
    });
  }
  
  cleanEmptyDirs(ASSETS_ICONS_DIR);
  
  console.log('\n✅ Cleanup completed!');
} else {
  console.log('\n✅ No files to delete - all assets are needed!');
}
