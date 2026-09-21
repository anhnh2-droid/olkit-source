import { TestBed } from '@angular/core/testing';
import { OlToastContainer } from './toast-container.component';
import { OlToastService } from './toast.service';

/**
 * `ol-toast-container` chạy đúng dưới `OnPush`.
 *
 * Component này là cái **cuối cùng** trong lib nhận `OnPush` (107/108 đã có).
 * Nó an toàn vì template gọi `toastService.toasts$()` TRỰC TIẾP qua
 * `getToastsByPosition`, tức signal được đọc trong ngữ cảnh phản ứng.
 *
 * Spec này khoá HÀNH VI chứ không khoá chuỗi `changeDetection`: nếu ai đổi
 * sang lưu kết quả vào biến thường rồi đọc biến đó, `OnPush` sẽ làm toast
 * KHÔNG HIỆN mà không có lỗi nào — kiểm sự tồn tại của `OnPush` sẽ vẫn xanh.
 */
describe('ol-toast-container — OnPush', () => {
  let service: OlToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlToastContainer],
      providers: [OlToastService],
    }).compileComponents();
    service = TestBed.inject(OlToastService);
  });

  it('chưa có toast nào thì không vẽ ol-toast', () => {
    const f = TestBed.createComponent(OlToastContainer);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelectorAll('ol-toast').length).toBe(0);
  });

  /**
   * Ca chính: thêm toast SAU khi component đã dựng. Đây đúng là chỗ `OnPush`
   * làm hỏng nếu signal không đọc trong ngữ cảnh phản ứng.
   */
  it('thêm toast sau khi dựng thì VẪN hiện', () => {
    const f = TestBed.createComponent(OlToastContainer);
    f.detectChanges();

    service.show({ message: 'Đã lưu bài làm' });
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    expect(el.querySelectorAll('ol-toast').length).toBe(1);
  });

  it('thêm nhiều toast thì hiện đủ', () => {
    const f = TestBed.createComponent(OlToastContainer);
    f.detectChanges();

    service.show({ message: 'Một' });
    service.show({ message: 'Hai' });
    service.show({ message: 'Ba' });
    f.detectChanges();

    expect((f.nativeElement as HTMLElement).querySelectorAll('ol-toast').length).toBe(3);
  });

  it('đóng toast thì nó biến mất', () => {
    const f = TestBed.createComponent(OlToastContainer);
    f.detectChanges();

    const id = service.show({ message: 'Sẽ đóng' });
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelectorAll('ol-toast').length).toBe(1);

    service.dismiss(id);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelectorAll('ol-toast').length).toBe(0);
  });

  /**
   * Toast ở các vị trí khác nhau phải vào đúng khung của vị trí đó — nếu
   * `getToastsByPosition` bị hỏng thì tất cả dồn về một chỗ hoặc mất.
   */
  it('toast vào đúng khung theo position', () => {
    const f = TestBed.createComponent(OlToastContainer);
    f.detectChanges();

    service.show({ message: 'Trên phải', position: 'top-right' });
    service.show({ message: 'Dưới trái', position: 'bottom-left' });
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    expect(el.querySelectorAll('ol-toast').length).toBe(2);
    // hai toast nằm trong HAI khung khác nhau
    const wrappers = [...el.querySelectorAll('div')].filter((d) => d.querySelector('ol-toast'));
    expect(wrappers.length).toBe(2);
  });
});
