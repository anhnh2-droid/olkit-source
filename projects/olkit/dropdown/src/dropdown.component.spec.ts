import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlDropdown } from './dropdown.component';

/**
 * Spec cho `ol-dropdown` — trước đây component này KHÔNG có spec nào, chỉ
 * `ol-dropdown-item` mới có.
 *
 * Trọng tâm là kiểu `context` (menu chuột phải) vừa thêm. Nó khác hai kiểu kia
 * ở chỗ neo: không neo vào nút trigger mà neo vào con trỏ, qua một mốc ẩn 0×0.
 * `OlPositioningService.computeAndApply` nhận HTMLElement chứ không nhận toạ độ,
 * nên phải có mốc thật; dựng ở đây thay vì sửa service mà năm component khác
 * đang dùng chung.
 */
describe('OlDropdown — kiểu context', () => {
  let fixture: ComponentFixture<OlDropdown>;
  let el: HTMLElement;

  const cursorAnchor = () => el.querySelector('[aria-hidden=true]') as HTMLElement | null;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };
  const rightClickAt = (x: number, y: number) => {
    const ev = new MouseEvent('contextmenu', { clientX: x, clientY: y, cancelable: true });
    fixture.componentInstance.onContextMenu(ev);
    fixture.detectChanges();
    return ev;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlDropdown] }).compileComponents();
    fixture = TestBed.createComponent(OlDropdown);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('kiểu mặc định vẫn là click, KHÔNG dựng mốc con trỏ', () => {
    expect(fixture.componentInstance.trigger()).toBe('click');
    expect(cursorAnchor()).toBeNull();
  });

  it('kiểu context dựng mốc ẩn 0×0, không ăn chuột', () => {
    setInputs({ trigger: 'context' });

    const m = cursorAnchor();
    expect(m).not.toBeNull();
    expect([...m!.classList]).toEqual(
      expect.arrayContaining(['fixed', 'h-0', 'w-0', 'pointer-events-none']),
    );
  });

  it('chuột phải mở menu và dời mốc tới đúng toạ độ', () => {
    setInputs({ trigger: 'context' });

    rightClickAt(120, 340);

    expect(fixture.componentInstance.isOpen()).toBe(true);
    expect(fixture.componentInstance.cursorX()).toBe(120);
    expect(fixture.componentInstance.cursorY()).toBe(340);
    expect(cursorAnchor()!.style.left).toBe('120px');
    expect(cursorAnchor()!.style.top).toBe('340px');
  });

  it('chặn menu mặc định của trình duyệt, nếu không hai menu chồng nhau', () => {
    setInputs({ trigger: 'context' });
    const ev = rightClickAt(10, 10);
    expect(ev.defaultPrevented).toBe(true);
  });

  /** Đang mở mà bấm chỗ khác thì phải NHẢY sang chỗ mới, không phải đóng. */
  it('bấm chuột phải chỗ khác khi đang mở thì menu dời theo, vẫn mở', () => {
    setInputs({ trigger: 'context' });

    rightClickAt(50, 50);
    expect(fixture.componentInstance.isOpen()).toBe(true);

    rightClickAt(300, 200);
    expect(fixture.componentInstance.isOpen()).toBe(true);
    expect(fixture.componentInstance.cursorX()).toBe(300);
    expect(fixture.componentInstance.cursorY()).toBe(200);
  });

  it('chuột trái KHÔNG mở menu chuột phải', () => {
    setInputs({ trigger: 'context' });

    fixture.componentInstance.onTriggerClick();
    fixture.detectChanges();

    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('kiểu click thì chuột trái vẫn mở như cũ', () => {
    fixture.componentInstance.onTriggerClick();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(true);
  });

  it('disabled thì chuột phải không mở', () => {
    setInputs({ trigger: 'context', disabled: true });
    rightClickAt(10, 10);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('kiểu click bỏ qua chuột phải hoàn toàn', () => {
    const ev = rightClickAt(10, 10);
    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(ev.defaultPrevented).toBe(false);
  });
});
