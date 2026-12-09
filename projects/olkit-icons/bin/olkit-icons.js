#!/usr/bin/env node

/**
 * CLI Tool for @edmicro/olkit-icons
 * Automatically scans project templates & code for icon usages,
 * infers imports, and generates a tree-shakable provider file.
 */

import fs from 'node:fs';
import path from 'node:path';

// Icon name to file path and constant name inference
function getIconInfo(iconName) {
  let collection, name;
  const constMatch = iconName.match(/^(SOLAR|LUCIDE|MYNAUI|OLKIT)_(.+)$/i);
  if (constMatch) {
    collection = constMatch[1].toLowerCase();
    name = constMatch[2].toLowerCase().replace(/_/g, '-');
  } else if (iconName.includes(':')) {
    const match = iconName.match(/^([^:]+):(.+)$/);
    if (!match) return null;
    collection = match[1].toLowerCase();
    name = match[2];
  } else {
    collection = 'olkit';
    name = iconName;
  }

  // Only support valid collections
  if (!['solar', 'lucide', 'mynaui', 'olkit'].includes(collection)) {
    return null;
  }

  // Convert icon name to filename (e.g. "home-2-linear" -> "home_2_linear")
  const filename = name.replace(/-/g, '_');

  // Convert to constant name (e.g. "SOLAR_HOME_2_LINEAR")
  const constantName = `${collection.toUpperCase()}_${filename.toUpperCase()}`;

  // Build import path
  const importPath = `@edmicro/olkit-icons/collections/${collection}/${filename}`;

  return { collection, filename, constantName, importPath, originalName: iconName };
}

// Find all files matching extensions in directory
function findFiles(dir, extensions, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (file === 'node_modules' || file === '.git' || file === 'dist') continue;

    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      findFiles(fullPath, extensions, fileList);
    } else if (extensions.some((ext) => file.endsWith(ext))) {
      fileList.push(fullPath);
    }
  }

  return fileList;
}

// Extract icon names from source code
function extractIconsFromContent(content) {
  const icons = new Set();

  // Pattern 1: name="icon-name" or icon="icon-name" (HTML templates)
  const tagAttrRegex = /\b(?:name|icon)=["']([^"'\s]+)["']/g;
  let match;
  while ((match = tagAttrRegex.exec(content)) !== null) {
    const name = match[1];
    if (isValidIconName(name)) icons.add(name);
  }

  // Pattern 2: [name]="'icon-name'" or [icon]="'icon-name'" (Angular property binding)
  const bindingRegex = /\[(?:name|icon)\]=["']'([^"']+)'["']/g;
  while ((match = bindingRegex.exec(content)) !== null) {
    const name = match[1];
    if (isValidIconName(name)) icons.add(name);
  }

  // Pattern 3: provideOlIconsByName(['...']) or provideOlIcons(['...'])
  const provideRegex = /(?:provideOlIconsByName|provideOlIcons)\s*\(\s*\[([\s\S]*?)\]\s*\)/g;
  while ((match = provideRegex.exec(content)) !== null) {
    const argsStr = match[1];
    const strMatches = argsStr.matchAll(/['"]([^'"]+)['"]/g);
    for (const strMatch of strMatches) {
      const name = strMatch[1];
      if (isValidIconName(name)) icons.add(name);
    }
  }

  return icons;
}

function isValidIconName(name) {
  if (!name || name.includes(' ') || name.includes('{{') || name.startsWith('http')) {
    return false;
  }
  // If it has collection prefix
  if (name.includes(':')) {
    const [col] = name.split(':');
    return ['solar', 'lucide', 'mynaui', 'olkit'].includes(col.toLowerCase());
  }
  // Single names (could be olkit icon)
  return /^[a-z0-9_-]+$/i.test(name);
}

// Core icons that don't need manual bundle import
const CORE_ICONS = new Set([
  'chevron-down',
  'chevron-up',
  'chevron-left',
  'chevron-right',
  'check',
  'close',
  'x',
  'plus',
  'minus',
  'search',
  'list',
  'eye',
  'eye-closed',
  'copy',
  'info',
  'alert',
  'warning',
]);

function runScan(srcDir = './src', outFile = './src/app/olkit-icons.generated.ts') {
  console.log(`\n🔍 [olkit-icons scan] Đang quét icon trong "${srcDir}"...`);

  const files = findFiles(srcDir, ['.html', '.ts']);
  const allIcons = new Set();

  for (const file of files) {
    // Skip the generated file itself
    if (path.resolve(file) === path.resolve(outFile)) continue;

    const content = fs.readFileSync(file, 'utf8');
    const icons = extractIconsFromContent(content);
    for (const icon of icons) {
      allIcons.add(icon);
    }
  }

  // Process and filter icons
  const iconInfos = [];
  const skippedCore = [];

  for (const icon of allIcons) {
    // If it's a built-in core icon, it's already in the core bundle
    if (CORE_ICONS.has(icon.toLowerCase())) {
      skippedCore.push(icon);
      continue;
    }

    const info = getIconInfo(icon);
    if (info) {
      iconInfos.push(info);
    }
  }

  // Deduplicate by constantName
  const uniqueIcons = new Map();
  for (const info of iconInfos) {
    uniqueIcons.set(info.constantName, info);
  }

  const sortedIcons = Array.from(uniqueIcons.values()).sort((a, b) =>
    a.constantName.localeCompare(b.constantName),
  );

  // Generate file content
  const lines = [
    `/**`,
    ` * File được tự động sinh bởi: npx olkit-icons scan`,
    ` * KHÔNG SỬA TAY. Chạy lại lệnh quét để cập nhật khi thêm icon mới.`,
    ` */`,
    `import { provideOlIcons } from '@edmicro/olkit-icons';`,
  ];

  if (sortedIcons.length > 0) {
    lines.push('');
    for (const icon of sortedIcons) {
      lines.push(`import { ${icon.constantName} } from '${icon.importPath}';`);
    }
    lines.push('');
    lines.push(`export const appIconsProvider = provideOlIcons({`);
    for (const icon of sortedIcons) {
      lines.push(`  ${icon.constantName},`);
    }
    lines.push(`});`);
  } else {
    lines.push('');
    lines.push(`export const appIconsProvider = provideOlIcons({});`);
  }
  lines.push('');

  // Ensure output directory exists
  const outDir = path.dirname(outFile);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  fs.writeFileSync(outFile, lines.join('\n'), 'utf8');

  console.log(`✨ [olkit-icons scan] Hoàn tất!`);
  console.log(`   - Tổng số file quét: ${files.length} files`);
  console.log(
    `   - Icon tìm thấy: ${sortedIcons.length} icons (đã bỏ qua ${skippedCore.length} core icons có sẵn)`,
  );
  if (sortedIcons.length > 0) {
    sortedIcons.forEach((i) => console.log(`     ✓ ${i.originalName} ➜ ${i.constantName}`));
  }
  console.log(`   - Đã sinh file: ${outFile}\n`);
}

// CLI argument parsing
const args = process.argv.slice(2);
let srcDir = './src';
let outFile = './src/app/olkit-icons.generated.ts';
let isWatch = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--src' || args[i] === '-s') {
    srcDir = args[++i];
  } else if (args[i] === '--out' || args[i] === '-o') {
    outFile = args[++i];
  } else if (args[i] === '--watch' || args[i] === '-w') {
    isWatch = true;
  }
}

// Initial scan
runScan(srcDir, outFile);

// Watch mode for local development
if (isWatch) {
  console.log(`👀 [olkit-icons] Đang lắng nghe thay đổi trong "${srcDir}"...`);
  let debounceTimer = null;

  try {
    fs.watch(srcDir, { recursive: true }, (eventType, filename) => {
      if (!filename) return;
      if (filename.endsWith('.html') || filename.endsWith('.ts')) {
        // Skip changes to the generated file itself
        if (path.resolve(path.join(srcDir, filename)) === path.resolve(outFile)) return;

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          console.log(`🔄 Phát hiện thay đổi ở "${filename}", đang cập nhật icon...`);
          runScan(srcDir, outFile);
        }, 150);
      }
    });
  } catch (err) {
    console.warn(`[olkit-icons] Watch mode không được hỗ trợ trên môi trường này: ${err.message}`);
  }
}
