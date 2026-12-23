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
    expect(el.querySelector('[role=status]')!.textContent).toContain('Đã sao chép');
    expect(el.textContent).not.toContain('Copied');
  });

  it('nút vuông, rê vào có nền, và không đổi bề rộng khi báo đã chép', async () => {
    fixture.componentRef.setInput('targetValue', 'xin chào');
    fixture.detectChanges();
    expect(button().className).toContain('size-7');
    expect(button().className).toContain('hover:bg-');

    button().click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(button().className).toContain('size-7');
    expect(button().className).toContain('bg-success-soft');
    // Không chèn chữ báo vào nút: chữ hiện ra thì đẩy lệch nội dung bên cạnh.
    expect(button().textContent).not.toContain('Đã sao chép');
  });

  it('có `text`: chữ nằm TRONG nút, bấm vào chữ cũng chép', async () => {
    fixture.componentRef.setInput('targetValue', 'truong.edu.vn');
    fixture.componentRef.setInput('text', 'truong.edu.vn');
    fixture.detectChanges();
    const text = button().querySelector('[data-ol-clipboard-text]') as HTMLElement;
    expect(text.textContent).toBe('truong.edu.vn');
    expect(button().getAttribute('aria-label')).toBe('truong.edu.vn – Sao chép');

    text.click();
    await fixture.whenStable();
    expect(written).toEqual(['truong.edu.vn']);
  });

  it('trình duyệt từ chối: báo hỏng, không báo đã chép', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
    fixture.componentRef.setInput('targetValue', 'xin chào');
    fixture.detectChanges();
    button().click();
    await new Promise((r) => setTimeout(r));
    fixture.detectChanges();

    expect(fixture.componentInstance.copied()).toBe(false);
    expect(button().getAttribute('data-state')).toBe('failed');
    expect(el.querySelector('[role=status]')!.textContent).toBe('Không sao chép được');
  });

  it('hết `resetAfter` thì về ban đầu; bấm lại thì đếm lại từ đầu', async () => {
    fixture.componentRef.setInput('targetValue', 'xin chào');
    fixture.componentRef.setInput('resetAfter', 60);
    fixture.detectChanges();
    button().click();
    await new Promise((r) => setTimeout(r, 40));
    button().click();
    await new Promise((r) => setTimeout(r, 40));
    expect(fixture.componentInstance.copied()).toBe(true);
    await new Promise((r) => setTimeout(r, 60));
    expect(fixture.componentInstance.copied()).toBe(false);
  });

  it('targetValue rỗng thì không gọi clipboard', async () => {
    button().click();
    await fixture.whenStable();

    expect(written).toEqual([]);
    expect(fixture.componentInstance.copied()).toBe(false);
  });
});
