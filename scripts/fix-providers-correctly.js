#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const appDir = 'src/app';
let componentsUpdated = 0;
let componentsFailed = 0;
const updatedList = [];
const failedList = [];

// Known olkit icons (not prefixed)
const validOlkitNames = [
  'bell',
  'book',
  'bookmark',
  'calculator',
  'calendar',
  'code',
  'document',
  'download',
  'export',
  'eye',
  'folder',
  'heart',
  'home',
  'image',
  'inbox',
  'info',
  'layers',
  'letter',
  'lock',
  'logout',
  'moon',
  'notebook',
  'palette',
  'pen',
  'ruler',
  'settings',
  'star',
  'user',
  'video',
  'widget',
  'smile',
  'check_circle_filled',
  'close_circle_filled',
  'refresh_cw',
  'more_vert',
  'search',
  'sun',
  'magnifier',
];

const nameIconRegex = /name="([^"]+)"/g;
const propIconRegex = /icon="([^"]+)"/g;

function categorizeIcon(iconName) {
  if (iconName.includes('{{') || iconName.includes('{') || iconName.includes('}')) {
    return null;
  }

  const normalized = iconName.replace(/-/g, '_').replace(/:/g, '_');

  if (normalized.startsWith('solar_')) {
    return { collection: 'solar', name: normalized };
  } else if (normalized.startsWith('lucide_')) {
    return { collection: 'lucide', name: normalized };
  } else if (normalized.startsWith('mynaui_')) {
    return { collection: 'mynaui', name: normalized };
  } else if (validOlkitNames.includes(normalized) || validOlkitNames.includes(iconName)) {
    // Use normalized form for olkit
    return { collection: 'olkit', name: normalized };
  }
  return null;
}

function extractIconsFromComponent(tsFilePath) {
  const componentDir = path.dirname(tsFilePath);
  const icons = {
    solar: new Set(),
    lucide: new Set(),
    mynaui: new Set(),
    olkit: new Set(),
  };

  try {
    const htmlFiles = fs.readdirSync(componentDir).filter((f) => f.endsWith('.html'));

    htmlFiles.forEach((htmlFile) => {
      const htmlPath = path.join(componentDir, htmlFile);
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');

      let match;

      while ((match = nameIconRegex.exec(htmlContent)) !== null) {
        const iconName = match[1];
        const categorized = categorizeIcon(iconName);
        if (categorized) {
          icons[categorized.collection].add(categorized.name);
        }
      }

      nameIconRegex.lastIndex = 0;

      while ((match = propIconRegex.exec(htmlContent)) !== null) {
        const iconName = match[1];
        const categorized = categorizeIcon(iconName);
        if (categorized) {
          icons[categorized.collection].add(categorized.name);
        }
      }

      propIconRegex.lastIndex = 0;
    });
  } catch (e) {
    // Ignore errors reading HTML files
  }

  return icons;
}

function hasProviders(componentContent) {
  return /providers\s*:/.test(componentContent);
}

function removeExistingProviders(content) {
  // Remove provideOlIcons imports
  content = content.replace(
    /import\s*{\s*provideOlIcons\s*}\s*from\s*['"]@edmicro\/olkit-icons['"];\s*/g,
    '',
  );

  // Remove icon imports from collections
  content = content.replace(
    /import\s*{\s*[^}]*\s*}\s*from\s*['"]@edmicro\/olkit-icons\/(solar|lucide|mynaui|olkit)['"];\s*/g,
    '',
  );

  // Remove providers array from decorator - find the decorator and remove providers line
  content = content.replace(
    /,\s*providers\s*:\s*\[\s*provideOlIcons\s*\(\s*{\s*[^}]*\s*}\s*\)\s*\]/g,
    '',
  );
  content = content.replace(
    /providers\s*:\s*\[\s*provideOlIcons\s*\(\s*{\s*[^}]*\s*}\s*\)\s*,\s*/g,
    '',
  );
  content = content.replace(
    /providers\s*:\s*\[\s*provideOlIcons\s*\(\s*{\s*[^}]*\s*}\s*\)\s*\]/g,
    '',
  );

  // Clean up any extra commas or malformed decorators
  content = content.replace(/,\s*,/g, ',');

  return content;
}

function updateComponentFile(tsFilePath, icons) {
  let content = fs.readFileSync(tsFilePath, 'utf8');

  // First remove any existing malformed providers
  content = removeExistingProviders(content);

  // Check if still has valid providers (from user, not auto-generated)
  if (hasProviders(content) && !content.includes('provideOlIcons')) {
    // User added their own providers, don't touch
    return { success: false, reason: 'has custom providers' };
  }

  // Check if we have icons to add
  const hasAnyIcons = Object.values(icons).some((s) => s.size > 0);
  if (!hasAnyIcons) {
    return { success: false, reason: 'no icons found' };
  }

  // Generate imports and providers
  const imports = [];
  const providerIcons = [];

  if (icons.solar.size > 0) {
    const names = Array.from(icons.solar).sort();
    imports.push(`import { ${names.join(', ')} } from '@edmicro/olkit-icons/solar';`);
    providerIcons.push(...names);
  }

  if (icons.lucide.size > 0) {
    const names = Array.from(icons.lucide).sort();
    imports.push(`import { ${names.join(', ')} } from '@edmicro/olkit-icons/lucide';`);
    providerIcons.push(...names);
  }

  if (icons.mynaui.size > 0) {
    const names = Array.from(icons.mynaui).sort();
    imports.push(`import { ${names.join(', ')} } from '@edmicro/olkit-icons/mynaui';`);
    providerIcons.push(...names);
  }

  if (icons.olkit.size > 0) {
    const names = Array.from(icons.olkit).sort();
    imports.push(`import { ${names.join(', ')} } from '@edmicro/olkit-icons/olkit';`);
    providerIcons.push(...names);
  }

  const provideOlIconsImport = `import { provideOlIcons } from '@edmicro/olkit-icons';`;

  // Add all imports at the beginning
  const allImports = [provideOlIconsImport, ...imports].join('\n');

  // Add after the last existing import
  const lastImportRegex = /^(import\s+(?:{[^}]*}|[^{}\s]*)\s+from\s+['"][^'"]+['"];)$/m;
  const lines = content.split('\n');
  let lastImportIdx = -1;

  for (let i = 0; i < lines.length; i++) {
    if (lastImportRegex.test(lines[i])) {
      lastImportIdx = i;
    } else if (lastImportIdx >= 0 && !lines[i].match(/^\s*(import|\/\/)/)) {
      // Stop looking after first non-import line
      break;
    }
  }

  if (lastImportIdx >= 0) {
    lines.splice(lastImportIdx + 1, 0, ...imports);
    // Add provideOlIcons import at very beginning if not present
    if (!content.includes('provideOlIcons')) {
      lines.splice(0, 0, provideOlIconsImport);
    }
  } else {
    // No imports found, add at beginning
    lines.unshift(allImports);
  }

  content = lines.join('\n');

  // Now add providers to @Component decorator
  const componentDecoratorRegex = /@Component\s*\(\s*\{([^]*?)^\s*\}\s*\)/m;

  if (!componentDecoratorRegex.test(content)) {
    return { success: false, reason: 'no @Component decorator found' };
  }

  // Generate provider object
  const providerObj = providerIcons.sort().join(', ');
  const providerLine = `  providers: [provideOlIcons({ ${providerObj} })],`;

  // Insert providers into decorator - add before closing brace
  content = content.replace(
    /@Component\s*\(\s*\{([\s\S]*?)\n\s*\}\s*\)/,
    (match, decoratorContent) => {
      // Check if decorator already has newline before closing }
      if (!decoratorContent.trim().endsWith(',')) {
        decoratorContent = decoratorContent.replace(/\n\s*$/, ',\n');
      } else {
        decoratorContent = decoratorContent + '\n';
      }

      return `@Component({\n${decoratorContent}${providerLine}\n})`;
    },
  );

  return { success: true, iconCount: providerIcons.length };
}

function isComponentFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return /@Component\s*\(/.test(content);
  } catch {
    return false;
  }
}

function processComponentsInDir(dir) {
  try {
    const files = fs.readdirSync(dir);

    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        processComponentsInDir(filePath);
      } else if (file.endsWith('.ts') && !file.endsWith('.spec.ts')) {
        // Check if it's a component
        if (!isComponentFile(filePath)) continue;

        try {
          const icons = extractIconsFromComponent(filePath);
          const result = updateComponentFile(filePath, icons);

          if (result.success) {
            componentsUpdated++;
            updatedList.push({
              file: path.relative(appDir, filePath),
              icons: result.iconCount,
            });
            console.log(`✓ Updated: ${filePath}`);
          } else {
            failedList.push({
              file: path.relative(appDir, filePath),
              reason: result.reason,
            });
          }
        } catch (error) {
          componentsFailed++;
          console.error(`✗ Error processing ${filePath}:`, error.message);
        }
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error.message);
  }
}

console.log('Starting component provider cleanup and fix...\n');
processComponentsInDir(appDir);

console.log('\n========== SUMMARY ==========');
console.log(`✓ Components updated: ${componentsUpdated}`);
console.log(`✗ Components failed: ${componentsFailed}`);
console.log(`⊘ Components skipped: ${failedList.length}`);
console.log(`\nUpdated components (with icon count):`);
updatedList.forEach((item) => {
  console.log(`  - ${item.file} (${item.icons} icons)`);
});

if (failedList.length > 0) {
  console.log(`\nSkipped components:`);
  failedList.forEach((item) => {
    console.log(`  - ${item.file} (${item.reason})`);
  });
}

const totalIcons = updatedList.reduce((sum, item) => sum + item.icons, 0);
console.log(`\nTotal icons added: ${totalIcons}`);
