#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const appDir = 'src/app';
let componentsReverted = 0;

function removeExistingProviders(content) {
  // Remove provideOlIcons imports
  content = content.replace(/import\s*{\s*provideOlIcons\s*}\s*from\s*['"]@edmicro\/olkit-icons['"];\s*\n*/g, '');
  
  // Remove icon imports from collections
  content = content.replace(/import\s*{\s*[^}]*\s*}\s*from\s*['"]@edmicro\/olkit-icons\/(solar|lucide|mynaui|olkit)['"];\s*\n*/g, '');
  
  // Remove providers array from decorator
  content = content.replace(/,\s*providers\s*:\s*\[\s*provideOlIcons\s*\([^)]*\)\s*\]/g, '');
  content = content.replace(/providers\s*:\s*\[\s*provideOlIcons\s*\([^)]*\)\s*,\s*/g, '');
  content = content.replace(/providers\s*:\s*\[\s*provideOlIcons\s*\([^)]*\)\s*\]/g, '');
  
  // Clean up any extra commas
  content = content.replace(/,\s*,/g, ',');
  content = content.replace(/\{\s*,/g, '{');
  content = content.replace(/,\s*\}/g, '}');
  
  return content;
}

function isComponentFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return /@Component\s*\(/.test(content) && content.includes('provideOlIcons');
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
          let content = fs.readFileSync(filePath, 'utf8');
          const originalContent = content;
          
          content = removeExistingProviders(content);
          
          if (content !== originalContent) {
            fs.writeFileSync(filePath, content, 'utf8');
            componentsReverted++;
            console.log(`✓ Reverted: ${filePath}`);
          }
        } catch (error) {
          console.error(`✗ Error reverting ${filePath}:`, error.message);
        }
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error.message);
  }
}

console.log('Starting revert of bad providers...\n');
processComponentsInDir(appDir);

console.log(`\n✓ Components reverted: ${componentsReverted}`);
