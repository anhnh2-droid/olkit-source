#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const appDir = 'src/app';
const icons = {
  solar: new Set(),
  lucide: new Set(),
  mynaui: new Set(),
  olkit: new Set(),
};
const componentFiles = [];
const updatedComponents = [];

// 1. Find all component files and extract icon names from HTML templates
function walkDir(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (file.endsWith('.component.ts') && !file.includes('.spec.')) {
      componentFiles.push(filePath);
      
      // Look for corresponding HTML template
      const componentDir = path.dirname(filePath);
      const htmlFiles = fs.readdirSync(componentDir).filter(f => f.endsWith('.html'));
      
      htmlFiles.forEach(htmlFile => {
        const htmlPath = path.join(componentDir, htmlFile);
        const htmlContent = fs.readFileSync(htmlPath, 'utf8');
        
        // Extract icon names from name="..." and icon="..."
        const iconMatches = htmlContent.matchAll(/(?:name|icon)="([^"]+)"/g);
        for (const match of iconMatches) {
          const iconName = match[1];
          
          // Categorize by collection
          if (iconName.startsWith('solar_') || iconName.startsWith('solar:')) {
            const normalized = iconName.replace(/:/g, '_').replace(/-/g, '_');
            icons.solar.add(normalized);
          } else if (iconName.startsWith('lucide_') || iconName.startsWith('lucide:')) {
            const normalized = iconName.replace(/:/g, '_').replace(/-/g, '_');
            icons.lucide.add(normalized);
          } else if (iconName.startsWith('mynaui_') || iconName.startsWith('mynaui:')) {
            const normalized = iconName.replace(/:/g, '_').replace(/-/g, '_');
            icons.mynaui.add(normalized);
          } else if (!iconName.includes('_') && iconName.length > 0) {
            // olkit collection (no prefix)
            icons.olkit.add(iconName);
          }
        }
      });
    }
  });
}

walkDir(appDir);

// 2. Output results
console.log('\n=== ICON NAMES FOUND ===\n');
console.log('SOLAR icons:', Array.from(icons.solar).sort().join(', '));
console.log('\nLUCIDE icons:', Array.from(icons.lucide).sort().join(', '));
console.log('\nMYNAUI icons:', Array.from(icons.mynaui).sort().join(', '));
console.log('\nOLKIT icons:', Array.from(icons.olkit).sort().join(', '));

console.log('\n=== COMPONENT FILES ===\n');
console.log(`Total components: ${componentFiles.length}`);
componentFiles.forEach(f => console.log(f));

console.log('\n=== ICON USAGE SUMMARY ===\n');
console.log(`Solar: ${icons.solar.size}`);
console.log(`Lucide: ${icons.lucide.size}`);
console.log(`Mynaui: ${icons.mynaui.size}`);
console.log(`Olkit: ${icons.olkit.size}`);
console.log(`Total: ${icons.solar.size + icons.lucide.size + icons.mynaui.size + icons.olkit.size}`);
