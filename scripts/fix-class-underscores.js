const fs = require('fs');
const path = require('path');

let totalReplacements = 0;
let filesModified = 0;

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // Skip node_modules, dist, .angular
      if (file === 'node_modules' || file === 'dist' || file === '.angular') {
        return;
      }
      walkDir(filePath);
    } else if (stat.isFile() && (file.endsWith('.html') || file.endsWith('.ts'))) {
      processFile(filePath);
    }
  });
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  const originalContent = content;
  
  // Fix class attributes with underscores (but not icon names)
  // Pattern: class=['"]...with_underscores...['"]
  // We'll replace underscores with hyphens in class values
  
  // 1. Replace class='..._...' patterns
  content = content.replace(/class='([^']*)_([^']*)'/g, (match, before, after) => {
    // Don't replace if it's an icon name attribute
    if (match.includes("name=") || match.includes("lucide_") || match.includes("solar_")) {
      return match;
    }
    return `class='${before}-${after}'`;
  });
  
  // 2. Replace class="..._..." patterns
  content = content.replace(/class="([^"]*)_([^"]*)"/g, (match, before, after) => {
    if (match.includes("name=") || match.includes("lucide_") || match.includes("solar_")) {
      return match;
    }
    return `class="${before}-${after}"`;
  });
  
  // 3. Replace [class.something_name]="condition" patterns
  content = content.replace(/\[class\.([a-zA-Z0-9]+)_([a-zA-Z0-9\-:]*)\]/g, '[class.$1-$2]');
  
  // More comprehensive approach: fix all underscores in class values
  // Match the full class attribute with multiple underscores
  const classRegex = /class=['"]([^'"]*(?:_[^'"]*)+)['"]/g;
  let match;
  let replacementCount = 0;
  
  content = originalContent.replace(classRegex, (fullMatch, classValue) => {
    // Split to check if this looks like an icon name (skip if it does)
    const hasIconNameAttr = fullMatch.includes('name=');
    if (hasIconNameAttr && (classValue.includes('lucide_') || classValue.includes('solar_'))) {
      return fullMatch;
    }
    
    // Replace all underscores with hyphens in the class value
    const newClassValue = classValue.replace(/_/g, '-');
    const quote = fullMatch.includes('"') ? '"' : "'";
    replacementCount++;
    return `class=${quote}${newClassValue}${quote}`;
  });
  
  if (replacementCount > 0) {
    fs.writeFileSync(filePath, content, 'utf-8');
    filesModified++;
    totalReplacements += replacementCount;
    console.log(`✓ ${path.relative(process.cwd(), filePath)}: ${replacementCount} replacements`);
  }
}

const srcDir = path.join(__dirname, 'src', 'app');
walkDir(srcDir);

console.log(`\n✅ Completed!`);
console.log(`📊 Files modified: ${filesModified}`);
console.log(`📝 Total class replacements: ${totalReplacements}`);
