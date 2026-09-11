import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileInputComponent } from './file-input.component';

/**
 * Spec khoá `ol-file-input`. Figma trang Forms có `ol-file-input` nhưng KHÔNG
 * có trục Size, nên `sm/md/lg` là mở rộng của code — giữ tên `md`, không đổi
 * sang `base` như nhóm component Figma có định nghĩa.
 *
 * Màu đã chuyển sang thang neutral ở vòng dọn token: nút chọn tệp dùng
 * `file:bg-neutral-tertiary`, vùng kéo thả dùng `bg-neutral-secondary-medium`.
 */
describe('FileInputComponent', () => {
  let fixture: ComponentFixture<FileInputComponent>;
  let el: HTMLElement;

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FileInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(FileInputComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('nút chọn tệp dùng token, không dùng bậc số', () => {
    const o = el.querySelector('input[type=file]') as HTMLInputElement;
    const c = [...o.classList];

    expect(c).toContain('file:bg-neutral-tertiary');
    expect(c).toContain('hover:file:bg-neutral-tertiary-medium');
  });

  it('disabled khoá được ô chọn tệp', () => {
    dat({ disabled: true });
    const o = el.querySelector('input[type=file]') as HTMLInputElement;
    expect(o.disabled).toBe(true);
  });

  it('dropzone dựng vùng kéo thả dùng token nền', () => {
    dat({ dropzone: true });
    const vung = el.querySelector('label[class*="border-dashed"], div[class*="border-dashed"]');
    expect(vung).toBeTruthy();
  });

  it('không còn tên màu thô ở mọi chế độ', () => {
    for (const dropzone of [false, true]) {
      dat({ dropzone });
      const tho = [...el.querySelectorAll('*')]
        .flatMap((n) => [...n.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus|file|disabled):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ dropzone, mauTho: [...new Set(tho)] }).toEqual({ dropzone, mauTho: [] });
    }
  });
});
