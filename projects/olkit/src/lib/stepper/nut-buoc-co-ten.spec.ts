import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlStepper } from './stepper.component';
import { OlStepItem } from './step-item.component';
import { OlClipboard } from '../clipboard/clipboard.component';

/**
 * Nút chỉ-icon phải có tên đọc được (BUG-013 mục 1).
 *
 * Đo `/stepper` bằng accessibility tree: **39/61 nút câm**. Nút bước chỉ chiếu
 * icon ở 3/4 nhánh (`completed` → check, `error` → info-circle, có `icon`
 * riêng → icon đó); chỉ nhánh cuối mới có số thứ tự làm chữ. `ol-icon` không
 * tự sinh tên đọc được, nên **bước càng hoàn thành thì càng mất tên** — ngược
 * hẳn mong đợi.
 *
 * `ol-clipboard` có ba lỗi trong một component: nút không tên, cả hai SVG
 * `aria-hidden` nên nhánh "chưa sao chép" không còn gì để đọc, và chuỗi
 * `Copied!` khoá cứng tiếng Anh.
 */
@Component({
  standalone: true,
  imports: [OlStepper, OlStepItem],
  template: `
    <ol-stepper [currentStep]="1">
      <ol-step-item title="Thông tin" />
      <ol-step-item title="Xác nhận" />
      <ol-step-item title="Hoàn tất" />
    </ol-stepper>
  `,
})
class HostStepper {}

describe('nút chỉ-icon có tên đọc được', () => {
  /** Tên đọc được = `aria-label`, hoặc chữ nhìn thấy/sr-only bên trong. */
  const tenDocDuoc = (b: Element): string | null => {
    const al = b.getAttribute('aria-label');
    if (al?.trim()) return al.trim();
    const t = (b.textContent || '').trim();
    return t || null;
  };

  describe('ol-stepper', () => {
    it('MỌI nút bước đều có tên', async () => {
      await TestBed.configureTestingModule({ imports: [HostStepper] }).compileComponents();
      const f = TestBed.createComponent(HostStepper);
      f.detectChanges();

      const nut = [...(f.nativeElement as HTMLElement).querySelectorAll('button')];
      // ĐỐI CHỨNG: phải có nút để đo, nếu không phép kiểm vô nghĩa
      expect(nut.length).toBeGreaterThan(0);

      const cam = nut.filter((b) => !tenDocDuoc(b));
      expect(cam.map((b) => b.innerHTML.slice(0, 40))).toEqual([]);
    });

    it('tên nói được SỐ BƯỚC và TIÊU ĐỀ', async () => {
      await TestBed.configureTestingModule({ imports: [HostStepper] }).compileComponents();
      const f = TestBed.createComponent(HostStepper);
      f.detectChanges();

      const ten = [...(f.nativeElement as HTMLElement).querySelectorAll('button')]
        .map((b) => tenDocDuoc(b))
        .filter(Boolean) as string[];

      expect(ten.some((t) => t.includes('Bước 1') && t.includes('Thông tin'))).toBe(true);
      expect(ten.some((t) => t.includes('Bước 2') && t.includes('Xác nhận'))).toBe(true);
    });

    /**
     * Icon check/lỗi MANG thông tin trạng thái — mất icon là mất nghĩa, nên
     * tên phải nói lại trạng thái đó bằng chữ.
     */
    it('tên nói được TRẠNG THÁI', async () => {
      await TestBed.configureTestingModule({ imports: [HostStepper] }).compileComponents();
      const f = TestBed.createComponent(HostStepper);
      f.detectChanges();

      const ten = [...(f.nativeElement as HTMLElement).querySelectorAll('button')]
        .map((b) => tenDocDuoc(b))
        .filter(Boolean) as string[];

      // currentStep=1 -> bước 1 đã hoàn thành, bước 2 đang thực hiện
      expect(ten.some((t) => t.includes('đã hoàn thành'))).toBe(true);
      expect(ten.some((t) => t.includes('đang thực hiện'))).toBe(true);
    });

    it('giữ nguyên aria-current cho bước đang làm', async () => {
      await TestBed.configureTestingModule({ imports: [HostStepper] }).compileComponents();
      const f = TestBed.createComponent(HostStepper);
      f.detectChanges();

      const el = f.nativeElement as HTMLElement;
      expect(el.querySelectorAll('[aria-current="step"]').length).toBeGreaterThan(0);
    });
  });

  describe('ol-clipboard', () => {
    const dung = async () => {
      await TestBed.configureTestingModule({ imports: [OlClipboard] }).compileComponents();
      const f = TestBed.createComponent(OlClipboard);
      f.detectChanges();
      return f;
    };

    it('nhánh CHƯA sao chép có tên — trạng thái thấy đầu tiên', async () => {
      const f = await dung();
      const btn = (f.nativeElement as HTMLElement).querySelector('button')!;
      expect(tenDocDuoc(btn)).toBeTruthy();
      expect(btn.getAttribute('aria-label')).toBe('Sao chép');
    });

    it('có sr-only dự phòng khi aria-label bị ghi đè', async () => {
      const f = await dung();
      const el = f.nativeElement as HTMLElement;
      expect(el.querySelector('.sr-only')?.textContent?.trim()).toBe('Sao chép');
    });

    it('chuỗi báo đã sao chép là TIẾNG VIỆT, đổi được', async () => {
      const f = await dung();
      expect(f.componentInstance.copiedText()).toBe('Đã sao chép');

      f.componentRef.setInput('copiedText', 'Xong rồi');
      f.componentInstance.copied.set(true);
      f.detectChanges();

      const el = f.nativeElement as HTMLElement;
      expect(el.textContent).toContain('Xong rồi');
      // ĐỐI CHỨNG: chuỗi tiếng Anh cũ phải biến mất
      expect(el.textContent).not.toContain('Copied!');
    });

    it('đổi ariaLabel thì tên đổi theo', async () => {
      const f = await dung();
      f.componentRef.setInput('ariaLabel', 'Chép mã');
      f.detectChanges();

      const btn = (f.nativeElement as HTMLElement).querySelector('button')!;
      expect(btn.getAttribute('aria-label')).toBe('Chép mã');
    });
  });
});
