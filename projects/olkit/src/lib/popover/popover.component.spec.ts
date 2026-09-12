import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, vi } from 'vitest';
import { PopoverComponent, type PopoverTrigger } from './popover.component';

/**
 * Spec khoá `ol-popover` (Figma trang ⤷ Popovers — component này CHƯA có
 * trang docs nên spec là chốt chặn duy nhất).
 *
 * Điểm dễ sai: nút mở phải là `<button>` thật để bàn phím focus và Enter/Space
 * chạy sẵn theo ngữ nghĩa gốc; đổi sang `<div>` thì mất trợ năng mà không có
 * lỗi nào báo.
 */
describe('PopoverComponent', () => {
  let fixture: ComponentFixture<PopoverComponent>;
  let el: HTMLElement;

  const button = () => el.querySelector('button') as HTMLButtonElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PopoverComponent] }).compileComponents();
    fixture = TestBed.createComponent(PopoverComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('nút mở là <button> thật và khai đúng vai trò trợ năng', () => {
    expect(button()).toBeTruthy();
    expect(button().type).toBe('button');
    expect(button().getAttribute('aria-haspopup')).toBe('dialog');
    expect(button().getAttribute('aria-expanded')).toBe('false');
  });

  it('đóng thì không dựng bảng nổi', () => {
    expect(el.querySelectorAll('div').length).toBe(1); // chỉ có vỏ relative
  });

  it('open() dựng bảng nổi và cập nhật aria-expanded', () => {
    fixture.componentInstance.open();
    fixture.detectChanges();

    expect(fixture.componentInstance.isOpen()).toBe(true);
    expect(button().getAttribute('aria-expanded')).toBe('true');
  });

  it('toggle() lật qua lại, close() đóng hẳn', () => {
    const c = fixture.componentInstance;

    c.toggle();
    fixture.detectChanges();
    expect(c.isOpen()).toBe(true);

    c.toggle();
    fixture.detectChanges();
    expect(c.isOpen()).toBe(false);

    c.open();
    c.close();
    fixture.detectChanges();
    expect(c.isOpen()).toBe(false);
  });

  it('bấm nút mở ở chế độ click', () => {
    setInputs({ trigger: 'click' as PopoverTrigger });
    button().click();
    fixture.detectChanges();

    expect(fixture.componentInstance.isOpen()).toBe(true);
  });

  it('không còn tên màu thô ở mọi hướng đặt', () => {
    for (const placement of ['top', 'bottom', 'left', 'right']) {
      setInputs({ placement, isOpen: true });
      const rawColors = [...el.querySelectorAll('*')]
        .flatMap((n) => [...n.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ placement, mauTho: [...new Set(rawColors)] }).toEqual({ placement, mauTho: [] });
    }
  });

  /**
   * Độ trễ hover là khoảng cách duy nhất giữa `trigger="hover"` và cái mà reui
   * gọi là `hover-card`. Không có nó thì bảng nổi bật tắt khi con trỏ đi ngang
   * qua, và không kịp rê từ nút sang nội dung.
   *
   * Mặc định 0 nên nết cũ KHÔNG đổi — khoá luôn điều đó, vì đây là thay đổi
   * trên component đang có người dùng.
   */
  describe('độ trễ hover', () => {
    afterEach(() => vi.useRealTimers());

    it('mặc định 0 — mở và đóng ngay, giữ nguyên nết cũ', () => {
      setInputs({ trigger: 'hover' as PopoverTrigger });

      fixture.componentInstance.onTriggerEnter();
      expect(fixture.componentInstance.isOpen()).toBe(true);

      fixture.componentInstance.onTriggerLeave();
      expect(fixture.componentInstance.isOpen()).toBe(false);
    });

    it('openDelay giữ đóng cho tới khi hết giờ', () => {
      vi.useFakeTimers();
      setInputs({ trigger: 'hover' as PopoverTrigger, openDelay: 200 });

      fixture.componentInstance.onTriggerEnter();
      expect(fixture.componentInstance.isOpen()).toBe(false);

      vi.advanceTimersByTime(199);
      expect(fixture.componentInstance.isOpen()).toBe(false);

      vi.advanceTimersByTime(1);
      expect(fixture.componentInstance.isOpen()).toBe(true);
    });

    it('rời đi trước khi hết giờ thì KHÔNG mở nữa', () => {
      vi.useFakeTimers();
      setInputs({ trigger: 'hover' as PopoverTrigger, openDelay: 200 });

      fixture.componentInstance.onTriggerEnter();
      fixture.componentInstance.onTriggerLeave();
      vi.advanceTimersByTime(1000);

      expect(fixture.componentInstance.isOpen()).toBe(false);
    });

    it('quay lại trước khi hết closeDelay thì huỷ lệnh đóng — đây là điểm cốt lõi', () => {
      vi.useFakeTimers();
      setInputs({ trigger: 'hover' as PopoverTrigger, closeDelay: 150 });
      fixture.componentInstance.open();

      fixture.componentInstance.onTriggerLeave();
      vi.advanceTimersByTime(100);
      expect(fixture.componentInstance.isOpen()).toBe(true);

      fixture.componentInstance.onTriggerEnter();
      vi.advanceTimersByTime(1000);
      expect(fixture.componentInstance.isOpen()).toBe(true);
    });

    it('kiểu click bỏ qua hover, độ trễ không có tác dụng', () => {
      vi.useFakeTimers();
      setInputs({ trigger: 'click' as PopoverTrigger, openDelay: 10 });

      fixture.componentInstance.onTriggerEnter();
      vi.advanceTimersByTime(1000);

      expect(fixture.componentInstance.isOpen()).toBe(false);
    });
  });
});
