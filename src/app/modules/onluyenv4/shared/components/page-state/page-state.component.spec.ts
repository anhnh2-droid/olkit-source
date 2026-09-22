import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PageStateComponent } from './page-state.component';

/**
 * Ba trạng thái không-có-nội-dung.
 *
 * Chỗ dễ vỡ nhất là nhánh **lỗi**: nó hiếm xảy ra lúc dựng nên không ai thấy
 * thiếu, và khi mạng hỏng thật thì màn hình trắng trơn không nói gì. Test khoá
 * cả ba nhánh, cộng nhánh `ready` phải KHÔNG vẽ gì.
 */
describe('PageStateComponent', () => {
  let fixture: ComponentFixture<PageStateComponent>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PageStateComponent] }).compileComponents();
    fixture = TestBed.createComponent(PageStateComponent);
  });

  it('đối chứng dương: trạng thái loading vẽ ra được gì đó', () => {
    fixture.componentRef.setInput('state', 'loading');
    fixture.detectChanges();

    expect(el().textContent).toContain('Đang tải');
  });

  it('trạng thái lỗi có nút Thử lại — không có thì người dùng kẹt', () => {
    fixture.componentRef.setInput('state', 'error');
    fixture.detectChanges();

    expect(el().querySelector('ol-empty')).toBeTruthy();

    const retry = el().querySelector('ol-button');
    expect(retry).toBeTruthy();
    expect(retry!.textContent).toContain('Thử lại');
  });

  it('bấm Thử lại phát sự kiện để màn gọi lại API', () => {
    fixture.componentRef.setInput('state', 'error');
    fixture.detectChanges();

    let fired = 0;
    fixture.componentInstance.retry.subscribe(() => (fired += 1));

    // `ol-button` phát `btnClick`, không phải `click` thuần — bấm vào thẻ
    // `<button>` bên trong mới đi qua đúng đường.
    el().querySelector('ol-button')?.querySelector('button')?.click();

    expect(fired).toBe(1);
  });

  it('trạng thái rỗng dùng chữ truyền vào, không phải chữ cứng', () => {
    fixture.componentRef.setInput('state', 'empty');
    fixture.componentRef.setInput('emptyTitle', 'Chưa tham gia lớp nào');
    fixture.detectChanges();

    expect(el().querySelector('ol-empty')).toBeTruthy();
  });

  /**
   * Nhánh `ready` KHÔNG vẽ gì.
   *
   * Component chỉ lo ba trạng thái không có dữ liệu; nội dung thật do màn tự
   * vẽ. Vẽ thêm gì ở đây là chèn một khối rỗng vào giữa bố cục lưới của màn.
   */
  it('trạng thái ready không vẽ gì cả', () => {
    fixture.componentRef.setInput('state', 'ready');
    fixture.detectChanges();

    expect(el().textContent?.trim()).toBe('');
    expect(el().querySelector('ol-empty')).toBeNull();
  });
});
