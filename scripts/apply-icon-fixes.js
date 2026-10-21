const fs = require('fs');
const path = require('path');

const plan = JSON.parse(fs.readFileSync('icon_fix_plan.json', 'utf-8'));

// Hàm để tìm vị trí cần insert import
function findImportInsertPoint(content) {
  // Tìm dòng cuối cùng của import
  const importMatches = content.match(/^import\s+.*?from\s+['"][^'"]+['"];?$/gm);
  if (importMatches && importMatches.length > 0) {
    const lastImport = importMatches[importMatches.length - 1];
    const lastImportIndex = content.lastIndexOf(lastImport);
    const lineEnd = content.indexOf('\n', lastImportIndex);
    return lineEnd > -1 ? lineEnd + 1 : lastImportIndex + lastImport.length;
  }
  return 0;
}

// Hàm để tìm và update @Component decorator
function updateComponentDecorator(content, iconImports, providerObject) {
  // Tìm @Component({...})
  const componentRegex = /@Component\s*\(\s*\{([\s\S]*?)\}\s*\)/;
  const match = content.match(componentRegex);
  
  if (!match) {
    console.error('Could not find @Component decorator');
    return content;
  }
  
  const fullDecorator = match[0];
  const decoratorContent = match[1];
  
  // Kiểm xem nếu đã có providers
  const hasProviders = /providers\s*:/.test(decoratorContent);
  
  let newProviderLine;
  if (hasProviders) {
    // Update existing providers
    const providersRegex = /providers\s*:\s*\[([\s\S]*?)\]/;
    const providersMatch = decoratorContent.match(providersRegex);
    if (providersMatch) {
      const existingProviders = providersMatch[1].trim();
      const provideOlIcons = `provideOlIcons({ ${Object.keys(providerObject).join(', ')} })`;
      newProviderLine = `providers: [\n    provideOlIcons(${JSON.stringify(providerObject)}),\n    ${existingProviders}\n  ]`;
    }
  } else {
    // Add new providers
    newProviderLine = `providers: [provideOlIcons(${JSON.stringify(providerObject)})]`;
  }
  
  // Replace decorator
  const newDecorator = fullDecorator.replace(
    /@Component\s*\(\s*\{([\s\S]*?)\}\s*\)/,
    (match) => {
      if (newProviderLine) {
        if (decoratorContent.includes('providers')) {
          return match.replace(/providers\s*:\s*\[[\s\S]*?\]/, newProviderLine);
        } else {
          // Add providers to decorator
          const insertBefore = match.lastIndexOf('}');
          return match.slice(0, insertBefore) + `,\n  ${newProviderLine}\n  ` + match.slice(insertBefore);
        }
      }
      return match;
    }
  );
  
  return content.replace(fullDecorator, newDecorator);
}

const fixedComponents = [];
let totalIconsAdded = 0;

for (const comp of plan) {
  if (!comp.hasCustom) {
    console.log(`⊘ ${comp.component}: CORE_ICONS only (skip)`);
    continue;
  }
  
  // Tìm .ts file
  const tsFile = path.join(comp.componentDir, comp.component + '.component.ts');
  
  if (!fs.existsSync(tsFile)) {
    console.log(`✗ ${comp.component}: File not found: ${tsFile}`);
    continue;
  }
  
  let content = fs.readFileSync(tsFile, 'utf-8');
  const originalContent = content;
  
  // Bước 1: Add imports cho provideOlIcons
  if (!content.includes("import { provideOlIcons } from '@edmicro/olkit-icons';")) {
    const importLine = "import { provideOlIcons } from '@edmicro/olkit-icons';\n";
    content = importLine + content;
  }
  
  // Bước 2: Add imports cho icons từ collections
  const insertPoint = findImportInsertPoint(content);
  const importsToAdd = comp.imports.join('\n');
  
  if (importsToAdd && !content.includes(importsToAdd)) {
    content = content.slice(0, insertPoint) + importsToAdd + '\n' + content.slice(insertPoint);
  }
  
  // Bước 3: Update @Component decorator với providers
  const newContent = updateComponentDecorator(content, comp.imports, comp.providersObject);
  
  if (newContent !== originalContent) {
    fs.writeFileSync(tsFile, newContent, 'utf-8');
    console.log(`✓ ${comp.component}: Fixed`);
    
    fixedComponents.push({
      component: comp.component,
      path: tsFile,
      iconsAdded: Object.keys(comp.providersObject).length,
      lucide: comp.classified.lucide.length,
      solar: comp.classified.solar.length,
      mynaui: comp.classified.mynaui.length
    });
    
    totalIconsAdded += Object.keys(comp.providersObject).length;
  } else {
    console.log(`~ ${comp.component}: No changes needed`);
  }
}

console.log('\n' + '='.repeat(80));
console.log(`\nSUMMARY:`);
console.log(`Components fixed: ${fixedComponents.length}`);
console.log(`Total custom icons added: ${totalIconsAdded}`);

if (fixedComponents.length > 0) {
  console.log('\nDetails:');
  fixedComponents.forEach(c => {
    console.log(`  - ${c.component}: ${c.lucide} lucide, ${c.solar} solar, ${c.mynaui} mynaui`);
  });
}

fs.writeFileSync('icon_fix_results.json', JSON.stringify(fixedComponents, null, 2));
