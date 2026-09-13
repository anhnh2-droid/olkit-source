/**
 * Fix buttons-doc page: Replace ALL inline SVG with ol-icon
 * Both in HTML template and TS code examples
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

console.log('🔧 Fixing buttons-doc page...\n');

// ============================================
// PART 1: Fix HTML Template
// ============================================

let htmlContent = fs.readFileSync(HTML_FILE, 'utf8');
let htmlReplacements = 0;

// SVG patterns và replacement mapping
const svgReplacements = [
  // Arrow left (all sizes)
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-3\.5\s+h-3\.5"[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-left" />',
  },
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-left" />',
  },
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-4\.5\s+h-4\.5"[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-left" />',
  },
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-5\s+h-5"[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-left" />',
  },
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-5\.5\s+h-5\.5"[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-left" />',
  },
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-6\s+h-6"[^>]*><path[^>]*d="M10 19l-7-7m0 0l7-7m-7 7h18"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-left" />',
  },

  // Arrow right (all sizes)
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-3\.5\s+h-3\.5"[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="arrow-right" />',
  },
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="arrow-right" />',
  },
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-4\.5\s+h-4\.5"[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="arrow-right" />',
  },
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-5\s+h-5"[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="arrow-right" />',
  },
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-5\.5\s+h-5\.5"[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="arrow-right" />',
  },
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-6\s+h-6"[^>]*><path[^>]*d="M14 5l7 7m0 0l-7 7m7-7H3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="arrow-right" />',
  },

  // Arrow down
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M19 14l-7 7m0 0l-7-7m7 7V3"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="arrow-down" />',
  },

  // Heart (all sizes)
  {
    pattern:
      /<svg\s+class="w-3\.5\s+h-3\.5"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="heart" />',
  },
  {
    pattern:
      /<svg\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="heart" />',
  },
  {
    pattern:
      /<svg\s+class="w-4\.5\s+h-4\.5"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="heart" />',
  },
  {
    pattern:
      /<svg\s+class="w-5\s+h-5"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="heart" />',
  },
  {
    pattern:
      /<svg\s+class="w-5\.5\s+h-5\.5"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="heart" />',
  },
  {
    pattern:
      /<svg\s+class="w-6\s+h-6"[^>]*><path[^>]*d="M4\.318 6\.318a4\.5 4\.5 0 000 6\.364L12 20\.364l7\.682-7\.682a4\.5 4\.5 0 00-6\.364-6\.364L12 7\.636l-1\.318-1\.318a4\.5 4\.5 0 00-6\.364 0z"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="heart" />',
  },

  // Document
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M9 12h6m-6 4h6m2 5H7a2[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="document-text" />',
  },
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M9 12h6m-6 4h6m2 5H7a2[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="document-text" />',
  },

  // Refresh
  {
    pattern:
      /<svg\s+rightIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M4 4v5h\.582m15\.356 2A8[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon rightIcon name="refresh" />',
  },

  // Expand/Fullscreen
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="fullscreen" />',
  },

  // Close/X
  {
    pattern:
      /<svg\s+leftIcon\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M6 18L18 6M6 6l12 12"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon leftIcon name="x" />',
  },

  // Plus (all sizes)
  {
    pattern: /<svg\s+class="w-4\s+h-4"[^>]*><path[^>]*d="M12 4v16m8-8H4"[^>]*><\/path><\/svg>/g,
    replace: '<ol-icon name="plus" />',
  },

  // HTML5/Code logo (all sizes with text-orange-500)
  {
    pattern:
      /<svg\s+class="w-4\s+h-4\s+text-orange-500"[^>]*><path[^>]*d="M12 2L2 5v6c0[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon name="code" class="text-orange-500" />',
  },
  {
    pattern:
      /<svg\s+class="w-4\.5\s+h-4\.5\s+text-orange-500"[^>]*><path[^>]*d="M12 2L2 5v6c0[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon name="code" class="text-orange-500" />',
  },
  {
    pattern:
      /<svg\s+class="w-5\s+h-5\s+text-orange-500"[^>]*><path[^>]*d="M12 2L2 5v6c0[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon name="code" class="text-orange-500" />',
  },
  {
    pattern:
      /<svg\s+class="w-5\.5\s+h-5\.5\s+text-orange-500"[^>]*><path[^>]*d="M12 2L2 5v6c0[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon name="code" class="text-orange-500" />',
  },
  {
    pattern:
      /<svg\s+class="w-6\s+h-6\s+text-orange-500"[^>]*><path[^>]*d="M12 2L2 5v6c0[^>]+><\/path><\/svg>/g,
    replace: '<ol-icon name="code" class="text-orange-500" />',
  },
];

// Apply replacements
svgReplacements.forEach(({ pattern, replace }) => {
  const matches = htmlContent.match(pattern);
  if (matches) {
    htmlReplacements += matches.length;
    htmlContent = htmlContent.replace(pattern, replace);
  }
});

fs.writeFileSync(HTML_FILE, htmlContent, 'utf8');
console.log(`✅ HTML: Replaced ${htmlReplacements} inline SVG with <ol-icon>`);

// ============================================
// PART 2: Fix TS Code Examples
// ============================================

let tsContent = fs.readFileSync(TS_FILE, 'utf8');

// Fix code examples - chỉ fix những phần trong template strings
const codeExampleFixes = [
  // whiteMatrixCode
  {
    search: /readonly whiteMatrixCode = `[^`]*`;/s,
    replace: `readonly whiteMatrixCode = \`<!-- White / Secondary -->
<ol-button [pill]="true" color="secondary" size="xs">
  <ol-icon leftIcon name="arrow-left" />
  Button text
  <ol-icon rightIcon name="arrow-right" />
</ol-button>

<ol-button [pill]="true" [iconOnly]="true" size="md" color="secondary">
  <ol-icon name="heart" />
</ol-button>\`;`,
  },

  // greenMatrixCode
  {
    search: /readonly greenMatrixCode = `[^`]*`;/s,
    replace: `readonly greenMatrixCode = \`<!-- Green / Success -->
<ol-button [pill]="true" color="success" size="md">
  <ol-icon leftIcon name="arrow-left" />
  Button text
</ol-button>

<ol-button [pill]="true" [iconOnly]="true" size="md" color="success">
  <ol-icon name="heart" />
</ol-button>\`;`,
  },

  // redMatrixCode
  {
    search: /readonly redMatrixCode = `[^`]*`;/s,
    replace: `readonly redMatrixCode = \`<!-- Crimson / Danger -->
<ol-button [pill]="true" color="danger" size="md">
  <ol-icon leftIcon name="arrow-left" />
  Button text
</ol-button>

<ol-button [pill]="true" [iconOnly]="true" size="md" color="danger">
  <ol-icon name="heart" />
</ol-button>\`;`,
  },

  // orangeMatrixCode
  {
    search: /readonly orangeMatrixCode = `[^`]*`;/s,
    replace: `readonly orangeMatrixCode = \`<!-- Orange / Warning -->
<ol-button [pill]="true" color="warning" size="md">
  <ol-icon leftIcon name="arrow-left" />
  Button text
</ol-button>

<ol-button [pill]="true" [iconOnly]="true" size="md" color="warning">
  <ol-icon name="heart" />
</ol-button>\`;`,
  },

  // brandMatrixCode
  {
    search: /readonly brandMatrixCode = `[^`]*`;/s,
    replace: `readonly brandMatrixCode = \`<!-- Brand Primary Blue -->
<ol-button [pill]="true" color="brand" size="md">
  <ol-icon leftIcon name="arrow-left" />
  Button text
  <ol-icon rightIcon name="arrow-right" />
</ol-button>

<ol-button [pill]="true" [iconOnly]="true" size="md" color="brand">
  <ol-icon name="heart" />
</ol-button>

<ol-button [pill]="true" color="brand" size="md" [disabled]="true">
  Disabled
</ol-button>\`;`,
  },
];

let tsReplacements = 0;
codeExampleFixes.forEach(({ search, replace }) => {
  if (tsContent.match(search)) {
    tsContent = tsContent.replace(search, replace);
    tsReplacements++;
  }
});

fs.writeFileSync(TS_FILE, tsContent, 'utf8');
console.log(`✅ TS: Updated ${tsReplacements} code examples\n`);

console.log('🎉 Done! Buttons-doc page is now using <ol-icon> properly.');
console.log('📝 Files updated:');
console.log(`   - ${path.relative(process.cwd(), HTML_FILE)}`);
console.log(`   - ${path.relative(process.cwd(), TS_FILE)}`);
console.log('\n💡 Benefits:');
console.log('   ✅ Consistent icon usage across all docs');
console.log('   ✅ Tree-shakeable icons');
console.log('   ✅ Clean code examples for users to copy');
console.log('   ✅ Professional documentation\n');
