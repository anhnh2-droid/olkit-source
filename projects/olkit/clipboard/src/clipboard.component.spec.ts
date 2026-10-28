import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlClipboard } from './clipboard.component';

/**
 * Spec khoá hành vi sao chép của `ol-clipboard`.
 *
 * `copy()` từng có thân RỖNG nên bấm nút không sao chép gì, và nhánh
 * "Đã sao chép" trong template không bao giờ hiện vì `copied` không ai đặt.
 * Không có trang docs nào cho component này nên không đo được trên DOM thật.
 */
describe('OlClipboard — sao chép', () => {
  let fixture: ComponentFixture<OlClipboard>;
  let el: HTMLElement;
  let written: string[];

  const button = () => el.querySelector('button') as HTMLButtonElement;

  beforeEach(async () => {
    written = [];
    // navigator.clipboard vắng mặt trong môi trường test — dựng bản giả.
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (s: string) => {
          written.push(s);
          return Promise.resolve();
        },
      },
    });

    await TestBed.configureTestingModule({ imports: [OlClipboard] }).compileComponents();
    fixture = TestBed.createComponent(OlClipboard);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('chưa bấm thì chưa ở trạng thái đã chép', () => {
    expect(fixture.componentInstance.copied()).toBe(false);
    expect(button().textContent).not.toContain('Đã sao chép');
  });

  it('bấm nút ghi đúng nội dung vào clipboard', async () => {
    fixture.componentRef.setInput('targetValue', 'npm i @edmicro/olkit');
    fixture.detectChanges();

    button().click();
    await fixture.whenStable();

    expect(written).toEqual(['npm i @edmicro/olkit']);
  });

  it('sau khi chép thì hiện trạng thái đã chép', async () => {
    fixture.componentRef.setInput('targetValue', 'xin chào');
    fixture.detectChanges();

    button().click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.copied()).toBe(true);
    // BUG-013 mục 2: chuỗi hiển thị đổi từ `Copied!` sang tiếng Việt
    expect(button().textContent).toContain('Đã sao chép');
    expect(button().textContent).not.toContain('Copied');
  });

  it('targetValue rỗng thì không gọi clipboard', async () => {
    button().click();
    await fixture.whenStable();

    expect(written).toEqual([]);
    expect(fixture.componentInstance.copied()).toBe(false);
  });
});
