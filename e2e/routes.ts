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
   * Route con của khu ứng dụng — đọc từ `onluyenv4.routes.ts`.
   *
   * `app.routes.ts` chỉ khai `path: 'onluyenv4'` với `loadChildren`, nên regex
   * trên không thấy route con. Không đọc thêm thì mọi màn nằm ngoài bộ rà.
   *
   * Đây là lý do MỌI đường dẫn cấp một của khu đó khai trong một file: tách ra
   * nhiều file theo nghiệp vụ thì phép đọc này bỏ sót im lặng.
   */
  const appSrc = readFileSync(
    join(process.cwd(), 'src/app/modules/onluyenv4/onluyenv4.routes.ts'),
    'utf8',
  );
  const appPaths = [...appSrc.matchAll(/path:\s*'([^']*)'/g)]
    .map((m) => m[1])
    /**
     * Bỏ route có tham số (`lop-hoc-so/:classId`).
     *
     * Mở nguyên văn thì trình duyệt nhận URL chứa dấu hai chấm, không khớp
     * route nào, và bộ rà báo đỏ vì trang rỗng — trong khi màn đó hoàn toàn
     * bình thường. Muốn rà màn chi tiết thì viết test riêng với một mã thật.
     */
    .filter((p) => !p.includes(':'))
    .map((p) => (p ? `onluyenv4/${p}` : 'onluyenv4'));

  // Đối chứng dương: phép đọc hỏng và "khu rỗng" trông giống hệt nhau.
  if (appPaths.length < 20) {
    throw new Error(
      `Chỉ đọc được ${appPaths.length} route từ onluyenv4.routes.ts — quá ít, phép đọc hỏng.`,
    );
  }
  if (!appPaths.includes('onluyenv4/login')) {
    throw new Error('Không đọc được route con của khu ứng dụng — bộ rà sẽ bỏ sót trang đăng nhập.');
  }

  return [...new Set([...paths.filter((p) => p !== 'onluyenv4'), ...appPaths])];
}
