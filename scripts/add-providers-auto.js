#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const appDir = 'src/app';
let componentsUpdated = 0;
let componentsFailed = 0;
const updatedList = [];

// Icon data structure
const iconsByComponent = {};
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

// Regex patterns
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

    while ((match = propIconRegex.exec(htmlContent)) !== null) {
      const iconName = match[1];
      const categorized = categorizeIcon(iconName);
      if (categorized) {
        icons[categorized.collection].add(categorized.name);
      }
    }
  });

  return icons;
}

function hasProviders(componentContent) {
  return componentContent.includes('providers:');
}

function generateImportStatement(icons) {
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

function generateProvidersStatement(icons) {
  const allIcons = [
    ...Array.from(icons.solar),
    ...Array.from(icons.lucide),
    ...Array.from(icons.mynaui),
    ...Array.from(icons.olkit),
  ].sort();

  const iconNames = allIcons.join(', ');
  return `providers: [provideOlIcons({ ${iconNames} })]`;
}

function updateComponentFile(tsFilePath, icons) {
  let content = fs.readFileSync(tsFilePath, 'utf8');

  // Check if already has providers
  if (hasProviders(content)) {
    return { success: false, reason: 'already has providers' };
  }

  // Generate imports
  const importStatements = generateImportStatement(icons);
  if (importStatements.length === 0) {
    return { success: false, reason: 'no icons found' };
  }

  // Add provideOlIcons import
  const provideImport = `import { provideOlIcons } from '@edmicro/olkit-icons';`;

  // Find the last import statement
  const lastImportMatch = content.match(/import\s+.+from\s+['"][^'"]+['"]\;/g);
  if (!lastImportMatch) {
    return { success: false, reason: 'no imports found' };
  }

  const lastImport = lastImportMatch[lastImportMatch.length - 1];
  const lastImportIndex = content.lastIndexOf(lastImport);

  // Insert new imports after the last import
  const insertIndex = lastImportIndex + lastImport.length;
  const newImports = '\n' + provideImport + '\n' + importStatements.join('\n');
  content = content.slice(0, insertIndex) + newImports + content.slice(insertIndex);

  // Generate providers statement
  const providersStatement = generateProvidersStatement(icons);

  // Find @Component decorator and add providers
  const componentRegex = /@Component\s*\(\s*{([^}]*providers[^}]*}|[^}]*})/s;
  if (componentRegex.test(content)) {
    // Already has providers in this location, skip
    return { success: false, reason: 'providers already in decorator' };
  }

  // Add providers to @Component decorator
  const decoratorMatch = content.match(/@Component\s*\(\s*{/);
  if (!decoratorMatch) {
    return { success: false, reason: 'no @Component decorator found' };
  }

  const decoratorStart = content.indexOf('@Component');
  const decoratorBraceStart = content.indexOf('{', decoratorStart);

  // Find where to insert providers (before the closing brace or before templateUrl)
  const decoratorContent = content.slice(decoratorBraceStart);
  const templateUrlMatch = decoratorContent.match(/,?\s*templateUrl/);

  let insertPos;
  if (templateUrlMatch) {
    insertPos = decoratorBraceStart + decoratorContent.indexOf(templateUrlMatch[0]);
  } else {
    // Find closing brace
    let braceCount = 0;
    let foundStart = false;
    for (let i = decoratorBraceStart; i < content.length; i++) {
      if (content[i] === '{') {
        foundStart = true;
        braceCount++;
      } else if (content[i] === '}') {
        braceCount--;
        if (foundStart && braceCount === 0) {
          insertPos = i;
          break;
        }
      }
    }
  }

  if (!insertPos) {
    return { success: false, reason: 'could not find insert position' };
  }

  // Insert providers
  content = content.slice(0, insertPos) + `,\n    ${providersStatement}` + content.slice(insertPos);

  // Write back
  fs.writeFileSync(tsFilePath, content, 'utf8');
  return { success: true };
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (file.endsWith('.component.ts') && !file.includes('.spec.')) {
      // Extract icons
      const icons = extractIconsFromComponent(filePath);
      const totalIcons =
        icons.solar.size + icons.lucide.size + icons.mynaui.size + icons.olkit.size;

      if (totalIcons > 0) {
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
        }
      }
    }
  });
}

// Run
console.log('Starting to update components with providers...\n');
walkDir(appDir);

console.log(`\n=== UPDATE SUMMARY ===\n`);
console.log(`Components updated: ${componentsUpdated}`);
console.log(`Components failed: ${componentsFailed}`);
console.log(`\nUpdated components:`);
updatedList.forEach((item) => {
  console.log(`  ${item.file.replace(/\\/g, '/')}`);
  console.log(
    `    Total icons: ${item.icons} (Solar: ${item.solar}, Lucide: ${item.lucide}, Mynaui: ${item.mynaui}, Olkit: ${item.olkit})`,
  );
});
