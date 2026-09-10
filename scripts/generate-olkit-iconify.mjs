import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { OL_ICONS } from '../projects/olkit/src/lib/icon/icons.data.ts';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.join(projectRoot, 'src/assets/iconify/olkit');
const styleLabels = {
  linear: 'Linear',
  bold: 'Bold',
  'line-duotone': 'Line Duotone',
  'file-type': 'File type',
  brand: 'Brand',
};

const collection = {
  prefix: 'olkit',
  width: 24,
  height: 24,
  icons: {},
};

const catalog = {
  prefix: 'olkit',
  title: 'OLKit',
  total: Object.keys(OL_ICONS).length,
  license: { title: 'Internal' },
  styles: {},
  icons: [],
  metadata: {},
};

for (const [name, definition] of Object.entries(OL_ICONS)) {
  const svg = definition.svg?.trim();
  const viewBoxMatch = svg?.match(
    /viewBox=["']\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*["']/i,
  );
  const bodyMatch = svg?.match(/<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/i);

  if (!svg || !viewBoxMatch || !bodyMatch) {
    throw new Error(`Icon "${name}" does not contain a valid inline SVG and viewBox.`);
  }

  const [, minXValue, minYValue, widthValue, heightValue] = viewBoxMatch;
  const minX = Number(minXValue);
  const minY = Number(minYValue);
  const width = Number(widthValue);
  const height = Number(heightValue);
  const rawBody = bodyMatch[1].trim();
  const body =
    minX || minY ? `<g transform="translate(${-minX} ${-minY})">${rawBody}</g>` : rawBody;

  collection.icons[name] = {
    body,
    ...(width === collection.width ? {} : { width }),
    ...(height === collection.height ? {} : { height }),
  };

  const style = definition.variant ?? 'linear';
  if (!catalog.styles[style]) catalog.styles[style] = styleLabels[style] ?? style;
  catalog.icons.push([name, definition.category, style]);

  if (definition.keywords?.length || definition.isMulticolor) {
    catalog.metadata[name] = {
      ...(definition.keywords?.length ? { keywords: definition.keywords } : {}),
      ...(definition.isMulticolor ? { isMulticolor: true } : {}),
    };
  }
}

await mkdir(outputDirectory, { recursive: true });
await Promise.all([
  writeFile(path.join(outputDirectory, 'icons.json'), `${JSON.stringify(collection)}\n`),
  writeFile(path.join(outputDirectory, 'catalog.json'), `${JSON.stringify(catalog)}\n`),
]);

console.log(`Generated ${catalog.total} OLKit icons in ${outputDirectory}`);
