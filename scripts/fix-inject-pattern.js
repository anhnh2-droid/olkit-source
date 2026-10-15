/**
 * Script tự động fix pattern inject() ở field initializers
 * 
 * Chuyển đổi:
 *   private readonly service = inject(Service);
 * Thành:
 *   private readonly service: Service;
 *   constructor() {
 *     this.service = inject(Service);
 *   }
 * 
 * Fix lỗi NG0203 trong Angular 22 production build
 */

const fs = require('fs');
const path = require('path');

const filesToFix = [
  'projects/olkit/src/lib/drawer/drawer.component.ts',
  'projects/olkit/src/lib/modal/modal.component.ts',
  'projects/olkit/src/lib/command/command.component.ts',
  'projects/olkit/src/lib/alert-dialog/alert-dialog.component.ts',
  'projects/olkit/src/lib/dropdown/dropdown.component.ts',
  'projects/olkit/src/lib/dropdown/dropdown-item.component.ts',
  'projects/olkit/src/lib/dropdown/dropdown-search.component.ts',
  'projects/olkit/src/lib/popover/popover.component.ts',
  'projects/olkit/src/lib/datepicker/datepicker.component.ts',
  'projects/olkit/src/lib/datepicker/date-range-picker.component.ts',
  'projects/olkit/src/lib/datepicker/datepicker.directive.ts',
  'projects/olkit/src/lib/forms/autocomplete/autocomplete.component.ts',
  'projects/olkit/src/lib/forms/select/select.component.ts',
  'projects/olkit/src/lib/forms/timepicker/timepicker.component.ts',
  'projects/olkit/src/lib/navbar/navbar.component.ts',
  'projects/olkit/src/lib/navbar/nav-dropdown.component.ts',
  'projects/olkit/src/lib/menubar/menubar.component.ts',
  'projects/olkit/src/lib/app-nav/app-nav.component.ts',
  'projects/olkit/src/lib/app-header/app-header.component.ts',
  'projects/olkit/src/lib/image-preview/image-preview.component.ts',
  'projects/olkit/src/lib/accordion/accordion-item.component.ts',
  'projects/olkit/src/lib/breadcrumb/breadcrumb-item.component.ts',
  'projects/olkit/src/lib/carousel/carousel.component.ts',
  'projects/olkit/src/lib/list-group/list-group-item.component.ts',
  'projects/olkit/src/lib/logo/logo.component.ts',
  'projects/olkit/src/lib/resizable/resizable.component.ts',
  'projects/olkit/src/lib/scrollspy/scrollspy.component.ts',
  'projects/olkit/src/lib/speed-dial/speed-dial.component.ts',
  'projects/olkit/src/lib/stepper/step-item.component.ts',
  'projects/olkit/src/lib/tabs/tab-item.component.ts',
  'projects/olkit/src/lib/tooltip/tooltip.directive.ts',
  'projects/olkit/src/lib/shared/services/overlay-container.service.ts',
];

function fixFile(filePath) {
  const fullPath = path.join(process.cwd(), filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Bỏ qua: ${filePath} (không tồn tại)`);
    return false;
  }

  let content = fs.readFileSync(fullPath, 'utf-8');
  const originalContent = content;

  // Regex để tìm các field inject()
  const injectPattern = /^(\s+)(private|protected|public)(\s+readonly)?\s+(\w+)\s*=\s*inject\(([^)]+)\);?$/gm;
  
  const matches = [];
  let match;
  
  // Thu thập tất cả các match
  while ((match = injectPattern.exec(content)) !== null) {
    matches.push({
      fullMatch: match[0],
      indent: match[1],
      visibility: match[2],
      readonly: match[3] || '',
      fieldName: match[4],
      injectArgs: match[5],
    });
  }

  if (matches.length === 0) {
    console.log(`✓ Bỏ qua: ${filePath} (không có inject pattern)`);
    return false;
  }

  // Thay thế các field declarations thành type declarations
  matches.forEach(m => {
    const typeDeclaration = `${m.indent}${m.visibility}${m.readonly} ${m.fieldName}: ${m.injectArgs.split(',')[0].trim()};`;
    content = content.replace(m.fullMatch, typeDeclaration);
  });

  // Tìm constructor
  const constructorRegex = /(\s+)constructor\s*\([^)]*\)\s*\{/;
  const constructorMatch = content.match(constructorRegex);

  if (!constructorMatch) {
    // Không có constructor - tạo mới
    const classMatch = content.match(/(export class \w+[^{]*\{)/);
    if (!classMatch) {
      console.log(`❌ Lỗi: ${filePath} - Không tìm thấy class declaration`);
      return false;
    }

    const indent = matches[0].indent;
    const injections = matches.map(m => 
      `${indent}  this.${m.fieldName} = inject(${m.injectArgs});`
    ).join('\n');

    const newConstructor = `\n${indent}constructor() {\n${indent}  // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build\n${injections}\n${indent}}\n`;
    
    content = content.replace(
      classMatch[0],
      classMatch[0] + newConstructor
    );
  } else {
    // Đã có constructor - thêm vào đầu constructor body
    const indent = constructorMatch[1];
    const injections = matches.map(m => 
      `${indent}  this.${m.fieldName} = inject(${m.injectArgs});`
    ).join('\n');

    const comment = `${indent}  // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build\n`;
    
    content = content.replace(
      constructorMatch[0],
      constructorMatch[0] + '\n' + comment + injections
    );
  }

  if (content !== originalContent) {
    fs.writeFileSync(fullPath, content, 'utf-8');
    console.log(`✅ Fixed: ${filePath} (${matches.length} inject calls)`);
    return true;
  }

  return false;
}

console.log('🔧 Bắt đầu fix inject() pattern trong Angular components...\n');

let fixedCount = 0;
let skippedCount = 0;
let errorCount = 0;

filesToFix.forEach(file => {
  try {
    if (fixFile(file)) {
      fixedCount++;
    } else {
      skippedCount++;
    }
  } catch (error) {
    console.log(`❌ Lỗi khi xử lý ${file}:`, error.message);
    errorCount++;
  }
});

console.log('\n📊 Tổng kết:');
console.log(`   ✅ Đã fix: ${fixedCount} files`);
console.log(`   ⚠️  Bỏ qua: ${skippedCount} files`);
console.log(`   ❌ Lỗi: ${errorCount} files`);

if (fixedCount > 0) {
  console.log('\n🎉 Hoàn tất! Bây giờ có thể build production để kiểm tra.');
}
