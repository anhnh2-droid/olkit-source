const fs = require('fs');

const files = [
  'projects/olkit/src/lib/command/command.component.ts',
  'projects/olkit/src/lib/chart/chart.component.ts',
  'projects/olkit/src/lib/app-nav/app-nav.component.ts',
];

files.forEach((file) => {
  console.log(`Đang sửa ${file}...`);
  let content = fs.readFileSync(file, 'utf8');

  // Đơn giản: thay .flatMap(...) thành .map(...).reduce(...)
  // và thay .flat() thành .reduce(...)
  
  // 1. Thay .flatMap( thành .map( (sẽ xử lý reduce sau)
  const originalContent = content;
  content = content.replace(/\.flatMap\(/g, '.map(');
  
  // 2. Đếm số lần thay để biết cần thêm bao nhiêu .reduce()
  const flatMapCount = (originalContent.match(/\.flatMap\(/g) || []).length;
  
  // 3. Thay .flat() thành .reduce()
  content = content.replace(/\.flat\(\)/g, '.reduce((a, b) => a.concat(b), [])');
  
  // 4. Với mỗi chỗ flatMap đã thay, tìm và thêm .reduce() ở cuối biểu thức map
  // Pattern: tìm .map((x) => x.items) hoặc .map((x) => x.data) 
  // rồi thêm .reduce() nếu chưa có
  if (flatMapCount > 0) {
    // Tìm các .map(() => ...) mà sau nó KHÔNG có .reduce() ngay
    content = content.replace(
      /\.map\(\(([a-z]+)\)\s*=>\s*\1\.(items|data|children)\)(?!\s*\.reduce)/g,
      '.map(($1) => $1.$2).reduce((a, b) => a.concat(b), [])'
    );
  }

  fs.writeFileSync(file, content, 'utf8');
  console.log(`✓ Đã sửa ${file}`);
});

console.log('\n✓ Hoàn tất!');
