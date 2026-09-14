import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar.component';

/**
 * Spec khoá `ol-navbar`. Component này trước đó KHÔNG có spec nào — chỉ
 * `ol-navbar-item` có — nên lỗi nuốt tên thương hiệu nằm im cho tới khi dựng
 * block mới phát hiện.
 */
describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [NavbarComponent] }).compileComponents();
    fixture = TestBed.createComponent(NavbarComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /**
   * `brandName` từng nằm TRONG nhánh `@if (brandLogo())`, nên truyền tên mà
   * không truyền logo thì tên biến mất im lặng — build xanh, không cảnh báo.
   * Hai thứ này độc lập nhau: có thể chỉ có tên, chỉ có logo, hoặc cả hai.
   */
  it('hiện tên thương hiệu kể cả khi không có logo', () => {
    setInputs({ brandName: 'Ôn Luyện' });
    expect(el.textContent).toContain('Ôn Luyện');
  });

  it('hiện logo kể cả khi không có tên', () => {
    setInputs({ brandName: '', brandLogo: '/logo.svg' });
    const img = el.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/logo.svg');
  });

  it('có cả hai thì hiện cả hai', () => {
    setInputs({ brandName: 'Ôn Luyện', brandLogo: '/logo.svg' });
    expect(el.querySelector('img')).not.toBeNull();
    expect(el.textContent).toContain('Ôn Luyện');
  });

  it('không có gì thì không dựng khối thương hiệu rỗng', () => {
    setInputs({ brandName: '' });
    expect(el.querySelector('img')).toBeNull();
  });

  it('showSearch bật mới dựng ô tìm kiếm', () => {
    expect(el.querySelector('input')).toBeNull();
    setInputs({ showSearch: true });
    expect(el.querySelector('input')).not.toBeNull();
  });

  it('mang vai trò điều hướng cho bộ đọc màn hình', () => {
    const nav = el.querySelector('nav');
    expect(nav?.getAttribute('role')).toBe('navigation');
    expect(nav?.getAttribute('aria-label')).toBeTruthy();
  });
});
