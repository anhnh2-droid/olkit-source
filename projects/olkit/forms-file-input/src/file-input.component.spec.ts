import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlFileInput } from './file-input.component';

/**
 * Spec khoá `ol-file-input`. Figma trang Forms có `ol-file-input` nhưng KHÔNG
 * có trục Size, nên `sm/md/lg` là mở rộng của code — giữ tên `md`, không đổi
 * sang `base` như nhóm component Figma có định nghĩa.
 *
 * Màu đã chuyển sang thang neutral ở vòng dọn token: nút chọn tệp dùng
 * `file:bg-neutral-tertiary`, vùng kéo thả dùng `bg-neutral-secondary-medium`.
 */
describe('OlFileInput', () => {
  let fixture: ComponentFixture<OlFileInput>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlFileInput] }).compileComponents();
    fixture = TestBed.createComponent(OlFileInput);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('nút chọn tệp dùng token, không dùng bậc số', () => {
    const control = el.querySelector('input[type=file]') as HTMLInputElement;
    const c = [...control.classList];

    expect(c).toContain('file:bg-neutral-tertiary');
    expect(c).toContain('hover:file:bg-neutral-tertiary-medium');
  });

  it('disabled khoá được ô chọn tệp', () => {
    setInputs({ disabled: true });
    const control = el.querySelector('input[type=file]') as HTMLInputElement;
    expect(control.disabled).toBe(true);
  });

  it('dropzone dựng vùng kéo thả dùng token nền', () => {
    setInputs({ dropzone: true });
    const dropZone = el.querySelector('button[class*="border-dashed"]');
    expect(dropZone).toBeTruthy();
  });

  /** Bản cũ: `<input class="hidden">` — bàn phím không mở được hộp chọn tệp. */
  it('dropzone: vùng là <button>, ô tệp sr-only chứ không hidden', () => {
    setInputs({ dropzone: true });
    expect(el.querySelector('ol-file-dropzone button')).toBeTruthy();
    const input = el.querySelector('input[type=file]')!;
    expect(input.classList).toContain('sr-only');
    expect(input.classList).not.toContain('hidden');
  });

  it('gợi ý có id khớp aria-describedby ở cả hai chế độ', () => {
    for (const dropzone of [false, true]) {
      setInputs({ dropzone, helperText: 'PDF tối đa 5 MB' });
      const help = el.querySelector('p.text-xs.text-body')!;
      expect(help.id, `dropzone=${dropzone}`).toBeTruthy();
    }
    setInputs({ dropzone: false, helperText: 'PDF tối đa 5 MB' });
    const input = el.querySelector('input[type=file]')!;
    expect(input.getAttribute('aria-describedby')).toBe(
      el.querySelector('p.text-xs.text-body')!.id,
    );
  });

  it('maxSize: vùng ghi "Dung lượng tối đa", tệp quá cỡ bị loại và báo lỗi', () => {
    setInputs({ dropzone: true, maxSize: 1024 });
    expect(el.textContent).toContain('Dung lượng tối đa: 1 KB');
    const ev = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(ev, 'dataTransfer', {
      value: { files: [new File([new Uint8Array(5000)], 'to.pdf')] },
    });
    el.querySelector('ol-file-dropzone button')!.dispatchEvent(ev);
    fixture.detectChanges();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('vượt quá 1 KB');
    expect(el.querySelectorAll('ol-file-item')).toHaveLength(0);
  });

  it('thả tệp hợp lệ: hiện dòng tệp, bấm xoá thì mất', () => {
    setInputs({ dropzone: true, multiple: true });
    const ev = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(ev, 'dataTransfer', { value: { files: [new File(['x'], 'bai.docx')] } });
    el.querySelector('ol-file-dropzone button')!.dispatchEvent(ev);
    fixture.detectChanges();
    expect(el.querySelectorAll('ol-file-item')).toHaveLength(1);
    (el.querySelector('button[aria-label="Xoá bai.docx"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('ol-file-item')).toHaveLength(0);
  });

  it('không còn tên màu thô ở mọi chế độ', () => {
    for (const dropzone of [false, true]) {
      setInputs({ dropzone });
      const rawColors = [...el.querySelectorAll('*')]
        .flatMap((n) => [...n.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus|file|disabled):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ dropzone, mauTho: [...new Set(rawColors)] }).toEqual({ dropzone, mauTho: [] });
    }
  });
});
