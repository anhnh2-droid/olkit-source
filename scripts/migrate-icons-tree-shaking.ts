#!/usr/bin/env tsx
/**
 * Migration Script: Icons Tree-Shaking Architecture
 * 
 * Converts icons from single bundle (icons.data.ts) to tree-shakeable individual exports
 * - Parse icons.data.ts (OLKit pre-bundled icons)
 * - Parse Iconify JSON collections (solar, mynaui, olkit)
 * - Generate tree-shakeable TypeScript files grouped by category
 * - Generate registry with lazy getters
 * 
 * @see documents/MIGRATION-ICONS-TREE-SHAKING.md
 */

import * as fs from 'fs';
import * as path from 'path';

interface IconData {
  name: string;
  category: string;
  variant: string;
  svg: string;
  collection: string;
}

interface IconifyIcon {
  body: string;
  width?: number;
  height?: number;
}

interface IconifyCollection {
  prefix: string;
  width?: number;
  height?: number;
  icons: Record<string, IconifyIcon>;
  aliases?: Record<string, { parent: string }>;
}

interface CatalogEntry {
  prefix: string;
  icons: [string, string, string][]; // [name, category, variant]
}

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ICON_LIB_PATH = path.join(PROJECT_ROOT, 'projects/olkit/src/lib/icon');
const COLLECTIONS_PATH = path.join(ICON_LIB_PATH, 'collections');
const ASSETS_ICONIFY_PATH = path.join(PROJECT_ROOT, 'src/assets/iconify');

// Category mapping để group icons
const CATEGORY_FILE_MAP: Record<string, string> = {
  'navigation': 'arrows',
  'arrows': 'arrows',
  'arrows-action': 'arrows-action',
  'foundation': 'design-tools',
  'design-tools': 'design-tools',
  'interface': 'essentional-ui',
  'essentional-ui': 'essentional-ui',
  'files': 'files',
  'file-types': 'file-types',
  'folders': 'folders',
  'like': 'like',
  'communication': 'messages',
  'messages-conversation': 'messages',
  'notifications': 'notifications',
  'education': 'school',
  'school': 'school',
  'search': 'search',
  'security': 'security',
  'settings-fine-tuning': 'settings',
  'time': 'time',
  'users': 'users',
  'status': 'weather',
  'weather': 'weather',
};

/**
 * Step 1: Parse icons.data.ts và extract icons
 */
function parseIconsData(): Map<string, IconData[]> {
  console.log('📖 Parsing icons.data.ts...');
  
  const iconsByCategory = new Map<string, IconData[]>();
  const iconsDataPath = path.join(ICON_LIB_PATH, 'icons.data.ts');
  const content = fs.readFileSync(iconsDataPath, 'utf-8');
  
  // Extract icons từ OL_ICONS object
  const iconPattern = /'([^']+)':\s*\{[^}]*name:\s*'([^']+)'[^}]*category:\s*'([^']+)'[^}]*variant:\s*'([^']+)'[^}]*svg:\s*'([^']*(?:'[^']*)*?)'/gs;
  
  let match;
  let count = 0;
  
  while ((match = iconPattern.exec(content)) !== null) {
    const [, key, name, category, variant, svg] = match;
    
    // Skip nếu không có SVG
    if (!svg || svg.trim() === '') continue;
    
    const fileName = CATEGORY_FILE_MAP[category] || 'misc';
    
    if (!iconsByCategory.has(fileName)) {
      iconsByCategory.set(fileName, []);
    }
    
    iconsByCategory.get(fileName)!.push({
      name: key,
      category: fileName,
      variant,
      svg: svg.replace(/\\'/g, "'").replace(/\\"/g, '"'),
      collection: 'olkit'
    });
    
    count++;
  }
  
  console.log(`✅ Parsed ${count} icons from icons.data.ts`);
  console.log(`📦 Categories: ${Array.from(iconsByCategory.keys()).join(', ')}`);
  
  return iconsByCategory;
}

/**
 * Step 2: Parse Iconify JSON collections
 */
function parseIconifyCollection(collectionName: string): Map<string, IconData[]> {
  console.log(`\n📖 Parsing ${collectionName} collection...`);
  
  const iconsByCategory = new Map<string, IconData[]>();
  const iconsJsonPath = path.join(ASSETS_ICONIFY_PATH, collectionName, 'icons.json');
  const catalogJsonPath = path.join(ASSETS_ICONIFY_PATH, collectionName, 'catalog.json');
  
  if (!fs.existsSync(iconsJsonPath)) {
    console.warn(`⚠️  ${iconsJsonPath} not found, skipping...`);
    return iconsByCategory;
  }
  
  const iconsData: IconifyCollection = JSON.parse(fs.readFileSync(iconsJsonPath, 'utf-8'));
  let catalog: CatalogEntry | null = null;
  
  if (fs.existsSync(catalogJsonPath)) {
    catalog = JSON.parse(fs.readFileSync(catalogJsonPath, 'utf-8'));
  }
  
  // Build category map từ catalog
  const categoryMap = new Map<string, string>();
  if (catalog && catalog.icons) {
    catalog.icons.forEach(([name, category]) => {
      categoryMap.set(name, category);
    });
  }
  
  let count = 0;
  
  // Process icons
  Object.entries(iconsData.icons).forEach(([iconName, iconData]) => {
    const width = iconData.width || iconsData.width || 24;
    const height = iconData.height || iconsData.height || 24;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${iconData.body}</svg>`;
    
    const rawCategory = categoryMap.get(iconName) || 'misc';
    const fileName = CATEGORY_FILE_MAP[rawCategory.toLowerCase().replace(/\s+/g, '-')] || 'misc';
    
    if (!iconsByCategory.has(fileName)) {
      iconsByCategory.set(fileName, []);
    }
    
    iconsByCategory.get(fileName)!.push({
      name: iconName,
      category: fileName,
      variant: 'linear',
      svg,
      collection: collectionName
    });
    
    count++;
  });
  
  console.log(`✅ Parsed ${count} icons from ${collectionName}`);
  console.log(`📦 Categories: ${Array.from(iconsByCategory.keys()).join(', ')}`);
  
  return iconsByCategory;
}

/**
 * Step 3: Generate tree-shakeable TypeScript files
 */
function generateIconsFile(
  collectionName: string,
  categoryName: string,
  icons: IconData[]
): void {
  const prefix = collectionName.toUpperCase();
  const lines: string[] = [];
  
  lines.push(`/**`);
  lines.push(` * ${collectionName.charAt(0).toUpperCase() + collectionName.slice(1)} Icons - ${categoryName}`);
  lines.push(` * Tree-shakeable individual exports`);
  lines.push(` * Auto-generated from migration script`);
  lines.push(` */`);
  lines.push('');
  
  icons.forEach((icon) => {
    const varName = `${prefix}_${icon.name.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
    const escapedSvg = icon.svg.replace(/`/g, '\\`').replace(/\$/g, '\\$');
    lines.push(`export const ${varName} = \`${escapedSvg}\`;`);
    lines.push('');
  });
  
  const collectionDir = path.join(COLLECTIONS_PATH, collectionName);
  if (!fs.existsSync(collectionDir)) {
    fs.mkdirSync(collectionDir, { recursive: true });
  }
  
  const filePath = path.join(collectionDir, `${categoryName}.icons.ts`);
  fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
  
  console.log(`  ✓ Generated ${categoryName}.icons.ts (${icons.length} icons)`);
}

/**
 * Step 4: Generate barrel exports (index.ts)
 */
function generateBarrelExport(collectionName: string, categories: string[]): void {
  const lines: string[] = [];
  
  lines.push(`/**`);
  lines.push(` * ${collectionName.charAt(0).toUpperCase() + collectionName.slice(1)} Icons - Barrel Export`);
  lines.push(` * Tree-shakeable exports`);
  lines.push(` */`);
  lines.push('');
  
  categories.sort().forEach((category) => {
    lines.push(`export * from './${category}.icons';`);
  });
  
  const collectionDir = path.join(COLLECTIONS_PATH, collectionName);
  const indexPath = path.join(collectionDir, 'index.ts');
  fs.writeFileSync(indexPath, lines.join('\n'), 'utf-8');
  
  console.log(`  ✓ Generated index.ts`);
}

/**
 * Step 5: Generate icons.registry.ts với lazy getters
 */
function generateRegistry(allIcons: Map<string, { collection: string; varName: string }>): void {
  console.log('\n📝 Generating icons.registry.ts...');
  
  const lines: string[] = [];
  
  lines.push(`/**`);
  lines.push(` * Icons Registry - Lazy Getter Map`);
  lines.push(` * Tree-shakeable architecture: Only imported icons are bundled`);
  lines.push(` * Auto-generated from migration script`);
  lines.push(` */`);
  lines.push('');
  
  // Import statements
  const collections = new Set<string>();
  allIcons.forEach((info) => collections.add(info.collection));
  
  Array.from(collections).sort().forEach((collection) => {
    lines.push(`import * as ${collection.charAt(0).toUpperCase() + collection.slice(1)} from './collections/${collection}';`);
  });
  
  lines.push('');
  lines.push(`/**`);
  lines.push(` * Registry map: icon name → lazy getter function`);
  lines.push(` * Bundler will tree-shake unused icons automatically`);
  lines.push(` */`);
  lines.push(`export const ICONS_REGISTRY: Record<string, () => string> = {`);
  
  const entries: string[] = [];
  allIcons.forEach((info, iconName) => {
    const collectionVar = info.collection.charAt(0).toUpperCase() + info.collection.slice(1);
    entries.push(`  '${iconName}': () => ${collectionVar}.${info.varName}`);
  });
  
  lines.push(entries.join(',\n'));
  lines.push(`};`);
  
  const registryPath = path.join(ICON_LIB_PATH, 'icons.registry.ts');
  fs.writeFileSync(registryPath, lines.join('\n'), 'utf-8');
  
  console.log(`✅ Generated icons.registry.ts (${allIcons.size} icons)`);
}

/**
 * Step 6: Generate icon-metadata.ts với metadata cho docs
 */
function generateMetadata(allIconsData: Map<string, IconData>): void {
  console.log('\n📝 Generating icon-metadata.ts...');
  
  const lines: string[] = [];
  
  lines.push(`/**`);
  lines.push(` * Icon Metadata - Thông tin bổ sung cho Icons Docs`);
  lines.push(` * Riêng biệt với SVG strings để tối ưu tree-shaking`);
  lines.push(` * File này KHÔNG được import vào runtime code, chỉ dùng cho docs/dev tools`);
  lines.push(` * Auto-generated from migration script`);
  lines.push(` */`);
  lines.push('');
  
  lines.push(`export interface IconMetadata {`);
  lines.push(`  name: string;`);
  lines.push(`  label?: string;`);
  lines.push(`  category: string;`);
  lines.push(`  variant?: string;`);
  lines.push(`  keywords?: string[];`);
  lines.push(`  isMulticolor?: boolean;`);
  lines.push(`  collection: 'olkit' | 'solar' | 'mynaui';`);
  lines.push(`}`);
  lines.push('');
  
  lines.push(`export const ICON_METADATA: Record<string, IconMetadata> = {`);
  
  const entries: string[] = [];
  allIconsData.forEach((iconData, iconKey) => {
    const label = iconData.name
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    
    const keywordsStr = `['${iconData.name}', '${iconData.category}', '${iconData.variant}']`;
    
    const entryLines = [
      `  '${iconKey}': {`,
      `    name: '${iconData.name}',`,
      `    label: '${label}',`,
      `    category: '${iconData.category}',`,
      `    variant: '${iconData.variant}',`,
      `    keywords: ${keywordsStr},`
    ];
    
    // Add isMulticolor if true
    if (iconData.isMulticolor) {
      entryLines.push(`    isMulticolor: true,`);
    }
    
    entryLines.push(`    collection: '${iconData.collection}'`);
    entryLines.push(`  }`);
    
    entries.push(entryLines.join('\n'));
  });
  
  // Join entries with comma BETWEEN objects, not inside
  const joinedEntries = entries.join(',\n');
  lines.push(joinedEntries);
  lines.push(`};`);
  lines.push('');
  
  // Helper functions
  lines.push(`export function getIconMetadata(name: string): IconMetadata | undefined {`);
  lines.push(`  return ICON_METADATA[name];`);
  lines.push(`}`);
  lines.push('');
  
  lines.push(`export function getIconsByCategory(category: string): IconMetadata[] {`);
  lines.push(`  return Object.values(ICON_METADATA).filter(icon => icon.category === category);`);
  lines.push(`}`);
  lines.push('');
  
  lines.push(`export function searchIcons(query: string): IconMetadata[] {`);
  lines.push(`  const lowerQuery = query.toLowerCase();`);
  lines.push(`  return Object.values(ICON_METADATA).filter(icon =>`);
  lines.push(`    icon.name.toLowerCase().includes(lowerQuery) ||`);
  lines.push(`    icon.label?.toLowerCase().includes(lowerQuery) ||`);
  lines.push(`    icon.keywords?.some(k => k.toLowerCase().includes(lowerQuery))`);
  lines.push(`  );`);
  lines.push(`}`);
  lines.push('');
  
  lines.push(`export function getAllCategories(): string[] {`);
  lines.push(`  const categories = new Set(Object.values(ICON_METADATA).map(icon => icon.category));`);
  lines.push(`  return Array.from(categories).sort();`);
  lines.push(`}`);
  lines.push('');
  
  lines.push(`/**`);
  lines.push(` * Helper: Check if icon is multicolor`);
  lines.push(` */`);
  lines.push(`export function isMulticolorIcon(name: string): boolean {`);
  lines.push(`  const metadata = ICON_METADATA[name];`);
  lines.push(`  return metadata?.isMulticolor ?? false;`);
  lines.push(`}`);
  
  const metadataPath = path.join(ICON_LIB_PATH, 'icon-metadata.ts');
  fs.writeFileSync(metadataPath, lines.join('\n'), 'utf-8');
  
  console.log(`✅ Generated icon-metadata.ts (${allIconsData.size} icons)`);
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Starting Icons Tree-Shaking Migration\n');
  console.log('=' .repeat(60));
  
  try {
    // Step 1: Parse icons.data.ts
    const olkitIcons = parseIconsData();
    
    // Step 2: Parse Iconify collections
    const solarIcons = parseIconifyCollection('solar');
    const mynauiIcons = parseIconifyCollection('mynaui');
    
    // Step 3: Create directories
    console.log('\n📁 Creating directory structure...');
    fs.mkdirSync(COLLECTIONS_PATH, { recursive: true });
    fs.mkdirSync(path.join(COLLECTIONS_PATH, 'olkit'), { recursive: true });
    fs.mkdirSync(path.join(COLLECTIONS_PATH, 'solar'), { recursive: true });
    fs.mkdirSync(path.join(COLLECTIONS_PATH, 'mynaui'), { recursive: true });
    console.log('✅ Directory structure created');
    
    // Step 4: Generate files for all collections
    console.log('\n📝 Generating olkit collection files...');
    const olkitCategories: string[] = [];
    olkitIcons.forEach((icons, category) => {
      generateIconsFile('olkit', category, icons);
      olkitCategories.push(category);
    });
    generateBarrelExport('olkit', olkitCategories);
    
    console.log('\n📝 Generating solar collection files...');
    const solarCategories: string[] = [];
    solarIcons.forEach((icons, category) => {
      generateIconsFile('solar', category, icons);
      solarCategories.push(category);
    });
    generateBarrelExport('solar', solarCategories);
    
    console.log('\n📝 Generating mynaui collection files...');
    const mynauiCategories: string[] = [];
    mynauiIcons.forEach((icons, category) => {
      generateIconsFile('mynaui', category, icons);
      mynauiCategories.push(category);
    });
    generateBarrelExport('mynaui', mynauiCategories);
    
    // Step 5: Build registry map và metadata
    console.log('\n🗺️  Building registry map...');
    const registryMap = new Map<string, { collection: string; varName: string }>();
    const metadataMap = new Map<string, IconData>();
    
    // Add olkit icons
    olkitIcons.forEach((icons, category) => {
      icons.forEach((icon) => {
        const varName = `OLKIT_${icon.name.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
        registryMap.set(icon.name, { collection: 'olkit', varName });
        metadataMap.set(icon.name, icon);
      });
    });
    
    // Add solar icons with prefix
    solarIcons.forEach((icons, category) => {
      icons.forEach((icon) => {
        const varName = `SOLAR_${icon.name.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
        const key = `solar:${icon.name}`;
        registryMap.set(key, { collection: 'solar', varName });
        metadataMap.set(key, icon);
      });
    });
    
    // Add mynaui icons with prefix
    mynauiIcons.forEach((icons, category) => {
      icons.forEach((icon) => {
        const varName = `MYNAUI_${icon.name.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
        const key = `mynaui:${icon.name}`;
        registryMap.set(key, { collection: 'mynaui', varName });
        metadataMap.set(key, icon);
      });
    });
    
    // Step 6: Generate registry
    generateRegistry(registryMap);
    
    // Step 7: Generate metadata
    generateMetadata(metadataMap);
    
    const totalOlkit = Array.from(olkitIcons.values()).reduce((sum, arr) => sum + arr.length, 0);
    const totalSolar = Array.from(solarIcons.values()).reduce((sum, arr) => sum + arr.length, 0);
    const totalMynaui = Array.from(mynauiIcons.values()).reduce((sum, arr) => sum + arr.length, 0);
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ Migration completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - OLKit icons: ${totalOlkit} (${olkitCategories.length} categories)`);
    console.log(`   - Solar icons: ${totalSolar} (${solarCategories.length} categories)`);
    console.log(`   - MynaUI icons: ${totalMynaui} (${mynauiCategories.length} categories)`);
    console.log(`   - Total icons: ${totalOlkit + totalSolar + totalMynaui}`);
    console.log(`   - Registry entries: ${registryMap.size}`);
    console.log('\n📝 Next steps:');
    console.log('   1. icon.service.ts → use ICONS_REGISTRY (✅ done)');
    console.log('   2. icons docs page → use ICON_METADATA for display');
    console.log('   3. Run tests to verify functionality');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run
main();
