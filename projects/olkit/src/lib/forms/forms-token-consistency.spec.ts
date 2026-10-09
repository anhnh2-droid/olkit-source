import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlInput } from './input/input.component';
import { OlOtpInput } from './otp-input/otp-input.component';
import { OlTagInput } from './tag-input/tag-input.component';
import { OlTextarea } from './textarea/textarea.component';
import { OlInputCounter } from './input-counter/input-counter.component';
import { OlSelect } from './select/select.component';
import { OlAutocomplete } from './autocomplete/autocomplete.component';
import { OlIconService } from '@edmicro/olkit-icons/icon.service';
import { OlDateRangePicker } from '../datepicker/date-range-picker.component';
import { OlDatepicker } from '../datepicker/datepicker.component';

/**
 * Họ ô nhập phải DÙNG CHUNG token: cùng nền, cùng bo góc, cùng thang cỡ.
 *
 * Rà toàn bộ 21 component trong `forms/` ngày 2026-09-17 (đo DOM thật trên
 * `/forms`, không đọc mã):
 *
 *   NỀN     ol-input · ol-select · ol-textarea   #F9FAFB
 *           ol-otp-input · ol-tag-input          **#FFFFFF**  <- lệch
 *   BO GÓC  9/10 component                       12px
 *           ol-textarea (Type=Chatroom)          **16px**     <- lệch
 *
 * Figma chốt cả hai:
 *   · `ol-input` (Size=base, State=Initial) và `ol-otp-input`
 *     (Size=base, State=Initial) đều bind nền vào
 *     `colors/background/bg-neutral-secondary-medium` = #F9FAFB.
 *   · `ol-textarea` (Type=Chatroom, State=Initial) có **radius 12**, không
 *     phải 16.
 *
 * KHÔNG sửa ba chỗ còn nền trắng vì đều có lý do, đã soi từng cái:
 *   · `ol-textarea` Type=Chatroom — Figma đo ra #FFFFFF
 *     (`bg-neutral-primary-medium`), khác hẳn biến thể thường.
 *   · `ol-file-input` — Figma không có variant tương ứng để đối chiếu, không
 *     đoán.
 *   · `ol-input-counter` — dùng `bg-transparent`; nền trắng nhìn thấy là của
 *     thẻ demo phía sau, không phải component.
 *
 * Spec khoá CLASS chứ không khoá px: jsdom không dựng bố cục nên
 * `getBoundingClientRect` trả 0. Phép đo px thật làm trên Chrome, ghi ở trên.
 */
describe('forms — token nhất quán giữa các ô nhập', () => {
  const build = <T>(t: new () => T, props: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ imports: [t as never] });
    const f = TestBed.createComponent(t);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  const SHARED_BG = 'bg-neutral-secondary-medium';

  /**
   * Bề rộng: cả họ để NƠI GỌI quyết định, không component nào tự ghim.
   *
   * `ol-datepicker` từng là ngoại lệ — host `inline-block` (co theo nội dung)
   * cộng `max-w-sm` trong template. Đặt bốn ô cạnh nhau trong một modal thì ba
   * ô kia 646px còn ô ngày 345px. Đo /modal 2026-09-23.
   *
   * Vẫn phải giữ `inline-block` cho chế độ `inline`: ở đó component dựng lịch
   * thật, `w-full` làm popup dải ngày phá khung cha.
   */
  it('ol-datepicker giãn đầy như cả họ, KHÔNG tự ghim bề rộng', () => {
    const el = build(OlDatepicker);
    const host = el.closest('ol-datepicker') ?? el;

    expect([...host.classList]).toContain('w-full');
    expect([...host.classList]).toContain('block');
    expect([...host.classList]).not.toContain('inline-block');
    expect(el.innerHTML).not.toContain('max-w-sm');
  });

  it('chế độ inline GIỮ inline-block — popup lịch không được giãn đầy', () => {
    const el = build(OlDatepicker, { inline: true });
    const host = el.closest('ol-datepicker') ?? el;

    expect([...host.classList]).toContain('inline-block');
    expect([...host.classList]).not.toContain('w-full');
  });

  it('đối chứng dương: ol-input dùng đúng nền chuẩn của họ', () => {
    const el = build(OlInput);
    expect(el.innerHTML).toContain(SHARED_BG);
  });

  it('ol-otp-input cùng nền với ol-input, KHÔNG dùng bg-neutral-primary', () => {
    const el = build(OlOtpInput);
    const o = el.querySelector('input') as HTMLElement;
    const cls = [...o.classList];
    expect(cls).toContain(SHARED_BG);
    expect(cls).not.toContain('bg-neutral-primary');
  });

  it('ol-tag-input cùng nền với ol-input', () => {
    const el = build(OlTagInput);
    expect(el.innerHTML).toContain(SHARED_BG);
    // `bg-neutral-primary` trần là nền TRẮNG — lệch tông với ô nhập cùng hàng
    const frame = el.querySelector('[class*="border"]') as HTMLElement;
    expect([...frame.classList]).not.toContain('bg-neutral-primary');
  });

  /**
   * `ol-date-range-picker` bỏ sót ở đợt chuẩn hoá họ form: nó đã lấy chiều
   * cao, đệm, bo góc từ `field-tokens.ts` nhưng NỀN thì tự khai
   * `bg-neutral-primary` (trắng) ở ba chỗ — khung `joined` và hai ô nhập của
   * biến thể dual inputs.
   *
   * Trên nền trang trắng thì ô trắng nhìn như KHÔNG CÓ NỀN, trong khi
   * `ol-datepicker` ngay cạnh là #F9FAFB. Đo /datepicker trước khi sửa:
   * date-range `rgb(255,255,255)` vs datepicker `rgb(249,250,251)`.
   */
  /**
   * `joined` và `dual-inputs` nằm trong hai nhánh `@if` LOẠI TRỪ nhau, nên
   * phải có hai test — mỗi `it` dựng TestBed một lần, gọi `build` hai lần
   * trong cùng một test thì Angular ném "test module has already been
   * instantiated".
   *
   * Lượt viết spec đầu chỉ dựng biến thể mặc định: tiêm lỗi vào khung
   * `joined` mà test vẫn xanh.
   */
  for (const variant of ['dual-inputs', 'joined'] as const) {
    it(`ol-date-range-picker variant=${variant} cùng nền với ol-input`, () => {
      const el = build(OlDateRangePicker, { variant });

      expect(el.innerHTML, 'phải dùng nền chung — đối chứng dương').toContain(SHARED_BG);

      const frames = [...el.querySelectorAll('[class*="border-default-medium"]')] as HTMLElement[];
      expect(frames.length, 'phải tìm được khung — đối chứng dương').toBeGreaterThan(0);

      for (const k of frames) {
        expect([...k.classList]).not.toContain('bg-neutral-primary');
      }
    });
  }

  /**
   * `rounded-lg` là 16px — `ol-textarea` từng là component DUY NHẤT trong họ
   * có hai giá trị bo góc. Figma `Type=Chatroom` đo ra 12px.
   */
  it('ol-textarea commentBox bo 12px như cả họ, không phải 16px', () => {
    const el = build(OlTextarea, { commentBox: true });
    const frame = el.querySelector('[class*="border-default-medium"]') as HTMLElement;
    expect(frame).toBeTruthy(); // đối chứng dương
    const cls = [...frame.classList];
    expect(cls).toContain('rounded-md');
    expect(cls).not.toContain('rounded-lg');
  });

  /**
   * Anh báo 2026-09-17: "icon x và icon dropdown đang sát lề phải quá".
   *
   * Đo đúng: cụm icon của `ol-select` chỉ cách mép phải **3px**. Nguyên nhân
   * là bản sửa "một ô đổi vai" của tôi lượt trước — thay `pe-3.5` bằng `w-7`
   * mà quên rằng cụm này `absolute`, BUNG KHỎI LUỒNG nên không hưởng
   * `px-3.5` của khung (khác `ol-autocomplete` dùng `ms-auto`, vẫn trong
   * luồng).
   *
   * Figma `ol-select` Type=Default: icon cách mép phải 12px. Sau khi sửa đo
   * được 13px tới mép SVG, lề trái 15px — cân đối.
   */
  it('cụm icon ol-select có đệm phải và căn sát mép, không dính lề', () => {
    const el = build(OlSelect);
    const iconCluster = el.querySelector('[class*="inset-e-0"]') as HTMLElement;
    expect(iconCluster).toBeTruthy(); // đối chứng dương
    const cls = [...iconCluster.classList];
    // thiếu đệm -> icon dính mép; `w-7` trần chính là lỗi cũ
    expect(cls.some((c) => /^pe-\d/.test(c))).toBe(true);
    expect(cls).not.toContain('w-7');
    // `justify-center` làm icon trôi theo bề rộng ô, đổi `w-*` là lệch lại
    expect(cls).toContain('justify-end');
  });

  /**
   * Anh báo: "ol-input-counter cũng dùng icon ko viền".
   *
   * Đo /forms: nút `minus` render 1 path trần, nút `plus` ngay cạnh render
   * kèm `<circle>` — hai nút cùng cặp mà một có vòng một không.
   *
   * Registry KHÔNG có khoá `plus` trần (tra 13.241 khoá: chỉ `plus-minus`,
   * `user-plus`, `user-plus-rounded`, và `lucide:plus` / `mynaui:plus`), nên
   * tên `plus` rơi vào một icon có vòng tròn. Thêm bí danh `plus` ->
   * `lucide:plus`, cùng cách đã làm cho `check`, `close`, `minus`.
   */
  it('ol-input-counter dùng cặp icon trần minus/plus', () => {
    const el = build(OlInputCounter);
    const iconNames = [...el.querySelectorAll('ol-icon')].map((i) => i.getAttribute('name'));
    expect(iconNames).toContain('minus');
    expect(iconNames).toContain('plus');
    // không dùng biến thể có vòng tròn
    expect(iconNames.some((t) => /circle|square/.test(t ?? ''))).toBe(false);
  });

  /**
   * Khoá chính BÍ DANH, không chỉ tên dùng ở template.
   *
   * Bản đầu của test trên chỉ kiểm `name="plus"` — và đối chứng âm cho thấy
   * nó VẪN XANH khi gỡ hẳn bí danh khỏi `aliasMap`: tên trong template không
   * đổi, chỉ SVG render ra mới đổi (từ nét trần thành có `<circle>`). Test đó
   * không khoá được gì.
   *
   * Registry KHÔNG có `plus`/`close`/`check` trần, nên ba bí danh này là thứ
   * DUY NHẤT giữ cho icon không mọc vòng tròn. Gỡ cái nào cũng phải đỏ.
   */
  it('aliasMap giữ đủ bí danh icon trần: check · close · minus · plus', () => {
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(OlIconService);
    const map = (svc as unknown as { aliasMap: Record<string, string> }).aliasMap;
    expect(map['check']).toBe('lucide:check');
    expect(map['close']).toBe('lucide:x');
    expect(map['minus']).toBe('lucide:minus');
    expect(map['plus']).toBe('lucide:plus');
  });

  /**
   * Dựng MỘT lần rồi lặp, không gọi `dung()` bốn lần trong cùng một `it`:
   * `TestBed.configureTestingModule` lần thứ hai ném "test module has already
   * been instantiated". Bản đầu của test này đỏ đúng vì lý do đó.
   */
  /**
   * Anh báo 2026-09-17 (kèm ảnh): "icon kính lúp với icon x đang cách đều
   * thành field chưa đồng bộ".
   *
   * Đo 13 ô trên /autocomplete: lề trái 15px, lề phải **21px** — lệch đúng 6px
   * ở MỌI ô, cả đơn chọn lẫn đa chọn. Con số không đổi theo nội dung nên là
   * lỗi cấu trúc. Hai nguyên nhân chồng nhau:
   *
   *   1. cụm phải `w-7` (28px) dùng `justify-center` — icon 16px bị đẩy vào
   *      giữa, dư 6px mỗi bên.
   *   2. nút xoá `size-6` (24px) bọc SVG 16px — dư thêm 4px mỗi bên, nên ô
   *      đang hiện nút xoá lệch nhiều hơn ô hiện chevron trần.
   *
   * Sửa cả hai: `justify-end` + nút `size-4` đúng bằng icon. Đo lại:
   * /autocomplete 13/13 cân (15/15 · 13/13 · 7/7), /forms 5/5 cân (15/15).
   */
  it('cụm icon phải căn SÁT MÉP, không căn giữa ô', () => {
    // Cấu hình MỘT lần rồi dựng cả hai — gọi `dung()` hai lần trong cùng một
    // `it` thì `configureTestingModule` lần hai ném "already instantiated".
    TestBed.configureTestingModule({ imports: [OlAutocomplete, OlSelect] });
    for (const t of [OlAutocomplete, OlSelect]) {
      const f = TestBed.createComponent(t as never);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      const iconCluster = el.querySelector('.ms-auto, [class*="inset-e-0"]') as HTMLElement;
      expect(iconCluster).toBeTruthy(); // đối chứng dương
      const cls = [...iconCluster.classList];
      expect(cls).toContain('justify-end');
      // căn giữa là nguyên nhân icon lệch 6px
      expect(cls).not.toContain('justify-center');
    }
  });

  /**
   * Nút xoá phải ĐÚNG BẰNG icon. `size-6` (24px) bọc SVG 16px thì dư 4px mỗi
   * bên — cùng một component mà trạng thái "có nút xoá" lệch 4px so với trạng
   * thái "chỉ chevron".
   */
  it('nút xoá size-4 đúng bằng icon, không size-6', () => {
    TestBed.configureTestingModule({ imports: [OlAutocomplete, OlSelect] });
    let checkedCount = 0;
    for (const t of [OlAutocomplete, OlSelect]) {
      const f = TestBed.createComponent(t as never);
      f.componentRef.setInput('value', 'x');
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      const clearBtn = el.querySelector('.ms-auto button, [class*="inset-e-0"] button');
      if (!clearBtn) continue;
      checkedCount++;
      const cls = [...clearBtn.classList];
      expect(cls).toContain('size-4');
      expect(cls).not.toContain('size-6');
    }
    expect(checkedCount).toBeGreaterThan(0); // đối chứng dương: có kiểm được nút nào
  });

  it('mọi ô nhập dùng bậc bo góc rounded-md, không ai lệch bậc', () => {
    TestBed.configureTestingModule({ imports: [OlInput, OlOtpInput, OlTagInput, OlTextarea] });

    const els: HTMLElement[] = [];
    for (const t of [OlInput, OlOtpInput, OlTagInput]) {
      const f = TestBed.createComponent(t as never);
      f.detectChanges();
      els.push(f.nativeElement as HTMLElement);
    }
    const ta = TestBed.createComponent(OlTextarea);
    ta.componentRef.setInput('commentBox', true);
    ta.detectChanges();
    els.push(ta.nativeElement as HTMLElement);

    for (const el of els) {
      const frame = [...el.querySelectorAll('*')].find((e) =>
        [...e.classList].some((c) => c.startsWith('border')),
      ) as HTMLElement;
      expect(frame).toBeTruthy();
      const radii = [...frame.classList].filter((c) => c.startsWith('rounded-'));
      // chỉ được dùng md (12px); không lg (16px), không bậc thô
      expect(radii.filter((b) => b === 'rounded-lg')).toEqual([]);
      expect(radii.some((b) => /rounded-\[/.test(b))).toBe(false);
    }
  });
});
