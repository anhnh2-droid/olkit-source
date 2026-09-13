/**
 * Replace inline SVG with ol-icon in buttons-doc
 */

const fs = require('fs');
const path = require('path');

const HTML_FILE = path.join(
  __dirname,
  '../src/app/modules/docs/buttons-doc/buttons-doc.component.html',
);
const TS_FILE = path.join(
  __dirname,
  '../src/app/modules/docs/buttons-doc/buttons-doc.component.ts',
);

console.log('🔄 Replacing inline SVG with <ol-icon> in buttons-doc...\n');

// Mapping SVG → icon names
const svgMappings = [
  {
    // Left arrow: M10 19l-7-7m0 0l7-7m-7 7h18
    pattern: /<svg\s+leftIcon[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon leftIcon name="arrow-left" />',
  },
  {
    // Right arrow: M14 5l7 7m0 0l-7 7m7-7H3
    pattern: /<svg\s+rightIcon[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon rightIcon name="arrow-right" />',
  },
  {
    // Down arrow: M19 14l-7 7m0 0l-7-7m7 7V3
    pattern: /<svg\s+leftIcon[^>]*><path[^>]*d="M19 14l-7 7m0 0l-7-7m7 7V3"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon leftIcon name="arrow-down" />',
  },
  {
    // Heart icon: M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z
    pattern:
      /<svg[^>]*class="w-[\d.]+\s+h-[\d.]+"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon name="heart" />',
  },
  {
    // Document icon
    pattern: /<svg\s+leftIcon[^>]*><path[^>]*d="M9 12h6m-6 4h6m2 5H7a2[^>]+><\/path><\/svg>/g,
    replacement: '<ol-icon leftIcon name="document-text" />',
  },
  {
    pattern: /<svg\s+rightIcon[^>]*><path[^>]*d="M9 12h6m-6 4h6m2 5H7a2[^>]+><\/path><\/svg>/g,
    replacement: '<ol-icon rightIcon name="document-text" />',
  },
  {
    // Refresh icon
    pattern: /<svg\s+rightIcon[^>]*><path[^>]*d="M4 4v5h\.582m15\.356 2A8[^>]+><\/path><\/svg>/g,
    replacement: '<ol-icon rightIcon name="refresh" />',
  },
  {
    // Expand icon
    pattern:
      /<svg\s+leftIcon[^>]*><path[^>]*d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon leftIcon name="fullscreen" />',
  },
  {
    // Close/X icon
    pattern: /<svg\s+leftIcon[^>]*><path[^>]*d="M6 18L18 6M6 6l12 12"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon leftIcon name="x" />',
  },
  {
    // Plus icon
    pattern: /<svg[^>]*class="w-4\s+h-4"[^>]*><path[^>]*d="M12 4v16m8-8H4"[^>]*><\/path><\/svg>/g,
    replacement: '<ol-icon name="plus" />',
  },
  {
    // Logo/shield icon (HTML5 logo placeholder)
    pattern:
      /<svg\s+class="w-[\d.]+\s+h-[\d.]+\s+text-orange-500"[^>]*><path\s+d="M12 2L2 5v6c0[^>]+><\/path><\/svg>/g,
    replacement: '<ol-icon name="code" class="text-orange-500" />',
  },
];

// Read HTML file
let htmlContent = fs.readFileSync(HTML_FILE, 'utf8');
let replacementCount = 0;

// Apply all replacements
svgMappings.forEach(({ pattern, replacement }) => {
  const matches = htmlContent.match(pattern);
  if (matches) {
    replacementCount += matches.length;
    htmlContent = htmlContent.replace(pattern, replacement);
  }
});

// Write back
fs.writeFileSync(HTML_FILE, htmlContent, 'utf8');

console.log(`✅ Replaced ${replacementCount} inline SVG instances with <ol-icon>`);
console.log(`📝 Updated: ${path.relative(process.cwd(), HTML_FILE)}\n`);

// Now update code examples in TS file
let tsContent = fs.readFileSync(TS_FILE, 'utf8');

// Update code snippets
const tsReplacements = [
  {
    search: `  readonly whiteMatrixCode = \`<!-- White / Secondary (Figma fill #FFFFFF / #F9FAFB, stroke #E5E7EB) -->
<!-- Standard (rounded-xl 12px) & Pill (rounded-full) across 5 sizes: xs (32px), sm (36px), md (40px), lg (44px), xl (48px) -->
<ol-button [pill]="true" color="secondary" size="xs">
  <svg leftIcon class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text
  <svg rightIcon class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
</ol-button>

<ol-button [pill]="true" color="secondary" size="md">
  <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
  Button text`,
    replace: `  readonly whiteMatrixCode = \`<!-- White / Secondary Buttons với icon từ registry -->
<ol-button [pill]="true" color="secondary" size="xs">
  <ol-icon leftIcon name="arrow-left" />
  Button text
  <ol-icon rightIcon name="arrow-right" />
</ol-button>

<ol-button [pill]="true" color="secondary" size="md">
  <ol-icon leftIcon name="arrow-left" />
  Button text
  <ol-icon rightIcon name="arrow-right" />`,
  },
];

tsReplacements.forEach(({ search, replace }) => {
  if (tsContent.includes(search)) {
    tsContent = tsContent.replace(search, replace);
    console.log('✅ Updated code example in TS file');
  }
});

fs.writeFileSync(TS_FILE, tsContent, 'utf8');

console.log(`\n✅ All done! Buttons now use <ol-icon> instead of inline SVG\n`);
console.log('💡 Benefits:');
console.log('   - Consistent with other components');
console.log('   - Tree-shakeable icons');
console.log('   - Code examples show correct usage');
console.log('   - Users can copy clean code\n');
