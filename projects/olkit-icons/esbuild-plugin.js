/**
 * ESBuild plugin for @edmicro/olkit-icons
 * 
 * Transform provideOlIconsByName() calls to direct imports for optimal tree-shaking.
 * 
 * Example transformation:
 * 
 * Input:
 *   provideOlIconsByName([['solar:home-2-linear'], ['olkit:logo']])
 * 
 * Output:
 *   import __olkit_icon_0 from '@edmicro/olkit-icons/collections/solar/home_2_linear';
 *   import __olkit_icon_1 from '@edmicro/olkit-icons/collections/olkit/logo';
 *   provideOlIcons({
 *     'solar:home-2-linear': __olkit_icon_0.SOLAR_HOME_2_LINEAR,
 *     'olkit:logo': __olkit_icon_1.OLKIT_LOGO
 *   })
 */

const fs = require('fs');
const path = require('path');

// Map icon name to file path and constant name
function getIconInfo(iconName) {
  let collection, name;
  const constMatch = iconName.match(/^(SOLAR|LUCIDE|MYNAUI|OLKIT)_(.+)$/i);
  if (constMatch) {
    collection = constMatch[1].toLowerCase();
    name = constMatch[2].toLowerCase().replace(/_/g, '-');
  } else if (iconName.includes(':')) {
    const match = iconName.match(/^([^:]+):(.+)$/);
    if (!match) {
      throw new Error(`Invalid icon name: ${iconName}. Expected format: "collection:icon-name"`);
    }
    collection = match[1];
    name = match[2];
  } else {
    collection = 'olkit';
    name = iconName;
  }
  
  // Convert icon name to filename (e.g., "home-2-linear" → "home_2_linear")
  const filename = name.replace(/-/g, '_');
  
  // Convert to constant name (e.g., "home_2_linear" → "SOLAR_HOME_2_LINEAR")
  const constantName = `${collection.toUpperCase()}_${filename.toUpperCase()}`;
  
  // Build import path
  const importPath = `@edmicro/olkit-icons/collections/${collection}/${filename}`;
  
  return { collection, filename, constantName, importPath };
}

// Extract icon names from provideOlIconsByName or provideOlIcons call
function extractIconNames(code) {
  // Match: provideOlIconsByName([...]) or provideOlIcons([...])
  const regex = /(?:provideOlIconsByName|provideOlIcons)\s*\(\s*\[([\s\S]*?)\]\s*\)/g;
  const icons = [];
  
  let match;
  while ((match = regex.exec(code)) !== null) {
    const argsStr = match[1];
    
    // Extract string literals (both 'single' and "double" quotes)
    const iconMatches = argsStr.matchAll(/['"]([^'"]+)['"]/g);
    
    for (const iconMatch of iconMatches) {
      icons.push(iconMatch[1]);
    }
  }
  
  return [...new Set(icons)];
}

// Transform code
function transformCode(code, iconNames) {
  if (iconNames.length === 0) return code;
  
  let transformed = code;
  const imports = [];
  const iconMap = {};
  
  // Generate imports and build icon map
  iconNames.forEach((iconName, index) => {
    try {
      const { importPath, constantName } = getIconInfo(iconName);
      const varName = `__olkit_icon_${index}`;
      
      imports.push(`import { ${constantName} as ${varName} } from '${importPath}';`);
      iconMap[iconName] = varName;
    } catch (error) {
      console.warn(`[olkit-icons] Warning: ${error.message}`);
    }
  });
  
  // Replace provideOlIconsByName / provideOlIcons with provideOlIcons
  const iconEntries = Object.entries(iconMap)
    .map(([name, ref]) => `    '${name}': ${ref}`)
    .join(',\n');
  
  const replacement = `provideOlIcons({\n${iconEntries}\n  })`;
  
  // Replace provideOlIconsByName([...])
  transformed = transformed.replace(
    /provideOlIconsByName\s*\(\s*\[[\s\S]*?\]\s*\)/g,
    replacement
  );

  // Replace provideOlIcons([...])
  transformed = transformed.replace(
    /provideOlIcons\s*\(\s*\[[\s\S]*?\]\s*\)/g,
    replacement
  );
  
  // Add imports at the top of the file
  if (imports.length > 0) {
    transformed = imports.join('\n') + '\n' + transformed;
  }
  
  return transformed;
}

// ESBuild plugin implementation
function createOlkitIconsPlugin() {
  return {
    name: 'olkit-icons-transform',
    setup(build) {
      // Only process TypeScript files that import from @edmicro/olkit-icons
      build.onLoad({ filter: /\.tsx?$/ }, async (args) => {
        const source = await fs.promises.readFile(args.path, 'utf8');
        
        // Skip if file doesn't use provideOlIconsByName or provideOlIcons
        if (!source.includes('provideOlIconsByName') && !source.includes('provideOlIcons')) {
          return null;
        }
        
        // Extract icon names
        const iconNames = extractIconNames(source);
        
        if (iconNames.length === 0) {
          return null;
        }
        
        // Transform code
        const transformed = transformCode(source, iconNames);
        
        return {
          contents: transformed,
          loader: 'ts',
        };
      });
    },
  };
}

const olkitIconsPlugin = createOlkitIconsPlugin;
const instance = createOlkitIconsPlugin();
olkitIconsPlugin.name = instance.name;
olkitIconsPlugin.setup = instance.setup;

module.exports = olkitIconsPlugin;
module.exports.default = olkitIconsPlugin;
module.exports.olkitIconsPlugin = olkitIconsPlugin;
