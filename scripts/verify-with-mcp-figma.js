/**
 * VERIFICATION SCRIPT WITH MCP FIGMA AI BRIDGE
 * 
 * Tự động verify 28 components so với Figma specs
 * Sử dụng MCP Figma AI Bridge đã có sẵn
 * 
 * Usage: node scripts/verify-with-mcp-figma.js
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Configuration
const FIGMA_FILE_KEY = 'lip4g3PkcupVurtCxXCkEz';
const OUTPUT_DIR = path.join(__dirname, '../documents/verification');
const COMPONENT_DIR = path.join(__dirname, '../projects/olkit/src/lib');

// Component list
const COMPONENTS = {
  navigation: [
    { name: 'Navbar', nodeId: '3279-21067', path: 'navbar' },
    { name: 'Sidebar', nodeId: '3279-34616', path: 'sidebar' },
    { name: 'Bottom Nav', nodeId: '208-15901', path: 'bottom-nav' },
    { name: 'Tabs', nodeId: '3283-24214', path: 'tabs' },
    { name: 'Breadcrumbs', nodeId: '3284-24206', path: 'breadcrumb' },
    { name: 'Pagination', nodeId: '3284-22482', path: 'pagination' },
    { name: 'Stepper', nodeId: '110-14549', path: 'stepper' },
    { name: 'Dropdown', nodeId: '3282-18862', path: 'dropdown' },
  ],
  forms: [
    { name: 'Forms', nodeId: '3279-34618', path: 'input' },
    { name: 'Floating Label', nodeId: '1149-50453', path: 'floating-input' },
    { name: 'Checkbox', nodeId: '1149-54696', path: 'checkbox' },
    { name: 'Toggle', nodeId: '1149-54431', path: 'toggle' },
    { name: 'Slider', nodeId: '1149-54339', path: 'slider' },
    { name: 'Datepicker', nodeId: '1149-51144', path: 'datepicker' },
    { name: 'Timepicker', nodeId: '1149-52187', path: 'timepicker' },
    { name: 'Autocomplete', nodeId: '1149-53107', path: 'autocomplete' },
  ],
  display: [
    { name: 'Tables', nodeId: '3284-22719', path: 'table' },
    { name: 'List', nodeId: '3284-24113', path: 'list' },
    { name: 'Tree View', nodeId: '5007-22406', path: 'tree' },
    { name: 'Charts', nodeId: '3304-2282', path: 'charts' },
    { name: 'Progress', nodeId: '3283-24173', path: 'progress' },
    { name: 'Timeline', nodeId: '1149-91247', path: 'timeline' },
    { name: 'Gallery', nodeId: '320-17990', path: 'gallery' },
    { name: 'Carousel', nodeId: '3284-23924', path: 'carousel' },
    { name: 'Jumbotron', nodeId: '267-16342', path: 'jumbotron' },
    { name: 'Device Mockup', nodeId: '702-18224', path: 'device-mockup' },
    { name: 'Rating', nodeId: '1149-82443', path: 'rating' },
    { name: 'Chat Bubble', nodeId: '380-18014', path: 'chat-bubble' },
  ],
};

// Conversion maps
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

/**
 * Parse Figma data từ MCP response
 */
function parseFigmaData(figmaText) {
  const specs = {
    colors: [],
    typography: [],
    spacing: [],
    borderRadius: [],
    shadows: [],
  };

  const lines = figmaText.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Parse colors
    if (line.includes('#') && line.includes("'")) {
      const colorMatch = line.match(/'(#[A-F0-9]{6})'/i);
      if (colorMatch) {
        const hex = colorMatch[1].toUpperCase();
        const tailwind = COLOR_MAP[hex];
        if (tailwind) {
          specs.colors.push({ hex, tailwind });
        }
      }
    }
    
    // Parse typography
    if (line.includes('fontSize:')) {
      const sizeMatch = line.match(/fontSize:\s*(\d+)/);
      if (sizeMatch) {
        const px = parseInt(sizeMatch[1]);
        const tailwind = FONT_SIZE_MAP[px];
        if (tailwind) {
          specs.typography.push({ property: 'fontSize', value: `${px}px`, tailwind });
        }
      }
    }
    
    if (line.includes('fontWeight:')) {
      const weightMatch = line.match(/fontWeight:\s*(\d+)/);
      if (weightMatch) {
        const weight = parseInt(weightMatch[1]);
        const tailwind = FONT_WEIGHT_MAP[weight];
        if (tailwind) {
          specs.typography.push({ property: 'fontWeight', value: weight, tailwind });
        }
      }
    }
    
    // Parse spacing (gap, padding)
    if (line.includes('gap:')) {
      const gapMatch = line.match(/gap:\s*(\d+)px/);
      if (gapMatch) {
        const px = parseInt(gapMatch[1]);
        const rem = px / 4;
        specs.spacing.push({ property: 'gap', value: `${px}px`, tailwind: `gap-${rem}` });
      }
    }
    
    if (line.includes('padding:')) {
      const paddingMatch = line.match(/padding:\s*([\d\s]+)px/);
      if (paddingMatch) {
        specs.spacing.push({ property: 'padding', value: paddingMatch[1].trim() });
      }
    }
    
    // Parse border radius
    if (line.includes('borderRadius:')) {
      const radiusMatch = line.match(/borderRadius:\s*(\d+)px/);
      if (radiusMatch) {
        const px = parseInt(radiusMatch[1]);
        const tailwindMap = {
          0: 'rounded-none',
          4: 'rounded',
          6: 'rounded-md',
          8: 'rounded-lg',
          12: 'rounded-xl',
          16: 'rounded-2xl',
          20: 'rounded-3xl',
          9999: 'rounded-full',
        };
        const tailwind = tailwindMap[px] || `rounded-[${px}px]`;
        specs.borderRadius.push({ value: `${px}px`, tailwind });
      }
    }
  }
  
  return specs;
}

/**
 * Read component code
 */
function readComponentCode(componentPath) {
  const htmlPath = path.join(COMPONENT_DIR, componentPath, `${componentPath}.component.html`);
  const tsPath = path.join(COMPONENT_DIR, componentPath, `${componentPath}.component.ts`);
  
  let html = '';
  let ts = '';
  
  try {
    if (fs.existsSync(htmlPath)) {
      html = fs.readFileSync(htmlPath, 'utf-8');
    }
  } catch (e) {
    // Ignore
  }
  
  try {
    if (fs.existsSync(tsPath)) {
      ts = fs.readFileSync(tsPath, 'utf-8');
    }
  } catch (e) {
    // Ignore
  }
  
  return { html, ts };
}

/**
 * Compare specs vs code
 */
function compareComponent(figmaSpecs, componentCode, componentName) {
  const result = {
    component: componentName,
    matches: [],
    warnings: [],
    errors: [],
    status: 'unknown',
  };
  
  const code = componentCode.html + componentCode.ts;
  
  if (!code) {
    result.errors.push('Component code not found');
    result.status = '❌ Not implemented';
    return result;
  }
  
  // Check colors
  for (const { hex, tailwind } of figmaSpecs.colors) {
    if (code.includes(`bg-${tailwind}`) || code.includes(`text-${tailwind}`) || code.includes(`border-${tailwind}`)) {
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
    if (tailwind && code.includes(tailwind)) {
      result.matches.push(`✅ ${property} ${value} → ${tailwind}`);
    } else if (tailwind) {
      result.warnings.push(`⚠️  ${property} ${value} expected as ${tailwind}`);
    }
  }
  
  // Check border radius
  for (const { value, tailwind } of figmaSpecs.borderRadius) {
    if (code.includes(tailwind)) {
      result.matches.push(`✅ Border radius ${value} → ${tailwind}`);
    }
  }
  
  // Determine status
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

/**
 * Generate report
 */
function generateReport(allResults, startTime, endTime) {
  const duration = Math.round((endTime - startTime) / 1000);
  const date = new Date().toISOString().split('T')[0];
  
  let report = `# VERIFICATION REPORT - ${date}\n\n`;
  report += `**Generated**: ${new Date().toISOString()}\n`;
  report += `**Duration**: ${duration} seconds\n`;
  report += `**Figma File**: \`${FIGMA_FILE_KEY}\`\n\n`;
  
  // Summary
  const total = allResults.length;
  const matched = allResults.filter(r => r.status.includes('✅')).length;
  const warnings = allResults.filter(r => r.status.includes('⚠️')).length;
  const errors = allResults.filter(r => r.status.includes('❌')).length;
  
  report += `## 📊 Executive Summary\n\n`;
  report += `- **Total components**: ${total}\n`;
  report += `- ✅ **Matched**: ${matched}\n`;
  report += `- ⚠️  **With warnings**: ${warnings}\n`;
  report += `- ❌ **With errors**: ${errors}\n\n`;
  report += `---\n\n`;
  
  // Group by status
  const groups = {
    navigation: 'NAVIGATION',
    forms: 'FORMS',
    display: 'DISPLAY',
  };
  
  for (const [groupKey, groupName] of Object.entries(groups)) {
    const groupResults = allResults.filter(r => 
      COMPONENTS[groupKey].some(c => c.name === r.component)
    );
    
    if (groupResults.length > 0) {
      report += `## ${groupName} GROUP (${groupResults.length} components)\n\n`;
      
      for (const result of groupResults) {
        report += `### ${result.status} ${result.component}\n\n`;
        
        if (result.matches.length > 0) {
          result.matches.forEach(m => report += `${m}\n`);
          report += `\n`;
        }
        
        if (result.warnings.length > 0) {
          result.warnings.forEach(w => report += `${w}\n`);
          report += `\n`;
        }
        
        if (result.errors.length > 0) {
          result.errors.forEach(e => report += `${e}\n`);
          report += `\n`;
        }
        
        report += `---\n\n`;
      }
    }
  }
  
  return report;
}

/**
 * Simulate MCP call (placeholder)
 * Trong thực tế, cần gọi MCP qua IPC hoặc HTTP
 */
async function callMCPFigma(nodeId) {
  // TODO: Implement actual MCP call
  // For now, return mock data structure
  return `
GLOBAL_VARS:
fill_658ab2fa:
  - '#FFFFFF'
fill_b8e4da24:
  - '#E5E7EB'
text-sm/font-medium:
  fontFamily: Inter
  fontWeight: 500
  fontSize: 14
  lineHeight: 20px
layout_2c74cf92:
  gap: 6px
  padding: 10px 16px
borderRadius: 12px
  `.trim();
}

/**
 * Main function
 */
async function main() {
  console.log('🚀 Starting verification with MCP Figma AI Bridge...\n');
  console.log(`📅 Started at: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n`);
  
  const startTime = Date.now();
  
  // Ensure output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  const allResults = [];
  let processedCount = 0;
  const totalComponents = Object.values(COMPONENTS).flat().length;
  
  // Process each group
  for (const [groupName, components] of Object.entries(COMPONENTS)) {
    console.log(`\n📦 ${groupName.toUpperCase()} (${components.length} components)\n`);
    
    for (const component of components) {
      processedCount++;
      const progress = `[${processedCount}/${totalComponents}]`;
      
      console.log(`${progress} Verifying ${component.name}...`);
      
      try {
        // Call MCP Figma
        const figmaData = await callMCPFigma(component.nodeId);
        
        // Wait 1s to avoid rate limit
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Parse Figma specs
        const figmaSpecs = parseFigmaData(figmaData);
        
        // Read component code
        const componentCode = readComponentCode(component.path);
        
        // Compare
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
  
  // Generate report
  console.log('\n\n📝 Generating report...');
  const report = generateReport(allResults, startTime, endTime);
  const reportPath = path.join(OUTPUT_DIR, `verification-report-${new Date().toISOString().split('T')[0]}.md`);
  fs.writeFileSync(reportPath, report, 'utf-8');
  
  console.log(`\n✅ Verification complete!`);
  console.log(`📄 Report: ${reportPath}`);
  console.log(`⏱️  Duration: ${Math.round((endTime - startTime) / 1000)}s`);
  console.log(`📅 Finished at: ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n`);
}

// Run
main().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
