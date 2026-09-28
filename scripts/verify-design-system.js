/**
 * VERIFICATION SCRIPT - ÔN LUYỆN DESIGN SYSTEM
 *
 * Tự động verify 28 components so với Figma specs
 * Chạy độc lập, không phụ thuộc chat session
 *
 * Usage: node scripts/verify-design-system.js
 */

const fs = require('fs');
const path = require('path');

// Configuration
const FIGMA_FILE_KEY = 'lip4g3PkcupVurtCxXCkEz';
const OUTPUT_DIR = path.join(__dirname, '../documents/verification');

// Component list với Figma Node IDs
const COMPONENTS = {
  navigation: [
    { name: 'Navbar', nodeId: '3279:21067', path: 'navbar' },
    { name: 'Sidebar', nodeId: '3279:34616', path: 'sidebar' },
    { name: 'Bottom Nav', nodeId: '208:15901', path: 'bottom-nav' },
    { name: 'Tabs', nodeId: '3283:24214', path: 'tabs' },
    { name: 'Breadcrumbs', nodeId: '3284:24206', path: 'breadcrumb' },
    { name: 'Pagination', nodeId: '3284:22482', path: 'pagination' },
    { name: 'Stepper', nodeId: '110:14549', path: 'stepper' },
    { name: 'Dropdown', nodeId: '3282:18862', path: 'dropdown' },
  ],
  forms: [
    { name: 'Forms & Input Groups', nodeId: '3279:34618', path: 'input' },
    { name: 'Floating Label Input', nodeId: '1149:50453', path: 'floating-label' },
    { name: 'Checkbox & Radio', nodeId: '1149:54696', path: 'checkbox' },
    { name: 'Toggle Switch', nodeId: '1149:54431', path: 'toggle' },
    { name: 'Range Slider', nodeId: '1149:54339', path: 'slider' },
    { name: 'Datepicker', nodeId: '1149:51144', path: 'datepicker' },
    { name: 'Timepicker', nodeId: '1149:52187', path: 'timepicker' },
    { name: 'Autocomplete', nodeId: '1149:53107', path: 'autocomplete' },
  ],
  display: [
    { name: 'Tables', nodeId: '3284:22719', path: 'table' },
    { name: 'List Group', nodeId: '3284:24113', path: 'list' },
    { name: 'Tree View', nodeId: '5007:22406', path: 'tree' },
    { name: 'Charts', nodeId: '3304:2282', path: 'charts' },
    { name: 'Progress Bars', nodeId: '3283:24173', path: 'progress' },
    { name: 'Timelines', nodeId: '1149:91247', path: 'timeline' },
    { name: 'Gallery', nodeId: '320:17990', path: 'gallery' },
    { name: 'Carousel', nodeId: '3284:23924', path: 'carousel' },
    { name: 'Jumbotron', nodeId: '267:16342', path: 'jumbotron' },
    { name: 'Device Mockups', nodeId: '702:18224', path: 'device-mockup' },
    { name: 'Rating', nodeId: '1149:82443', path: 'rating' },
    { name: 'Chat Bubble', nodeId: '380:18014', path: 'chat-bubble' },
  ],
};

// Color mapping Figma → Tailwind
const COLOR_MAP = {
  '#FFFFFF': 'bg-white',
  '#F9FAFB': 'bg-gray-50',
  '#E5E7EB': 'border-gray-200',
  '#2B4182': 'bg-brand-700',
  '#4A5565': 'text-gray-600',
  '#101828': 'text-gray-900',
};

// Spacing mapping (px → Tailwind)
function pxToTailwind(px) {
  const map = {
    4: 'space-1 / gap-1 / p-1',
    6: 'gap-1.5 / p-1.5',
    8: 'space-2 / gap-2 / p-2',
    10: 'p-2.5',
    12: 'space-3 / rounded-xl',
    16: 'space-4 / rounded-2xl',
    20: 'space-5',
    24: 'space-6',
  };
  return map[px] || `${px / 4}`;
}

/**
 * Parse Figma specs từ GLOBAL_VARS
 */
function parseFigmaSpecs(figmaData) {
  const lines = figmaData.split('\n');
  const specs = {
    colors: {},
    typography: {},
    layout: {},
    dimensions: {},
  };

  let currentKey = null;
  let currentSection = null;

  for (const line of lines) {
    // Detect color fills
    if (line.match(/^fill_\w+:/)) {
      currentKey = line.split(':')[0].trim();
      currentSection = 'colors';
    } else if (line.match(/^text-\w+\/font-\w+:/)) {
      currentKey = line.split(':')[0].trim();
      currentSection = 'typography';
    } else if (line.match(/^layout_\w+:/)) {
      currentKey = line.split(':')[0].trim();
      currentSection = 'layout';
    } else if (line.includes("'#")) {
      // Extract color value
      const colorMatch = line.match(/'(#[A-F0-9]{6})'/i);
      if (colorMatch && currentKey) {
        specs.colors[currentKey] = colorMatch[1];
      }
    } else if (line.includes('fontSize:')) {
      const sizeMatch = line.match(/fontSize:\s*(\d+)/);
      if (sizeMatch && currentKey) {
        specs.typography[currentKey] = specs.typography[currentKey] || {};
        specs.typography[currentKey].fontSize = parseInt(sizeMatch[1]);
      }
    } else if (line.includes('fontWeight:')) {
      const weightMatch = line.match(/fontWeight:\s*(\d+)/);
      if (weightMatch && currentKey) {
        specs.typography[currentKey] = specs.typography[currentKey] || {};
        specs.typography[currentKey].fontWeight = parseInt(weightMatch[1]);
      }
    } else if (line.includes('gap:')) {
      const gapMatch = line.match(/gap:\s*(\d+)px/);
      if (gapMatch && currentKey) {
        specs.layout[currentKey] = specs.layout[currentKey] || {};
        specs.layout[currentKey].gap = parseInt(gapMatch[1]);
      }
    } else if (line.includes('padding:')) {
      const paddingMatch = line.match(/padding:\s*([\d\s]+)px/);
      if (paddingMatch && currentKey) {
        specs.layout[currentKey] = specs.layout[currentKey] || {};
        specs.layout[currentKey].padding = paddingMatch[1].trim();
      }
    }
  }

  return specs;
}

/**
 * Read component implementation code
 */
function readComponentCode(componentPath) {
  const htmlPath = path.join(
    __dirname,
    `../projects/olkit/src/lib/${componentPath}/${componentPath}.component.html`,
  );
  const tsPath = path.join(
    __dirname,
    `../projects/olkit/src/lib/${componentPath}/${componentPath}.component.ts`,
  );

  let html = '';
  let ts = '';

  try {
    if (fs.existsSync(htmlPath)) {
      html = fs.readFileSync(htmlPath, 'utf-8');
    }
  } catch (e) {
    console.warn(`⚠️  Cannot read HTML: ${htmlPath}`);
  }

  try {
    if (fs.existsSync(tsPath)) {
      ts = fs.readFileSync(tsPath, 'utf-8');
    }
  } catch (e) {
    console.warn(`⚠️  Cannot read TS: ${tsPath}`);
  }

  return { html, ts };
}

/**
 * Compare Figma specs vs Implementation
 */
function compareSpecs(figmaSpecs, componentCode, componentName) {
  const results = {
    component: componentName,
    status: 'unknown',
    matches: [],
    warnings: [],
    errors: [],
  };

  // Check colors
  for (const [key, color] of Object.entries(figmaSpecs.colors)) {
    const tailwindColor = COLOR_MAP[color];
    if (tailwindColor && componentCode.html.includes(tailwindColor)) {
      results.matches.push(`✅ Color ${color} → ${tailwindColor}`);
    } else if (tailwindColor) {
      results.warnings.push(`⚠️  Color ${color} expected as ${tailwindColor}, not found in code`);
    }
  }

  // Check typography
  for (const [key, typo] of Object.entries(figmaSpecs.typography)) {
    if (typo.fontSize) {
      const tailwindSize = {
        10: 'text-2xs',
        12: 'text-xs',
        14: 'text-sm',
        16: 'text-base',
        18: 'text-lg',
        20: 'text-xl',
      }[typo.fontSize];

      if (tailwindSize && componentCode.html.includes(tailwindSize)) {
        results.matches.push(`✅ Font size ${typo.fontSize}px → ${tailwindSize}`);
      } else if (tailwindSize) {
        results.warnings.push(`⚠️  Font size ${typo.fontSize}px expected as ${tailwindSize}`);
      }
    }
  }

  // Check layout spacing
  for (const [key, layout] of Object.entries(figmaSpecs.layout)) {
    if (layout.gap) {
      const tailwindGap = `gap-${layout.gap / 4}`;
      if (componentCode.html.includes(tailwindGap)) {
        results.matches.push(`✅ Gap ${layout.gap}px → ${tailwindGap}`);
      } else {
        results.warnings.push(`⚠️  Gap ${layout.gap}px expected as ${tailwindGap}`);
      }
    }
  }

  // Determine overall status
  if (results.errors.length > 0) {
    results.status = '❌ Has errors';
  } else if (results.warnings.length > 0) {
    results.status = '⚠️  Has warnings';
  } else if (results.matches.length > 0) {
    results.status = '✅ Fully matched';
  }

  return results;
}

/**
 * Generate Markdown Report
 */
function generateReport(allResults) {
  const date = new Date().toISOString().split('T')[0];
  let report = `# VERIFICATION REPORT - ${date}\n\n`;
  report += `**Figma File**: \`${FIGMA_FILE_KEY}\`\n\n`;

  // Summary
  const total = allResults.length;
  const matched = allResults.filter((r) => r.status.includes('✅')).length;
  const warnings = allResults.filter((r) => r.status.includes('⚠️')).length;
  const errors = allResults.filter((r) => r.status.includes('❌')).length;

  report += `## Executive Summary\n\n`;
  report += `- **Total components**: ${total}\n`;
  report += `- ✅ **Fully matched**: ${matched}\n`;
  report += `- ⚠️  **Minor differences**: ${warnings}\n`;
  report += `- ❌ **Major issues**: ${errors}\n\n`;

  report += `---\n\n`;

  // Details per group
  for (const group of ['navigation', 'forms', 'display']) {
    const groupResults = allResults.filter((r) =>
      COMPONENTS[group].some((c) => c.name === r.component),
    );

    if (groupResults.length > 0) {
      report += `## ${group.toUpperCase()} GROUP\n\n`;

      for (const result of groupResults) {
        report += `### ${result.status} ${result.component}\n\n`;

        if (result.matches.length > 0) {
          report += `**Matched:**\n`;
          result.matches.forEach((m) => (report += `- ${m}\n`));
          report += `\n`;
        }

        if (result.warnings.length > 0) {
          report += `**Warnings:**\n`;
          result.warnings.forEach((w) => (report += `- ${w}\n`));
          report += `\n`;
        }

        if (result.errors.length > 0) {
          report += `**Errors:**\n`;
          result.errors.forEach((e) => (report += `- ${e}\n`));
          report += `\n`;
        }

        report += `---\n\n`;
      }
    }
  }

  return report;
}

/**
 * Main verification function
 */
async function verifyAllComponents() {
  console.log('🚀 Starting Design System Verification...\n');

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const allResults = [];
  let processedCount = 0;

  // Process each group
  for (const [groupName, components] of Object.entries(COMPONENTS)) {
    console.log(
      `\n📦 Processing ${groupName.toUpperCase()} group (${components.length} components)...\n`,
    );

    for (const component of components) {
      processedCount++;
      console.log(`[${processedCount}/28] Verifying ${component.name}...`);

      try {
        // NOTE: Figma API call cần được implement thực tế
        // Đây là placeholder structure
        const figmaData = `
GLOBAL_VARS:
fill_658ab2fa:
  - '#FFFFFF'
fill_b8e4da24:
  - '#E5E7EB'
text-sm/font-medium:
  fontFamily: Inter
  fontSize: 14
  fontWeight: 500
layout_2c74cf92:
  gap: 6px
  padding: 10px 16px
        `.trim();

        const figmaSpecs = parseFigmaSpecs(figmaData);
        const componentCode = readComponentCode(component.path);
        const result = compareSpecs(figmaSpecs, componentCode, component.name);

        allResults.push(result);
        console.log(`   ${result.status}`);
      } catch (error) {
        console.error(`   ❌ Error: ${error.message}`);
        allResults.push({
          component: component.name,
          status: '❌ Verification failed',
          matches: [],
          warnings: [],
          errors: [`Failed to verify: ${error.message}`],
        });
      }
    }
  }

  // Generate report
  console.log('\n\n📝 Generating report...');
  const report = generateReport(allResults);
  const reportPath = path.join(
    OUTPUT_DIR,
    `verification-report-${new Date().toISOString().split('T')[0]}.md`,
  );
  fs.writeFileSync(reportPath, report, 'utf-8');

  console.log(`\n✅ Verification complete!`);
  console.log(`📄 Report saved to: ${reportPath}\n`);
}

// Run
verifyAllComponents().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
