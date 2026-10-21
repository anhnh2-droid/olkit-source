const fs = require('fs');
const path = require('path');

const results = JSON.parse(fs.readFileSync('icon_scan_results.json', 'utf-8'));

// Định nghĩa hàm phân loại icon theo collection
function classifyIcons(iconNames) {
  const lucide = [];
  const solar = [];
  const mynaui = [];
  const core = [];

  for (const icon of iconNames) {
    // Bỏ qua các không phải icon names (templates, etc.)
    if (icon.includes('{{') || icon.includes('}}') || icon.trim() === '') {
      continue;
    }

    if (icon.startsWith('lucide:') || icon.startsWith('lucide_')) {
      const name = icon.replace('lucide:', '').replace('lucide_', '');
      if (name) lucide.push(name);
    } else if (icon.startsWith('solar:') || icon.startsWith('solar_')) {
      const name = icon.replace('solar:', '').replace('solar_', '');
      if (name) solar.push(name);
    } else if (icon.startsWith('mynaui:') || icon.startsWith('mynaui_')) {
      const name = icon.replace('mynaui:', '').replace('mynaui_', '');
      if (name) mynaui.push(name);
    } else {
      // CORE_ICONS
      if (icon.length > 0) core.push(icon);
    }
  }

  return {
    lucide: [...new Set(lucide)],
    solar: [...new Set(solar)],
    mynaui: [...new Set(mynaui)],
    core: [...new Set(core)]
  };
}

// Tạo import statements
function generateImports(classified) {
  const imports = [];
  
  if (classified.lucide.length > 0) {
    const iconList = classified.lucide.map(i => `lucide_${i}`).join(', ');
    imports.push(`import { ${iconList} } from '@edmicro/olkit-icons/lucide';`);
  }
  
  if (classified.solar.length > 0) {
    const iconList = classified.solar.map(i => `solar_${i}`).join(', ');
    imports.push(`import { ${iconList} } from '@edmicro/olkit-icons/solar';`);
  }
  
  if (classified.mynaui.length > 0) {
    const iconList = classified.mynaui.map(i => `mynaui_${i}`).join(', ');
    imports.push(`import { ${iconList} } from '@edmicro/olkit-icons/mynaui';`);
  }
  
  return imports;
}

// Tạo providers object
function generateProvidersObject(classified) {
  const icons = {};
  
  for (const icon of classified.lucide) {
    icons[`lucide_${icon}`] = `lucide_${icon}`;
  }
  
  for (const icon of classified.solar) {
    icons[`solar_${icon}`] = `solar_${icon}`;
  }
  
  for (const icon of classified.mynaui) {
    icons[`mynaui_${icon}`] = `mynaui_${icon}`;
  }
  
  // KHÔNG add core icons vào providers (chúng tự động load)
  
  return icons;
}

// Main logic
const report = [];

for (const comp of results) {
  const iconNames = comp.Icons.split(', ').map(i => i.trim());
  const classified = classifyIcons(iconNames);
  
  // Bỏ qua nếu không có custom icons (chỉ có core icons)
  const hasCustom = classified.lucide.length > 0 || classified.solar.length > 0 || classified.mynaui.length > 0;
  
  report.push({
    component: comp.Component,
    componentDir: comp.ComponentDir,
    classified: classified,
    hasCustom: hasCustom,
    imports: generateImports(classified),
    providersObject: generateProvidersObject(classified)
  });
}

// In ra report
console.log('ICON CLASSIFICATION REPORT');
console.log('='.repeat(80));

let coreOnlyCount = 0;
let needsFixCount = 0;

for (const r of report) {
  const lucideCount = r.classified.lucide.length;
  const solarCount = r.classified.solar.length;
  const mynauiCount = r.classified.mynaui.length;
  const coreCount = r.classified.core.length;
  
  if (!r.hasCustom) {
    coreOnlyCount++;
  } else {
    needsFixCount++;
  }
  
  console.log(`\n${r.component}:`);
  console.log(`  Lucide: ${lucideCount}, Solar: ${solarCount}, Mynaui: ${mynauiCount}, Core: ${coreCount}`);
  
  if (r.imports.length > 0) {
    console.log(`  Imports:`);
    r.imports.forEach(imp => console.log(`    ${imp}`));
  }
  
  if (Object.keys(r.providersObject).length > 0) {
    console.log(`  Providers: { ${Object.keys(r.providersObject).join(', ')} }`);
  }
}

console.log('\n' + '='.repeat(80));
console.log(`\nTotal components: ${report.length}`);
console.log(`Components needing custom icon provider: ${needsFixCount}`);
console.log(`Components with CORE_ICONS only: ${coreOnlyCount}`);

// Lưu report để dùng cho bước fix
fs.writeFileSync('icon_fix_plan.json', JSON.stringify(report, null, 2));
console.log('\nPlan saved to: icon_fix_plan.json');
