/**
 * Vite plugin to transform provideOlIconsByName() calls into static imports
 * 
 * Transforms:
 *   provideOlIconsByName([['solar:home-2-linear'], ['olkit:logo']])
 * 
 * Into:
 *   import __icon_0 from '@edmicro/olkit-icons/collections/solar/home_2_linear';
 *   import __icon_1 from '@edmicro/olkit-icons/collections/olkit/logo';
 *   provideOlIcons({ 'solar:home-2-linear': __icon_0, 'olkit:logo': __icon_1 })
 * 
 * This enables true tree-shaking: only used icons are bundled.
 */

import type { Plugin } from 'vite';
import MagicString from 'magic-string';

interface IconReference {
  collection: string;
  name: string;
  fullName: string;
  varName: string;
  importPath: string;
}

/**
 * Parse icon name like 'solar:home-2-linear' or 'logo' (olkit assumed)
 */
function parseIconName(iconName: string): { collection: string; name: string } {
  const trimmed = iconName.trim();
  
  if (trimmed.includes(':')) {
    const [collection, name] = trimmed.split(':', 2);
    return { collection: collection.trim(), name: name.trim() };
  }
  
  // Default to olkit if no prefix
  return { collection: 'olkit', name: trimmed };
}

/**
 * Convert kebab-case icon name to snake_case filename
 */
function iconNameToFilename(name: string): string {
  return name.replace(/-/g, '_');
}

/**
 * Extract icon names from provideOlIconsByName([...]) calls
 */
function extractIconNames(code: string): string[] {
  const iconNames: string[] = [];
  
  // Match: provideOlIconsByName([...])
  const regex = /provideOlIconsByName\s*\(\s*\[\s*([^\]]*)\]\s*\)/g;
  let match;
  
  while ((match = regex.exec(code)) !== null) {
    const arrayContent = match[1];
    
    // Match: ['icon-name'] or ["icon-name"]
    const iconRegex = /['"]([^'"]+)['"]/g;
    let iconMatch;
    
    while ((iconMatch = iconRegex.exec(arrayContent)) !== null) {
      iconNames.push(iconMatch[1]);
    }
  }
  
  return iconNames;
}

/**
 * Build icon references with import paths
 */
function buildIconReferences(iconNames: string[]): IconReference[] {
  return iconNames.map((fullName, index) => {
    const { collection, name } = parseIconName(fullName);
    const filename = iconNameToFilename(name);
    const varName = `__icon_${index}`;
    const importPath = `@edmicro/olkit-icons/collections/${collection}/${filename}`;
    
    return {
      collection,
      name,
      fullName,
      varName,
      importPath
    };
  });
}

/**
 * Generate import statements
 */
function generateImports(refs: IconReference[]): string {
  return refs
    .map(ref => {
      // Import the constant (e.g., SOLAR_HOME_2_LINEAR)
      const constName = `${ref.collection.toUpperCase()}_${iconNameToFilename(ref.name).toUpperCase()}`;
      return `import { ${constName} as ${ref.varName} } from '${ref.importPath}';`;
    })
    .join('\n');
}

/**
 * Generate provideOlIcons({ ... }) call
 */
function generateProvideCall(refs: IconReference[]): string {
  const entries = refs
    .map(ref => `'${ref.fullName}': ${ref.varName}`)
    .join(', ');
  
  return `provideOlIcons({ ${entries} })`;
}

export function iconTransformPlugin(): Plugin {
  return {
    name: 'vite-plugin-icon-transform',
    
    enforce: 'pre', // Run before other plugins
    
    transform(code: string, id: string) {
      // Only transform TypeScript files
      if (!id.endsWith('.ts') && !id.endsWith('.tsx')) {
        return null;
      }
      
      // Skip if no provideOlIconsByName calls
      if (!code.includes('provideOlIconsByName')) {
        return null;
      }
      
      const iconNames = extractIconNames(code);
      
      // No icons found
      if (iconNames.length === 0) {
        return null;
      }
      
      const refs = buildIconReferences(iconNames);
      const imports = generateImports(refs);
      const provideCall = generateProvideCall(refs);
      
      const s = new MagicString(code);
      
      // Find the first import statement to insert our imports after it
      const firstImportMatch = code.match(/^import\s+.*?from\s+['"][^'"]+['"];?\s*$/m);
      const insertPos = firstImportMatch 
        ? code.indexOf(firstImportMatch[0]) + firstImportMatch[0].length
        : 0;
      
      // Insert imports
      s.appendLeft(insertPos, '\n' + imports + '\n');
      
      // Replace provideOlIconsByName([...]) with provideOlIcons({...})
      const regex = /provideOlIconsByName\s*\(\s*\[[^\]]*\]\s*\)/g;
      let match;
      
      while ((match = regex.exec(code)) !== null) {
        s.overwrite(match.index, match.index + match[0].length, provideCall);
      }
      
      return {
        code: s.toString(),
        map: s.generateMap({ hires: true })
      };
    }
  };
}
