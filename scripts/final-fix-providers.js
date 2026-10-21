#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const appDir = 'src/app';
let componentsUpdated = 0;
let componentsFailed = 0;
const updatedList = [];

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
    // Ignore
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
  
  return content;
}

function updateComponentFile(tsFilePath, icons) {
  let content = fs.readFileSync(tsFilePath, 'utf8');
  
  // Remove any existing malformed providers
  content = removeExistingProviders(content);
  
  // Check if has custom providers
  if (hasProviders(content) && !content.includes('provideOlIcons')) {
    return { success: false, reason: 'has custom providers' };
  }
  
  // Check if we have icons
  const hasAnyIcons = Object.values(icons).some(s => s.size > 0);
  if (!hasAnyIcons) {
    return { success: false, reason: 'no icons found' };
  }
  
  // Generate imports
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
  
  // Add imports at beginning if not present
  if (!content.includes('import { provideOlIcons }')) {
    content = provideOlIconsImport + '\n' + content;
  }
  
  // Add icon imports before @Component
  const componentIdx = content.indexOf('@Component');
  if (componentIdx > 0) {
    const importsToAdd = imports.join('\n');
    content = content.substring(0, componentIdx) + importsToAdd + '\n' + content.substring(componentIdx);
  }
  
  // Now add providers to decorator
  // Find @Component({ ... }) and insert providers
  const regex = /(@Component\s*\(\s*\{)([\s\S]*?)(\n\s*\}\s*\))/;
  const match = content.match(regex);
  
  if (!match) {
    return { success: false, reason: 'no @Component decorator found' };
  }
  
  const providerObj = providerIcons.sort().join(', ');
  const providerLine = `  providers: [provideOlIcons({ ${providerObj} })],`;
  
  content = content.replace(regex, (fullMatch, open, decoratorContent, close) => {
    // Check if decoratorContent ends with comma
    const trimmed = decoratorContent.trimEnd();
    let newContent = decoratorContent;
    
    if (!trimmed.endsWith(',')) {
      newContent = trimmed + ',';
    }
    
    return open + newContent + '\n' + providerLine + close;
  });
  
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
            console.log(`✓ ${filePath}`);
          }
        } catch (error) {
          componentsFailed++;
          console.error(`✗ ${filePath}: ${error.message}`);
        }
      }
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

console.log('Fixing providers...\n');
processComponentsInDir(appDir);

console.log(`\n✓ Updated: ${componentsUpdated}`);
console.log(`✗ Failed: ${componentsFailed}`);
const totalIcons = updatedList.reduce((sum, item) => sum + item.icons, 0);
console.log(`Total icons: ${totalIcons}`);
