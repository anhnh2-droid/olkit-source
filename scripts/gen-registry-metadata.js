#!/usr/bin/env node
/**
 * Sinh file metadata cho icon registries để trang /icons dùng thay vì fetch JSON.
 * 
 * Đọc từ assets/iconify/<collection>/catalog.json và sinh ra
 * registries/<collection>.metadata.ts chứa metadata nhẹ (không SVG).
 * 
 * Chạy: node scripts/gen-registry-metadata.js
 * 
 * Output: projects/olkit/src/lib/icon/registries/*.metadata.ts
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ASSET_DIR = path.join(ROOT, 'src/assets/iconify');
const OUTPUT_DIR = path.join(ROOT, 'projects/olkit/src/lib/icon/registries');

const COLLECTIONS = ['solar', 'mynaui', 'olkit', 'lucide'];

/**
 * Đọc catalog.json và generate metadata TypeScript
 */
function generateMetadata(collection) {
  const catalogPath = path.join(ASSET_DIR, collection, 'catalog.json');
  
  if (!fs.existsSync(catalogPath)) {
    console.warn(`⚠️  Không tìm thấy ${catalogPath}, bỏ qua.`);
    return;
  }

  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  
  // Extract metadata
  const prefix = catalog.prefix || collection;
  const styles = catalog.styles || {};
  const icons = catalog.icons || [];
  const metadata = catalog.metadata || {};

  // Generate TypeScript content
  const content = `/**
 * ${catalog.title || collection.toUpperCase()} Icons Metadata
 * Tree-shakeable metadata for documentation page
 * Auto-generated: ${new Date().toISOString()}
 * 
 * Source: src/assets/iconify/${collection}/catalog.json
 */

export interface IconMetadata {
  prefix: string;
  title?: string;
  total: number;
  license?: {
    title: string;
    spdx?: string;
    url?: string;
  };
  styles: Record<string, string>;
  icons: Array<{
    name: string;
    category: string;
    style: string;
    keywords?: string[];
    isMulticolor?: boolean;
  }>;
}

export const ${collection.toUpperCase()}_METADATA: IconMetadata = {
  prefix: '${prefix}',
  ${catalog.title ? `title: '${catalog.title}',` : ''}
  total: ${icons.length},
  ${catalog.license ? `license: ${JSON.stringify(catalog.license, null, 2).replace(/\n/g, '\n  ')},` : ''}
  styles: ${JSON.stringify(styles, null, 2).replace(/\n/g, '\n  ')},
  icons: [
${icons.map(([name, category, style]) => {
    const meta = metadata[name];
    const fields = [
      `name: '${name}'`,
      `category: '${category}'`,
      `style: '${style}'`
    ];
    if (meta?.keywords) {
      fields.push(`keywords: ${JSON.stringify(meta.keywords)}`);
    }
    if (meta?.isMulticolor) {
      fields.push(`isMulticolor: true`);
    }
    return `    { ${fields.join(', ')} }`;
  }).join(',\n')}
  ],
};
`;

  const outputPath = path.join(OUTPUT_DIR, `${collection}.metadata.ts`);
  fs.writeFileSync(outputPath, content, 'utf8');
  
  console.log(`✅ Generated ${collection}.metadata.ts (${icons.length} icons)`);
}

/**
 * Main
 */
function main() {
  console.log('🔧 Generating registry metadata files...\n');

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  for (const collection of COLLECTIONS) {
    try {
      generateMetadata(collection);
    } catch (error) {
      console.error(`❌ Error generating ${collection}:`, error.message);
    }
  }

  console.log('\n✨ Done!');
}

main();
