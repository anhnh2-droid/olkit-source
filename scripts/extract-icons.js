const fs = require('fs');

// Extract Solar icon names
const solarContent = fs.readFileSync(
  'projects/olkit-icons/src/lib/icon/registries/solar.metadata.ts',
  'utf8',
);
const solarMatches = Array.from(solarContent.matchAll(/"name": "([^"]+)"/g), (m) => m[1]);

// Extract Lucide icon names
const lucideContent = fs.readFileSync(
  'projects/olkit-icons/src/lib/icon/registries/lucide.metadata.ts',
  'utf8',
);
const lucideMatches = Array.from(lucideContent.matchAll(/"name": "([^"]+)"/g), (m) => m[1]);

// Extract Mynaui icon names
const mynauiContent = fs.readFileSync(
  'projects/olkit-icons/src/lib/icon/registries/mynaui.metadata.ts',
  'utf8',
);
const mynauiMatches = Array.from(mynauiContent.matchAll(/"name": "([^"]+)"/g), (m) => m[1]);

console.log('Solar icons:', solarMatches.length);
console.log('Lucide icons:', lucideMatches.length);
console.log('Mynaui icons:', mynauiMatches.length);

// Transform to the correct format for provideOlIconsByName
const solarNamesFormatted = solarMatches;
const lucideNamesFormatted = lucideMatches.map((n) => 'lucide:' + n.replace(/^lucide_/, ''));
const mynauiNamesFormatted = mynauiMatches.map((n) => 'mynaui:' + n.replace(/^mynaui_/, ''));

console.log('\nFirst Solar:', solarNamesFormatted.slice(0, 3));
console.log('First Lucide:', lucideNamesFormatted.slice(0, 3));
console.log('First Mynaui:', mynauiNamesFormatted.slice(0, 3));

// All icon names combined
const allIconNames = [...solarNamesFormatted, ...lucideNamesFormatted, ...mynauiNamesFormatted];

console.log('\nTotal icons:', allIconNames.length);

// Generate TypeScript code
const code = `import { Provider } from '@angular/core';
import { provideOlIconsByName } from '@edmicro/olkit-icons';

/**
 * Provider cho tất cả icon được dùng trong OLKit library.
 * Mỗi component standalone dùng \`ol-icon\` phải include provider này.
 *
 * @example
 * \`\`\`ts
 * @Component({
 *   selector: 'my-component',
 *   standalone: true,
 *   imports: [OlIcon],
 *   providers: [provideOlkitIcons()],
 *   template: \`<ol-icon name="close" />\`,
 * })
 * export class MyComponent {}
 * \`\`\`
 */
export function provideOlkitIcons(): Provider[] {
  const iconNames: (string | string[])[] = [
${allIconNames.map((name) => `    '${name}',`).join('\n')}
  ];

  return provideOlIconsByName(iconNames);
}
`;

fs.writeFileSync('icon-names.ts', code);
console.log('\nGenerated icon-names.ts with', allIconNames.length, 'icons');
