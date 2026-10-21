const fs = require('fs');

const files = [
  'projects/olkit/src/lib/command/command.component.ts',
  'projects/olkit/src/lib/chart/chart.component.ts',
  'projects/olkit/src/lib/app-nav/app-nav.component.ts',
];

files.forEach((file) => {
  console.log(`Đang sửa ${file}...`);
  let content = fs.readFileSync(file, 'utf8');

  // 1. Thay .flatMap((args) => expression) -> .map((args) => expression).reduce((a, b) => a.concat(b), [])
  content = content.replace(/\.flatMap\(/g, '.map(');
  
  // 2. Thay .flat() -> .reduce((a, b) => a.concat(b), [])
  content = content.replace(/\.flat\(\)/g, '.reduce((a, b) => a.concat(b), [])');
  
  // 3. Sau khi thay flatMap -> map, cần thêm reduce ở cuối
  // Pattern: .map(...).reduce nếu trước đó là array of arrays
  // Tìm: .map((x) => x.items) và thêm .reduce sau nó
  content = content.replace(
    /\.map\(\(([^)]+)\)\s*=>\s*\1\.(items|data|children)\)/g,
    '.map(($1) => $1.$2).reduce((a, b) => a.concat(b), [])'
  );

  fs.writeFileSync(file, content, 'utf8');
  console.log(`✓ Đã sửa ${file}`);
});

console.log('\n✓ Hoàn tất!');
