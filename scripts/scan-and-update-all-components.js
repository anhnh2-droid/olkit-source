#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const appDir = 'src/app';
let componentsUpdated = 0;
let componentsFailed = 0;
let noIconsCount = 0;
const updatedList = [];
const skippedList = [];

// Icon data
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
  'arrow_left',
  'arrow_right',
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
    return { collection: 'olkit', name: normalized || iconName };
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
    // Ignore errors
  }

  return icons;
}

function hasProviders(componentContent) {
  return /providers\s*:/.test(componentContent);
}

function generateImports(icons) {
  let imports = [];

  if (icons.solar.size > 0) {
    const names = Array.from(icons.solar).sort().join(', ');
    imports.push(`import { ${names} } from '@edmicro/olkit-icons/solar';`);
  }

  if (icons.lucide.size > 0) {
    const names = Array.from(icons.lucide).sort().join(', ');
    imports.push(`import { ${names} } from '@edmicro/olkit-icons/lucide';`);
  }

  if (icons.mynaui.size > 0) {
    const names = Array.from(icons.mynaui).sort().join(', ');
    imports.push(`import { ${names} } from '@edmicro/olkit-icons/mynaui';`);
  }

  if (icons.olkit.size > 0) {
    const names = Array.from(icons.olkit).sort().join(', ');
    imports.push(`import { ${names} } from '@edmicro/olkit-icons/olkit';`);
  }

  return imports;
}

function generateProvidersList(icons) {
  const allIcons = [
    ...Array.from(icons.solar),
    ...Array.from(icons.lucide),
    ...Array.from(icons.mynaui),
    ...Array.from(icons.olkit),
  ].sort();

  const iconNames = allIcons.join(', ');
  return `{ ${iconNames} }`;
}

function updateComponentFile(tsFilePath, icons) {
  let content = fs.readFileSync(tsFilePath, 'utf8');

  // Check if already has providers
  if (hasProviders(content)) {
    return { success: false, reason: 'already has providers' };
  }

  // Generate imports
  const importStatements = generateImports(icons);
  if (importStatements.length === 0) {
    return { success: false, reason: 'no icons found' };
  }

  const provideImport = `import { provideOlIcons } from '@edmicro/olkit-icons';`;

  // Add imports after last import
  const lastImportRegex = /import\s+(?:{[^}]*}|[^{}\s]*)\s+from\s+['"][^'"]+['"];/g;
  let lastImportEnd = 0;
  let match;
  while ((match = lastImportRegex.exec(content)) !== null) {
    lastImportEnd = match.index + match[0].length;
  }

  if (lastImportEnd === 0) {
    return { success: false, reason: 'no imports found' };
  }

  // Insert new imports
  const newImports = '\n' + provideImport + '\n' + importStatements.join('\n');
  content = content.slice(0, lastImportEnd) + newImports + content.slice(lastImportEnd);

  // Find @Component decorator
  const componentRegex = /@Component\s*\(\s*{/;
  const componentMatch = componentRegex.exec(content);
  if (!componentMatch) {
    return { success: false, reason: 'no @Component decorator found' };
  }

  const decoratorStart = componentMatch.index + componentMatch[0].length;

  // Find matching closing brace
  let braceCount = 1;
  let decoratorEnd = decoratorStart;
  for (let i = decoratorStart; i < content.length; i++) {
    if (content[i] === '{') {
      braceCount++;
    } else if (content[i] === '}') {
      braceCount--;
      if (braceCount === 0) {
        decoratorEnd = i;
        break;
      }
    }
  }

  if (braceCount !== 0) {
    return { success: false, reason: 'could not find decorator end' };
  }

  // Generate provider list
  const providersList = generateProvidersList(icons);
  const providersLine = `providers: [provideOlIcons(${providersList})]`;

  // Insert before closing brace with proper indentation
  const beforeClosing = content.slice(0, decoratorEnd);
  const lastNewline = beforeClosing.lastIndexOf('\n');
  const indent = lastNewline >= 0 ? beforeClosing.slice(lastNewline + 1).match(/^\s*/)[0] : '  ';

  content =
    content.slice(0, decoratorEnd) + `,\n${indent}${providersLine}` + content.slice(decoratorEnd);

  // Write back
  try {
    fs.writeFileSync(tsFilePath, content, 'utf8');
    return { success: true };
  } catch (e) {
    return { success: false, reason: `write error: ${e.message}` };
  }
}

function isComponentFile(tsFilePath) {
  const content = fs.readFileSync(tsFilePath, 'utf8');
  return /@Component\s*\(/.test(content);
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (
      (file.endsWith('.component.ts') || (file.endsWith('.ts') && !file.endsWith('.spec.ts'))) &&
      !file.includes('spec')
    ) {
      // Check if it's actually a component file
      if (!isComponentFile(filePath)) {
        return;
      }

      const icons = extractIconsFromComponent(filePath);
      const totalIcons =
        icons.solar.size + icons.lucide.size + icons.mynaui.size + icons.olkit.size;

      if (totalIcons === 0) {
        noIconsCount++;
        return;
      }

      const result = updateComponentFile(filePath, icons);
      if (result.success) {
        componentsUpdated++;
        updatedList.push({
          file: filePath,
          icons: totalIcons,
          solar: icons.solar.size,
          lucide: icons.lucide.size,
          mynaui: icons.mynaui.size,
          olkit: icons.olkit.size,
        });
        console.log(`✓ ${filePath}`);
      } else {
        componentsFailed++;
        console.log(`✗ ${filePath} (${result.reason})`);
        skippedList.push({ file: filePath, reason: result.reason });
      }
    }
  });
}

// Run
console.log('Scanning all components in src/app...\n');
walkDir(appDir);

console.log(`\n=== UPDATE SUMMARY ===\n`);
console.log(`Components updated: ${componentsUpdated}`);
console.log(`Components failed: ${componentsFailed}`);
console.log(`Components without icons: ${noIconsCount}`);

if (updatedList.length > 0) {
  console.log(
    `\nTotal icons across all components: ${updatedList.reduce((sum, c) => sum + c.icons, 0)}`,
  );
  console.log(`Updated components sample:`);
  updatedList.slice(0, 5).forEach((item) => {
    console.log(`  ${item.file.replace(/\\/g, '/')}`);
    console.log(
      `    Icons: ${item.icons} (Solar: ${item.solar}, Lucide: ${item.lucide}, Mynaui: ${item.mynaui}, Olkit: ${item.olkit})`,
    );
  });
  if (updatedList.length > 5) {
    console.log(`  ... and ${updatedList.length - 5} more components`);
  }
}

if (componentsFailed > 0) {
  console.log(`\nSkipped/Failed components:`);
  skippedList.forEach((item) => {
    console.log(`  ${item.file.replace(/\\/g, '/')} (${item.reason})`);
  });
}
