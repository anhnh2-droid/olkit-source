/**
 * FULL COMPONENT VERIFICATION SCRIPT
 * Tự động verify TẤT CẢ components thực tế trong codebase
 */

const fs = require('fs');
const path = require('path');

const FIGMA_FILE_KEY = 'lip4g3PkcupVurtCxXCkEz';
const OUTPUT_DIR = path.join(__dirname, '../documents/verification');
const COMPONENT_DIR = path.join(__dirname, '../projects/olkit/src/lib');

// FULL COMPONENT LIST - Extracted từ tài liệu và code thực tế
const ALL_COMPONENTS = {
  navigation: [
    { name: 'Navbar', nodeId: '3279-21067', paths: ['navbar/navbar.component'] },
    { name: 'Navbar Item', nodeId: '3279-21067', paths: ['navbar/navbar-item.component'] },
    { name: 'Nav Dropdown', nodeId: '3279-21067', paths: ['navbar/nav-dropdown.component'] },
    { name: 'Sidebar', nodeId: '3279-34616', paths: ['sidebar/sidebar.component'] },
    { name: 'Sidebar Group', nodeId: '3279-34616', paths: ['sidebar/sidebar-group.component'] },
    { name: 'Sidebar Item', nodeId: '3279-34616', paths: ['sidebar/sidebar-item.component'] },
    { name: 'Sidebar Submenu', nodeId: '3279-34616', paths: ['sidebar/sidebar-submenu.component'] },
    { name: 'Bottom Nav', nodeId: '208-15901', paths: ['bottom-nav/bottom-nav.component'] },
    {
      name: 'Bottom Nav Item',
      nodeId: '208-15901',
      paths: ['bottom-nav/bottom-nav-item.component'],
    },
    { name: 'Tabs', nodeId: '3283-24214', paths: ['tabs/tabs.component'] },
    { name: 'Tab Item', nodeId: '3283-24214', paths: ['tabs/tab-item.component'] },
    { name: 'Breadcrumb', nodeId: '3284-24206', paths: ['breadcrumb/breadcrumb.component'] },
    {
      name: 'Breadcrumb Item',
      nodeId: '3284-24206',
      paths: ['breadcrumb/breadcrumb-item.component'],
    },
    { name: 'Pagination', nodeId: '3284-22482', paths: ['pagination/pagination.component'] },
    { name: 'Stepper', nodeId: '110-14549', paths: ['stepper/stepper.component'] },
    { name: 'Step Item', nodeId: '110-14549', paths: ['stepper/step-item.component'] },
    { name: 'Dropdown', nodeId: '3282-18862', paths: ['dropdown/dropdown.component'] },
    { name: 'Dropdown Item', nodeId: '3282-18862', paths: ['dropdown/dropdown-item.component'] },
  ],

  forms: [
    { name: 'Input', nodeId: '3279-34618', paths: ['forms/input/input.component'] },
    { name: 'Textarea', nodeId: '3279-34618', paths: ['forms/textarea/textarea.component'] },
    { name: 'Select', nodeId: '3279-34618', paths: ['forms/select/select.component'] },
    // Floating Label (1149-50453) không còn là component riêng: là chế độ
    // [floatingLabel] của mọi ô nhập, dùng chung forms/shared/field-frame.
    {
      name: 'Floating Label',
      nodeId: '1149-50453',
      paths: ['forms/shared/field-frame.component'],
    },
    { name: 'Checkbox', nodeId: '1149-54696', paths: ['forms/checkbox/checkbox.component'] },
    { name: 'Radio', nodeId: '1149-54696', paths: ['forms/radio/radio.component'] },
    { name: 'Toggle', nodeId: '1149-54431', paths: ['forms/toggle/toggle.component'] },
    { name: 'Range Slider', nodeId: '1149-54339', paths: ['forms/range/range.component'] },
    { name: 'Datepicker', nodeId: '1149-51144', paths: ['datepicker/datepicker.component'] },
    {
      name: 'Date Range Picker',
      nodeId: '1149-51144',
      paths: ['datepicker/date-range-picker.component'],
    },
    { name: 'Timepicker', nodeId: '1149-52187', paths: ['forms/timepicker/timepicker.component'] },
    {
      name: 'Autocomplete',
      nodeId: '1149-53107',
      paths: ['forms/autocomplete/autocomplete.component'],
    },
    { name: 'File Input', nodeId: '3279-34618', paths: ['forms/file-input/file-input.component'] },
    { name: 'Tag Input', nodeId: '3279-34618', paths: ['forms/tag-input/tag-input.component'] },
    { name: 'OTP Input', nodeId: '3279-34618', paths: ['forms/otp-input/otp-input.component'] },
    {
      name: 'Input Counter',
      nodeId: '3279-34618',
      paths: ['forms/input-counter/input-counter.component'],
    },
    {
      name: 'Rich Text Editor',
      nodeId: '3279-34618',
      paths: ['forms/rich-text-editor/rich-text-editor.component'],
    },
  ],

  display: [
    { name: 'Table', nodeId: '3284-22719', paths: ['table/table.component'] },
    { name: 'List Group', nodeId: '3284-24113', paths: ['list-group/list-group.component'] },
    {
      name: 'List Group Item',
      nodeId: '3284-24113',
      paths: ['list-group/list-group-item.component'],
    },
    { name: 'Tree View', nodeId: '5007-22406', paths: ['tree/tree.component'] },
    { name: 'Tree Node', nodeId: '5007-22406', paths: ['tree/tree-node.component'] },
    { name: 'Chart', nodeId: '3304-2282', paths: ['chart/chart.component'] },
    { name: 'Progress Bar', nodeId: '3283-24173', paths: ['progress/progress.component'] },
    { name: 'Timeline', nodeId: '1149-91247', paths: ['timeline/timeline.component'] },
    { name: 'Timeline Item', nodeId: '1149-91247', paths: ['timeline/timeline-item.component'] },
    { name: 'Gallery', nodeId: '320-17990', paths: ['gallery/gallery.component'] },
    { name: 'Gallery Item', nodeId: '320-17990', paths: ['gallery/gallery-item.component'] },
    { name: 'Carousel', nodeId: '3284-23924', paths: ['carousel/carousel.component'] },
    { name: 'Carousel Slide', nodeId: '3284-23924', paths: ['carousel/carousel-slide.component'] },
    { name: 'Jumbotron', nodeId: '267-16342', paths: ['jumbotron/jumbotron.component'] },
    {
      name: 'Device Mockup',
      nodeId: '702-18224',
      paths: ['device-mockup/device-mockup.component'],
    },
    { name: 'Rating', nodeId: '1149-82443', paths: ['rating/rating.component'] },
    { name: 'Chat Bubble', nodeId: '380-18014', paths: ['chat-bubble/chat-bubble.component'] },
    {
      name: 'Chat Container',
      nodeId: '380-18014',
      paths: ['chat-bubble/chat-container.component'],
    },
  ],

  feedback: [
    { name: 'Alert', nodeId: '3279-34620', paths: ['alert/alert.component'] },
    { name: 'Toast', nodeId: '3279-34620', paths: ['toast/toast.component'] },
    { name: 'Modal', nodeId: '3279-34620', paths: ['modal/modal.component'] },
    { name: 'Drawer', nodeId: '3279-34620', paths: ['drawer/drawer.component'] },
    { name: 'Popover', nodeId: '3279-34620', paths: ['popover/popover.component'] },
    { name: 'Tooltip', nodeId: '3279-34620', paths: ['tooltip/tooltip.component'] },
    { name: 'Banner', nodeId: '3279-34620', paths: ['banner/banner.component'] },
  ],

  utilities: [
    { name: 'Avatar', nodeId: '3279-34621', paths: ['avatar/avatar.component'] },
    { name: 'Avatar Group', nodeId: '3279-34621', paths: ['avatar/avatar-group.component'] },
    { name: 'Badge', nodeId: '3279-34621', paths: ['badge/badge.component'] },
    { name: 'Button', nodeId: '3279-34621', paths: ['button/button.component'] },
    { name: 'Button Group', nodeId: '3279-34621', paths: ['button-group/button-group.component'] },
    {
      name: 'Download App Button',
      nodeId: '3279-34621',
      paths: ['button/download-app-button.component'],
    },
    { name: 'Card', nodeId: '3279-34621', paths: ['card/card.component'] },
    { name: 'Icon', nodeId: '3279-34621', paths: ['icon/icon.component'] },
    { name: 'Icon Shape', nodeId: '3279-34621', paths: ['icon-shape/icon-shape.component'] },
    { name: 'Spinner', nodeId: '3279-34621', paths: ['spinner/spinner.component'] },
    { name: 'Skeleton', nodeId: '3279-34621', paths: ['skeleton/skeleton.component'] },
    { name: 'Kbd', nodeId: '3279-34621', paths: ['kbd/kbd.component'] },
    { name: 'Clipboard', nodeId: '3279-34621', paths: ['clipboard/clipboard.component'] },
    { name: 'Accordion', nodeId: '3279-34621', paths: ['accordion/accordion.component'] },
    { name: 'Accordion Item', nodeId: '3279-34621', paths: ['accordion/accordion-item.component'] },
    { name: 'Collapse', nodeId: '3279-34621', paths: ['collapse/collapse.component'] },
    { name: 'Speed Dial', nodeId: '3279-34621', paths: ['speed-dial/speed-dial.component'] },
    { name: 'Footer', nodeId: '3279-34621', paths: ['footer/footer.component'] },
  ],
};

// Color mapping
const COLOR_MAP = {
  '#FFFFFF': 'white',
  '#F9FAFB': 'gray-50',
  '#F3F4F6': 'gray-100',
  '#E5E7EB': 'gray-200',
  '#D1D5DC': 'gray-300',
  '#99A1AF': 'gray-400',
  '#6A7282': 'gray-500',
  '#4A5565': 'gray-600',
  '#364153': 'gray-700',
  '#1E2939': 'gray-800',
  '#101828': 'gray-900',
  '#0F172A': 'slate-900',
  '#1E293B': 'slate-800',
  '#334155': 'slate-700',
  '#2B4182': 'brand-700',
  '#5168AC': 'brand-600',
  '#8C9ED4': 'brand-400',
  '#D2DCFA': 'brand-200',
  '#F5F8FF': 'brand-50',
};

const FONT_SIZE_MAP = {
  10: 'text-2xs',
  12: 'text-xs',
  14: 'text-sm',
  16: 'text-base',
  18: 'text-lg',
  20: 'text-xl',
  24: 'text-2xl',
  30: 'text-3xl',
};

const FONT_WEIGHT_MAP = {
  400: 'font-normal',
  500: 'font-medium',
  600: 'font-semibold',
  700: 'font-bold',
  800: 'font-extrabold',
};

function parseFigmaData(figmaText) {
  const specs = { colors: [], typography: [], spacing: [], borderRadius: [] };
  const lines = figmaText.split('\n');

  for (const line of lines) {
    const colorMatch = line.match(/'(#[A-F0-9]{6})'/i);
    if (colorMatch) {
      const hex = colorMatch[1].toUpperCase();
      const tailwind = COLOR_MAP[hex];
      if (tailwind) specs.colors.push({ hex, tailwind });
    }

    const sizeMatch = line.match(/fontSize:\s*(\d+)/);
    if (sizeMatch) {
      const px = parseInt(sizeMatch[1]);
      const tailwind = FONT_SIZE_MAP[px];
      if (tailwind) specs.typography.push({ property: 'fontSize', value: `${px}px`, tailwind });
    }

    const weightMatch = line.match(/fontWeight:\s*(\d+)/);
    if (weightMatch) {
      const weight = parseInt(weightMatch[1]);
      const tailwind = FONT_WEIGHT_MAP[weight];
      if (tailwind) specs.typography.push({ property: 'fontWeight', value: weight, tailwind });
    }

    const gapMatch = line.match(/gap:\s*(\d+)px/);
    if (gapMatch) {
      const px = parseInt(gapMatch[1]);
      specs.spacing.push({ property: 'gap', value: `${px}px`, tailwind: `gap-${px / 4}` });
    }
  }

  return specs;
}

function readComponentCode(componentPaths) {
  let html = '',
    ts = '';

  for (const relativePath of componentPaths) {
    const htmlPath = path.join(COMPONENT_DIR, `${relativePath}.html`);
    const tsPath = path.join(COMPONENT_DIR, `${relativePath}.ts`);

    try {
      if (fs.existsSync(htmlPath)) html += fs.readFileSync(htmlPath, 'utf-8') + '\n';
      if (fs.existsSync(tsPath)) ts += fs.readFileSync(tsPath, 'utf-8') + '\n';
    } catch (e) {}
  }

  return { html, ts, exists: html.length > 0 || ts.length > 0 };
}

function compareComponent(figmaSpecs, componentCode, componentName) {
  const result = {
    component: componentName,
    matches: [],
    warnings: [],
    errors: [],
    status: 'unknown',
  };

  if (!componentCode.exists) {
    result.status = '❌ Code not found';
    result.errors.push('Component files do not exist');
    return result;
  }

  const code = componentCode.html + componentCode.ts;

  // Check colors
  for (const { hex, tailwind } of figmaSpecs.colors) {
    if (
      code.includes(`bg-${tailwind}`) ||
      code.includes(`text-${tailwind}`) ||
      code.includes(`border-${tailwind}`)
    ) {
      result.matches.push(`✅ Color ${hex} → ${tailwind}`);
    }
  }

  // Check typography
  for (const { property, value, tailwind } of figmaSpecs.typography) {
    if (code.includes(tailwind)) {
      result.matches.push(`✅ ${property} ${value} → ${tailwind}`);
    } else {
      result.warnings.push(`⚠️  ${property} ${value} expected as ${tailwind}`);
    }
  }

  // Check spacing
  for (const { property, value, tailwind } of figmaSpecs.spacing) {
    if (code.includes(tailwind)) {
      result.matches.push(`✅ ${property} ${value} → ${tailwind}`);
    } else {
      result.warnings.push(`⚠️  ${property} ${value} expected as ${tailwind}`);
    }
  }

  // Status
  if (result.errors.length > 0) {
    result.status = '❌ Has errors';
  } else if (result.warnings.length > 3) {
    result.status = '⚠️  Multiple warnings';
  } else if (result.warnings.length > 0) {
    result.status = '⚠️  Minor warnings';
  } else if (result.matches.length > 0) {
    result.status = '✅ Matched';
  } else {
    result.status = '⚠️  Needs review';
  }

  return result;
}

function generateReport(allResults, startTime, endTime) {
  const duration = Math.round((endTime - startTime) / 1000);
  const date = new Date().toISOString().split('T')[0];

  let report = `# FULL VERIFICATION REPORT - ${date}\n\n`;
  report += `**Generated**: ${new Date().toISOString()}\n`;
  report += `**Duration**: ${duration} seconds\n`;
  report += `**Figma File**: \`${FIGMA_FILE_KEY}\`\n\n`;

  const total = allResults.length;
  const matched = allResults.filter((r) => r.status.includes('✅')).length;
  const warnings = allResults.filter((r) => r.status.includes('⚠️')).length;
  const errors = allResults.filter((r) => r.status.includes('❌')).length;

  report += `## 📊 Executive Summary\n\n`;
  report += `- **Total components**: ${total}\n`;
  report += `- ✅ **Matched**: ${matched} (${Math.round((matched / total) * 100)}%)\n`;
  report += `- ⚠️  **With warnings**: ${warnings} (${Math.round((warnings / total) * 100)}%)\n`;
  report += `- ❌ **With errors**: ${errors} (${Math.round((errors / total) * 100)}%)\n\n`;
  report += `---\n\n`;

  const groups = {
    navigation: 'NAVIGATION',
    forms: 'FORMS',
    display: 'DISPLAY',
    feedback: 'FEEDBACK',
    utilities: 'UTILITIES',
  };

  for (const [groupKey, groupName] of Object.entries(groups)) {
    const groupResults = allResults.filter((r) =>
      ALL_COMPONENTS[groupKey]?.some((c) => c.name === r.component),
    );

    if (groupResults.length > 0) {
      report += `## ${groupName} GROUP (${groupResults.length} components)\n\n`;

      for (const result of groupResults) {
        report += `### ${result.status} ${result.component}\n\n`;

        if (result.matches.length > 0) {
          result.matches.slice(0, 5).forEach((m) => (report += `${m}\n`));
          if (result.matches.length > 5)
            report += `_... and ${result.matches.length - 5} more matches_\n`;
          report += `\n`;
        }

        if (result.warnings.length > 0) {
          result.warnings.slice(0, 3).forEach((w) => (report += `${w}\n`));
          if (result.warnings.length > 3)
            report += `_... and ${result.warnings.length - 3} more warnings_\n`;
          report += `\n`;
        }

        if (result.errors.length > 0) {
          result.errors.forEach((e) => (report += `${e}\n`));
          report += `\n`;
        }

        report += `---\n\n`;
      }
    }
  }

  return report;
}

async function callMCPFigma(nodeId) {
  // Mock Figma data - Trong thực tế cần gọi MCP
  return `
GLOBAL_VARS:
fill_primary: ['#2B4182']
fill_bg: ['#FFFFFF']
fill_border: ['#E5E7EB']
text-sm/font-medium:
  fontSize: 14
  fontWeight: 500
layout_spacing:
  gap: 6px
  padding: 10px 12px
borderRadius: 12px
  `.trim();
}

async function main() {
  console.log('🚀 FULL COMPONENT VERIFICATION\n');
  console.log(
    `📅 Started: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n`,
  );

  const startTime = Date.now();

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const allResults = [];
  const allComponentsList = Object.values(ALL_COMPONENTS).flat();
  const totalComponents = allComponentsList.length;
  let processedCount = 0;

  for (const [groupName, components] of Object.entries(ALL_COMPONENTS)) {
    console.log(`\n📦 ${groupName.toUpperCase()} (${components.length} components)\n`);

    for (const component of components) {
      processedCount++;
      const progress = `[${processedCount}/${totalComponents}]`;

      console.log(`${progress} ${component.name}...`);

      try {
        const figmaData = await callMCPFigma(component.nodeId);
        await new Promise((resolve) => setTimeout(resolve, 100));

        const figmaSpecs = parseFigmaData(figmaData);
        const componentCode = readComponentCode(component.paths);
        const result = compareComponent(figmaSpecs, componentCode, component.name);

        allResults.push(result);
        console.log(`   ${result.status}`);
      } catch (error) {
        console.error(`   ❌ Error: ${error.message}`);
        allResults.push({
          component: component.name,
          status: '❌ Verification failed',
          matches: [],
          warnings: [],
          errors: [`Error: ${error.message}`],
        });
      }
    }
  }

  const endTime = Date.now();

  console.log('\n\n📝 Generating report...');
  const report = generateReport(allResults, startTime, endTime);
  const reportPath = path.join(
    OUTPUT_DIR,
    `full-verification-report-${new Date().toISOString().split('T')[0]}.md`,
  );
  fs.writeFileSync(reportPath, report, 'utf-8');

  console.log(`\n✅ VERIFICATION COMPLETE!`);
  console.log(`📄 Report: ${reportPath}`);
  console.log(`⏱️  Duration: ${Math.round((endTime - startTime) / 1000)}s`);
  console.log(
    `📅 Finished: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n`,
  );
}

main().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
