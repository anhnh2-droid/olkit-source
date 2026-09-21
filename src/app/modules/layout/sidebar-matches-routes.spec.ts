import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { LayoutComponent } from './layout';
import { routes } from '../../app.routes';

/**
 * Thêm một trang docs phải sửa BA chỗ, lệch một chỗ là trang không tới được:
 *
 *   1. `src/app/modules/docs/<tên>-doc/`  — component
 *   2. `app.routes.ts`                    — đường dẫn lazy
 *   3. `layout.ts`                        — mục trong sidebar
 *
 * Không test nào gác việc này cho tới 2026-09-18 — đo được: `layout.spec.ts`
 * chỉ ĐẾM số mục, không đối chiếu với bảng route. Hệ quả có thể xảy ra:
 *
 *   · sidebar có mục, route không có  -> bấm vào ra trang trắng
 *   · route có, sidebar không có      -> trang sống nhưng không ai tìm thấy,
 *     đúng tình cảnh `ol-select` trước hôm nay: component đủ 40 API, nằm
 *     trong `public-api.ts`, nhưng KHÔNG có trang docs nào.
 *
 * Test này khoá chiều thứ nhất chặt (mọi mục sidebar phải có route), và
 * chiều thứ hai theo NGƯỠNG — vài route là trang kỹ thuật không lên sidebar.
 */
describe('Sidebar khớp bảng route', () => {
  let cmp: LayoutComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LayoutComponent],
      providers: [provideRouter([])],
    });
    cmp = TestBed.createComponent(LayoutComponent).componentInstance;
  });

  /** Mọi `path` con của layout, kể cả nhánh `loadChildren`. */
  const routePaths = (): Set<string> => {
    const out = new Set<string>();
    const walk = (rs: Routes) => {
      for (const r of rs) {
        if (r.path) out.add(r.path);
        if (r.children) walk(r.children);
      }
    };
    walk(routes);
    return out;
  };

  /** Mọi mục sidebar, gồm cả mục cấp cao ngoài nhóm. */
  const sidebarItems = () => [...cmp.sidebarGroups.flatMap((n) => n.items), ...cmp.topLevel];

  it('đối chứng dương: đọc được cả hai nguồn', () => {
    const rt = routePaths();
    const sb = sidebarItems();
    // Ngưỡng đặt DƯỚI số đo thật (2026-09-18: 60 route, 62 mục) để thêm trang
    // không phải sửa test.
    expect(rt.size, 'số route').toBeGreaterThan(40);
    expect(sb.length, 'số mục sidebar').toBeGreaterThan(40);
    // và phải thật sự khớp được ít nhất một cái — chống ca đọc ra hai tập rời
    expect(rt.has('select')).toBe(true);
    expect(sb.some((m) => m.id === 'select')).toBe(true);
  });

  /**
   * Chiều NGHIÊM NGẶT: mục sidebar trỏ tới đường dẫn không có route thì bấm
   * vào ra trang trắng. Không có ngoại lệ nào hợp lệ.
   */
  it('mọi mục sidebar đều có route tương ứng', () => {
    const rt = routePaths();
    const broken = sidebarItems()
      .filter((m) => m.path?.startsWith('/'))
      .filter((m) => !rt.has(m.path.slice(1)))
      .map((m) => `${m.id} -> ${m.path}`);
    expect(broken).toEqual([]);
  });

  /**
   * Chiều ngược: route sống nhưng không lên sidebar thì không ai tìm thấy
   * trang. Vài ca là cố ý (trang gốc, trang chuyển hướng) nên gác bằng ngưỡng
   * — ngưỡng CHỈ ĐƯỢC HẠ.
   */
  it('số route không lên sidebar không vượt ngưỡng', () => {
    const sidebarPaths = new Set(
      sidebarItems()
        .filter((m) => m.path?.startsWith('/'))
        .map((m) => m.path.slice(1)),
    );
    const offSidebar = [...routePaths()].filter((p) => p && p !== '**' && !sidebarPaths.has(p));
    // Đo 2026-09-18: 11. Thêm trang docs mà quên sidebar là con số này tăng.
    expect(
      offSidebar.length,
      `route không lên sidebar: ${offSidebar.join(', ')}`,
    ).toBeLessThanOrEqual(11);
  });
});
