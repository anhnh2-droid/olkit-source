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

  /**
   * Route con của khu demo — đọc từ `demo.routes.ts`.
   *
   * `app.routes.ts` chỉ khai `path: 'demo'` với `loadChildren`, nên regex trên
   * không thấy route con. Không đọc thêm thì `/demo/login` nằm ngoài bộ rà.
   */
  const demoSrc = readFileSync(join(process.cwd(), 'src/app/modules/demo/demo.routes.ts'), 'utf8');
  const demoPaths = [...demoSrc.matchAll(/path:\s*'([^']*)'/g)]
    .map((m) => m[1])
    .map((p) => (p ? `demo/${p}` : 'demo'));

  if (!demoPaths.includes('demo/login')) {
    throw new Error('Không đọc được route con của khu demo — bộ rà sẽ bỏ sót /demo/login.');
  }

  return [...new Set([...paths.filter((p) => p !== 'demo'), ...demoPaths])];
}
