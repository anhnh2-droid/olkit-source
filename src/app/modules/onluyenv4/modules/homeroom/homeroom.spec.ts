import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, type Route, type Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeroomComponent } from './homeroom';
import { HOMEROOM_ROUTES } from './homeroom.routes';

/** Ruột giả cho mỗi tab — màn cha chỉ cần một chỗ để `<router-outlet>` cắm. */
@Component({ standalone: true, template: `<p data-testid="tab-body">ruột tab</p>` })
class TabBodyStub {}

/**
 * Route thử dựng TỪ `HOMEROOM_ROUTES` thật: giữ đường dẫn con và redirect,
 * chỉ thay ruột tab bằng `TabBodyStub` (khỏi nạp bảng thật). Gắn dưới
 * `homeroom` vì màn cha đọc tab từ đoạn URL ngay sau `/homeroom/`.
 */
function homeroomTestRoutes(): Routes {
  // Route bọc ngoài (đăng ký icon) → con có `path: ''` là màn cha có tab.
  const wrapper = HOMEROOM_ROUTES.find((r) => r.path === '')!;
  const shell = (wrapper.children ?? []).find((r) => r.path === '' && r.component)!;
  const children = (shell.children ?? []).map((child: Route) =>
    child.redirectTo ? child : { path: child.path, component: TabBodyStub },
  );
  return [{ path: 'homeroom', component: shell.component, children }];
}

/**
 * Màn cha Lớp chủ nhiệm — ô chọn lớp, hàng tab theo URL (không có đường dẫn).
 *
 * Khoá bốn điều:
 *
 * - tab sáng và mục cuối của đường dẫn suy từ URL, vào thẳng tab nào sáng tab đó
 * - ô "Chọn lớp chủ nhiệm" chỉ có ở tab Danh sách học sinh
 * - bấm tab là điều hướng và GIỮ query (`class`, `from`, `to`)
 * - chọn lớp ghi `?class=` lên URL, giữ nguyên tab
 */
describe('HomeroomComponent', () => {
  let router: Router;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(homeroomTestRoutes())],
    });
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  const host = () => harness.fixture.nativeElement as HTMLElement;
  const tabs = () => [...host().querySelectorAll<HTMLButtonElement>('button[role="tab"]')];
  const tab = (label: string) => tabs().find((b) => b.textContent?.includes(label))!;
  const selectedTab = () =>
    tabs().find((b) => b.getAttribute('aria-selected') === 'true')?.textContent ?? '';

  /** Bấm rồi chờ đúng lần `router.navigate` mà cú bấm gây ra. */
  async function clickAndSettle(button: HTMLElement) {
    const navigate = vi.spyOn(router, 'navigate');
    button.click();
    await navigate.mock.results[0]?.value;
    navigate.mockRestore();
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  it('đối chứng dương: vào /homeroom thì sang tab Danh sách học sinh, không đường dẫn, đủ 3 tab', async () => {
    await harness.navigateByUrl('/homeroom');

    expect(router.url).toBe('/homeroom/students');
    // Không có đường dẫn (breadcrumb) — người dùng bỏ 2026-10-02
    expect(host().querySelector('ol-breadcrumb')).toBeNull();
    expect(selectedTab()).toContain('Danh sách học sinh');
    const labels = ['Danh sách học sinh', 'Báo cáo bài tập', 'Báo cáo tự học'];
    expect(tabs()).toHaveLength(3);
    tabs().forEach((b, i) => expect(b.textContent).toContain(labels[i]));
    expect(tab('Danh sách học sinh').getAttribute('aria-selected')).toBe('true');
    expect(host().querySelector('[data-testid="tab-body"]')).toBeTruthy();
  });

  it('vào thẳng /homeroom/assignments?class=12-CP thì tab Báo cáo bài tập sáng, đường dẫn đổi theo', async () => {
    await harness.navigateByUrl('/homeroom/assignments?class=12-CP');

    expect(tabs().map((b) => b.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
    expect(selectedTab()).toContain('Báo cáo bài tập');
  });

  it('ô "Chọn lớp chủ nhiệm" chỉ có ở tab Danh sách học sinh', async () => {
    await harness.navigateByUrl('/homeroom/students');
    expect(host().querySelector('ol-select')).toBeTruthy();
    expect(host().textContent).toContain('Chọn lớp chủ nhiệm');

    await harness.navigateByUrl('/homeroom/assignments');
    expect(host().querySelector('ol-select')).toBeNull();
    expect(host().textContent).not.toContain('Chọn lớp chủ nhiệm');

    await harness.navigateByUrl('/homeroom/self-study');
    expect(host().querySelector('ol-select')).toBeNull();
  });

  it('bấm tab Báo cáo bài tập thì đổi URL và GIỮ nguyên lớp + khoảng ngày', async () => {
    await harness.navigateByUrl('/homeroom/students?class=12-CP&from=2026-09-01&to=2026-09-30');

    await clickAndSettle(tab('Báo cáo bài tập'));

    expect(router.url).toBe('/homeroom/assignments?class=12-CP&from=2026-09-01&to=2026-09-30');
    expect(tab('Báo cáo bài tập').getAttribute('aria-selected')).toBe('true');
    expect(selectedTab()).toContain('Báo cáo bài tập');
    expect(host().querySelector('ol-select')).toBeNull();
  });

  it('bấm lại tab đang mở thì không điều hướng', async () => {
    await harness.navigateByUrl('/homeroom/students?class=6A1');
    const navigate = vi.spyOn(router, 'navigate');

    tab('Danh sách học sinh').click();

    expect(navigate).not.toHaveBeenCalled();
    expect(router.url).toBe('/homeroom/students?class=6A1');
  });

  it('chọn lớp khác thì ghi ?class= lên URL, giữ tab và query khác; chọn lại lớp cũ thì thôi', async () => {
    const component = await harness.navigateByUrl(
      '/homeroom/students?from=2026-09-01&to=2026-09-30',
      HomeroomComponent,
    );
    expect(component.classId()).toBe('6A1');

    const navigate = vi.spyOn(router, 'navigate');
    component.selectClass('6A1');
    expect(navigate).not.toHaveBeenCalled();

    component.selectClass('12-CP');
    await navigate.mock.results[0].value;
    harness.detectChanges();

    expect(router.url).toBe('/homeroom/students?from=2026-09-01&to=2026-09-30&class=12-CP');
    expect(component.classId()).toBe('12-CP');
    expect(component.activeTab()).toBe('students');
  });
});
