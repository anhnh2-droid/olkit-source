const fs = require('fs');
const path = require('path');

// Các symbol thuộc olkit-icons cần tách ra
const ICON_SYMBOLS = [
  'OlIcon',
  'OlIconShape',
  'OlIconStack',
  'OlIconService',
  'provideOlIconsByName',
  'IconShapeColor',
  'IconShapeSize',
  'IconShapeType',
];

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    if (fs.statSync(filePath).isDirectory()) {
      arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
    } else if (filePath.endsWith('.ts')) {
      arrayOfFiles.push(filePath);
    }
  });

  return arrayOfFiles;
}

function fixImports(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  // Regex tìm import từ @edmicro/olkit
  const importRegex = /import\s*\{([^}]+)\}\s*from\s*['"]@edmicro\/olkit['"]/g;
  
  let match;
  while ((match = importRegex.exec(original)) !== null) {
    const fullMatch = match[0];
    const imports = match[1];
    
    // Tách các symbol
    const symbols = imports.split(',').map(s => s.trim());
    
    // Phân loại: icon vs olkit
    const iconSymbols = symbols.filter(s => ICON_SYMBOLS.some(icon => s.includes(icon)));
    const olkitSymbols = symbols.filter(s => !ICON_SYMBOLS.some(icon => s.includes(icon)));
    
    // Nếu có icon symbols, cần tách
    if (iconSymbols.length > 0) {
      let replacement = '';
      
      if (olkitSymbols.length > 0) {
        // Cả 2 package đều cần
        replacement = `import { ${olkitSymbols.join(', ')} } from '@edmicro/olkit';\n`;
        replacement += `import { ${iconSymbols.join(', ')} } from '@edmicro/olkit-icons';`;
      } else {
        // Chỉ cần olkit-icons
        replacement = `import { ${iconSymbols.join(', ')} } from '@edmicro/olkit-icons';`;
      }
      
      content = content.replace(fullMatch, replacement);
    }
  }
  
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed: ${filePath}`);
    return true;
  }
  return false;
}

// Tìm tất cả file .ts trong src/
const files = getAllFiles(path.join(__dirname, 'src'));
let count = 0;

files.forEach(file => {
  if (fixImports(file)) {
    count++;
  }
});

console.log(`\nTotal files fixed: ${count}`);
