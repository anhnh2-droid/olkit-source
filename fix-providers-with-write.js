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
  'bell', 'book', 'bookmark', 'calculator', 'calendar', 'code', 'document', 'download',
  'export', 'eye', 'folder', 'heart', 'home', 'image', 'inbox', 'info', 'layers',
  'letter', 'lock', 'logout', 'moon', 'notebook', 'palette', 'pen', 'ruler', 
  'settings', 'star', 'user', 'video', 'widget', 'smile', 'check_circle_filled',
  'close_circle_filled', 'refresh_cw', 'more_vert', 'search', 'sun', 'magnifier'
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
    const htmlFiles = fs.readdirSync(componentDir).filter(f => f.endsWith('.html'));
    
    htmlFiles.forEach(htmlFile => {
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
  content = content.replace(/import\s*{\s*provideOlIcons\s*}\s*from\s*['"]@edmicro\/olkit-icons['"];\s*\n*/g, '');
  content = content.replace(/import\s*{\s*[^}]*\s*}\s*from\s*['"]@edmicro\/olkit-icons\/(solar|lucide|mynaui|olkit)['"];\s*\n*/g, '');
  content = content.replace(/,\s*providers\s*:\s*\[\s*provideOlIcons\s*\([^)]*\)\s*\]/g, '');
  content = content.replace(/providers\s*:\s*\[\s*provideOlIcons\s*\([^)]*\)\s*,\s*/g, '');
  content = content.replace(/providers\s*:\s*\[\s*provideOlIcons\s*\([^)]*\)\s*\]/g, '');
  content = content.replace(/,\s*,/g, ',');
  content = content.replace(/\{\s*,/g, '{');
  content = content.replace(/,\s*\}/g, '}');
  
  return content;
}

function updateComponentFile(tsFilePath, icons) {
  let content = fs.readFileSync(tsFilePath, 'utf8');
  
  // First remove any existing malformed providers
  content = removeExistingProviders(content);
  
  // Check if still has valid providers (from user, not auto-generated)
  if (hasProviders(content) && !content.includes('provideOlIcons')) {
    return { success: false, reason: 'has custom providers' };
  }
  
  // Check if we have icons to add
  const hasAnyIcons = Object.values(icons).some(s => s.size > 0);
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
  
  // Insert imports - find last import and add after it
  const lines = content.split('\n');
  let lastImportIdx = -1;
  
  for (let i = 0; i < lines.length; i++) {
    if (/^import\s+/.test(lines[i]) && /\s+from\s+/.test(lines[i])) {
      lastImportIdx = i;
    }
  }
  
  if (lastImportIdx >= 0) {
    // Add icon imports after last import
    lines.splice(lastImportIdx + 1, 0, ...imports);
    
    // Add provideOlIcons import if not already present
    if (!content.includes('provideOlIcons')) {
      lines.splice(0, 0, provideOlIconsImport);
    }
  } else {
    // No imports found, add at beginning
    lines.unshift(provideOlIconsImport);
    lines.splice(1, 0, ...imports);
  }
  
  content = lines.join('\n');
  
  // Now add providers to @Component decorator
  // Find @Component({ and match until })
  const componentMatch = content.match(/@Component\s*\(\s*\{[\s\S]*?\n\s*\}\s*\)/);
  if (!componentMatch) {
    return { success: false, reason: 'no @Component decorator found' };
  }
  
  // Generate provider object
  const providerObj = providerIcons.sort().join(', ');
  const providerLine = `  providers: [provideOlIcons({ ${providerObj} })],`;
  
  // Replace decorator to add providers
  content = content.replace(
    /@Component\s*\(\s*\{([\s\S]*?)\n(\s*)\}\s*\)/,
    (match, decoratorContent, indent) => {
      // Make sure last line in decorator ends with comma if not already
      const trimmed = decoratorContent.trimEnd();
      let newContent = decoratorContent;
      
      if (!trimmed.endsWith(',') && !trimmed.endsWith('{')) {
        newContent = trimmed + ',\n';
      } else if (!trimmed.endsWith('\n')) {
        newContent = newContent.trimEnd() + '\n';
      }
      
      return `@Component({\n${newContent}${providerLine}\n})`;
    }
  );
  
  // Write file
  fs.writeFileSync(tsFilePath, content, 'utf8');
  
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
        if (!isComponentFile(filePath)) continue;
        
        try {
          const icons = extractIconsFromComponent(filePath);
          const result = updateComponentFile(filePath, icons);
          
          if (result.success) {
            componentsUpdated++;
            updatedList.push({
              file: path.relative(appDir, filePath),
              icons: result.iconCount
            });
            console.log(`✓ Updated: ${filePath}`);
          } else {
            failedList.push({
              file: path.relative(appDir, filePath),
              reason: result.reason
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

console.log('Starting component provider fix (with file write)...\n');
processComponentsInDir(appDir);

console.log('\n========== SUMMARY ==========');
console.log(`✓ Components updated: ${componentsUpdated}`);
console.log(`✗ Components failed: ${componentsFailed}`);
console.log(`⊘ Components skipped: ${failedList.length}`);
console.log(`\nUpdated components (with icon count):`);
updatedList.forEach(item => {
  console.log(`  - ${item.file} (${item.icons} icons)`);
});

if (failedList.length > 0 && failedList.length <= 20) {
  console.log(`\nSkipped components (first 20):`);
  failedList.slice(0, 20).forEach(item => {
    console.log(`  - ${item.file} (${item.reason})`);
  });
}

const totalIcons = updatedList.reduce((sum, item) => sum + item.icons, 0);
console.log(`\nTotal icons added: ${totalIcons}`);
