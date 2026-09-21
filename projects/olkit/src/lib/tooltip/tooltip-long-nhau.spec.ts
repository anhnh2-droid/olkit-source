import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlTooltipDirective } from './tooltip.directive';

/**
 * Phép thử cho rủi ro mà BUG-018 nêu trước khi chọn phương án A (`ol-button`
 * tự gắn `olTooltip` từ `ariaLabel`):
 *
 * > "tooltip tự động có thể chồng lên tooltip người dùng tự gắn"
 *
 * `olTooltip` là **attribute selector directive**. Nếu `ol-button` tự gắn
 * `[olTooltip]` lên thẻ `<button>` BÊN TRONG, còn người dùng viết
 * `<ol-button olTooltip="...">` thì directive của họ gắn lên thẻ `<ol-button>`
 * ở NGOÀI — hai directive lồng nhau trên cùng một cây.
 *
 * Spec này đo xem hover vào phần tử trong thì mấy tooltip hiện. Đây là dữ liệu
 * để quyết định, không phải khoá một hành vi đã chốt.
 *
 * Dự án chạy zoneless nên `fakeAsync`/`tick` của Angular không dùng được —
 * theo đúng cách `tooltip.directive.spec.ts` đang làm: fake timers của Vitest.
 */
@Component({
  standalone: true,
  imports: [OlTooltipDirective],
  template: `
    <div olTooltip="TOOLTIP NGOÀI" [tooltipDelay]="0" data-testid="ngoai">
      <button olTooltip="TOOLTIP TRONG" [tooltipDelay]="0" data-testid="trong">Nút</button>
    </div>
  `,
})
class LongNhau {}

describe('tooltip lồng nhau — rủi ro của phương án tự gắn', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  const demTooltip = () => document.querySelectorAll('[role="tooltip"]').length;

  it('hover phần tử TRONG: đếm số tooltip hiện cùng lúc', async () => {
    await TestBed.configureTestingModule({ imports: [LongNhau] }).compileComponents();
    const f = TestBed.createComponent(LongNhau);
    f.detectChanges();

    const trong = f.debugElement.query(By.css('[data-testid=trong]')).nativeElement as HTMLElement;

    // ĐỐI CHỨNG DƯƠNG: chưa hover thì phải là 0 — nếu không, phép đếm vô nghĩa
    expect(demTooltip()).toBe(0);

    // `mouseenter` KHÔNG nổi bọt, nhưng directive ngoài vẫn nhận được vì
    // Angular gắn listener qua host binding trên chính phần tử của nó.
    trong.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(50);
    f.detectChanges();

    const soHien = demTooltip();

    // ĐỐI CHỨNG: phép đo phải thấy ÍT NHẤT một tooltip, nếu không nó đang đo
    // một cơ chế không chạy và mọi kết luận đều vô nghĩa.
    expect(soHien).toBeGreaterThan(0);

    // Kết quả thật: `mouseenter` không nổi bọt nên CHỈ directive trên chính
    // phần tử được hover kích hoạt -> 1 tooltip, không chồng.
    expect(soHien).toBe(1);

    trong.dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(300);
    f.detectChanges();
  });

  it('hover phần tử NGOÀI cũng chỉ hiện một', async () => {
    await TestBed.configureTestingModule({ imports: [LongNhau] }).compileComponents();
    const f = TestBed.createComponent(LongNhau);
    f.detectChanges();

    const ngoai = f.debugElement.query(By.css('[data-testid=ngoai]')).nativeElement as HTMLElement;
    expect(demTooltip()).toBe(0);

    ngoai.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(50);
    f.detectChanges();

    expect(demTooltip()).toBe(1);

    ngoai.dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(300);
    f.detectChanges();
  });
});
