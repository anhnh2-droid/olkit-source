import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Danh sách route đọc THẲNG từ `app.routes.ts`, không chép tay.
 *
 * Chép tay thì thêm trang mới mà quên cập nhật là bộ rà bỏ sót im lặng — đúng
 * loại lỗi khó thấy nhất. Đọc từ nguồn thì trang mới tự vào bộ rà.
 */
export function loadRoutes(): string[] {
  const src = readFileSync(join(process.cwd(), 'src/app/app.routes.ts'), 'utf8');
  const paths = [...src.matchAll(/path:\s*'([^']*)'/g)]
    .map((m) => m[1])
    .filter((p) => p && p !== '**');

  // Đối chứng dương: đọc hỏng và "không có route nào" trông giống hệt nhau.
  if (paths.length < 40) {
    throw new Error(
      `Chỉ đọc được ${paths.length} route từ app.routes.ts — quá ít, phép đọc hỏng. ` +
        `Bộ rà sẽ báo xanh giả nếu bỏ qua.`,
    );
  }
  return [...new Set(paths)];
}
