import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlSelect } from './select.component';

/**
 * `ol-select` viết lại thành combobox đầy đủ: tìm kiếm, đa chọn, gom nhóm,
 * cuộn ảo, lọc từ xa.
 *
 * ĐỌC `ng-select` 24.1.2 ĐỂ HỌC CÁCH LÀM — tải gói từ npm, đọc `.d.ts` và
 * `fesm2022/*.mjs`. KHÔNG cài nó, KHÔNG chép mã, KHÔNG thêm dependency nào.
 *
 * Thứ học được, ghi rõ để lượt sau biết nguồn:
 *   · Cuộn ảo: `calculateItems` của nó tính
 *     `indexByScrollTop = scrollTop / itemHeight`, lấy
 *     `end = ceil(index) + itemsPerViewport + 1`, rồi chèn đệm trên/dưới cho
 *     thanh cuộn đúng độ dài. Ở đây làm cùng nguyên lý bằng `computed`.
 *   · ARIA: `role="listbox"` + `role="option"` + `aria-activedescendant`.
 *
 * CỐ Ý KHÁC nó: `typeahead` của ng-select nhận một `Subject` để nơi gọi tự
 * nối toán tử RxJS; ở đây là `output` + `debounceMs` sẵn, nơi gọi chỉ cần một
 * hàm — hợp lối signal của olkit.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <ol-select
      [options]="opts()"
      [(value)]="val"
      [multiple]="multi()"
      [groupBy]="nhom()"
      [remoteSearch]="remote()"
      [minTermLength]="minLen()"
      [maxSelectedItems]="tran()"
      [virtualScroll]="ao()"
      [itemHeight]="40"
      [bufferAmount]="2"
      (search)="tuKhoa.push($event)"
      (opened)="mo = mo + 1"
      (closed)="dong = dong + 1"
      (cleared)="xoa = xoa + 1"
      (added)="them.push($event)"
      (removed)="go.push($event)"
    />
  `,
})
class Host {
  opts = signal([
    { label: 'Toán học', value: 'toan', mon: 'Tự nhiên' },
    { label: 'Vật lý', value: 'ly', mon: 'Tự nhiên' },
    { label: 'Ngữ văn', value: 'van', mon: 'Xã hội' },
    { label: 'Lịch sử', value: 'su', mon: 'Xã hội', disabled: true },
  ]);
  val = signal<any>(null);
  multi = signal(false);
  nhom = signal('');
  remote = signal(false);
  minLen = signal(0);
  tran = signal(0);
  ao = signal(false);

  tuKhoa: string[] = [];
  them: unknown[] = [];
  go: unknown[] = [];
  mo = 0;
  dong = 0;
  xoa = 0;
}

describe('OlSelect — combobox', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let cmp: OlSelect;

  beforeEach(async () => {
    // Repo chạy ZONELESS nên `fakeAsync`/`tick` của Angular không dùng được
    // ("zone-testing.js is needed"). Hẹn giờ giả của Vitest thay thế.
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
    cmp = f.debugElement.children[0].componentInstance as OlSelect;
  });

  afterEach(() => vi.useRealTimers());

  const h = () => f.componentInstance;
  const on = () => f.detectChanges();
  const combo = () => el.querySelector('[role=combobox]') as HTMLElement;
  const opts = () => [...el.querySelectorAll('[role=option]')] as HTMLElement[];

  describe('mở / đóng và ARIA', () => {
    it('đối chứng dương: dựng được combobox, đóng thì KHÔNG có listbox', () => {
      expect(combo()).toBeTruthy();
      expect(el.querySelector('[role=listbox]')).toBeNull();
    });

    it('bấm thì mở, hiện listbox đủ mục, phát opened', () => {
      combo().click();
      on();
      expect(el.querySelector('[role=listbox]')).toBeTruthy();
      expect(opts().length).toBe(4);
      expect(h().mo).toBe(1);
    });

    it('aria-expanded theo đúng trạng thái', () => {
      expect(combo().getAttribute('aria-expanded')).toBe('false');
      cmp.mo();
      on();
      expect(combo().getAttribute('aria-expanded')).toBe('true');
    });

    /**
     * Sửa theo BUG-021: mở ra mà chưa điều hướng thì KHÔNG mục nào được đánh
     * dấu, nên không có `aria-activedescendant`. Trước đây nó trỏ sẵn mục đầu
     * trong khi `aria-selected="false"` — mâu thuẫn giữa cái nhìn thấy và cái
     * trình đọc màn hình đọc ra.
     */
    it('aria-activedescendant: chưa điều hướng thì KHÔNG trỏ đâu cả', () => {
      cmp.mo();
      on();
      expect(combo().getAttribute('aria-activedescendant')).toBeFalsy();
    });

    it('aria-activedescendant trỏ mục đang đánh dấu sau khi điều hướng', () => {
      cmp.mo();
      on();
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      on();
      const id = combo().getAttribute('aria-activedescendant');
      expect(id).toBeTruthy();
      expect(opts()[0].id).toBe(id);
    });

    it('opened/closed chỉ phát khi ĐỔI trạng thái', () => {
      cmp.mo();
      on();
      cmp.isOpen.set(true); // cùng giá trị
      on();
      expect(h().mo).toBe(1);
      cmp.dong();
      on();
      expect(h().dong).toBe(1);
    });
  });

  describe('tìm kiếm', () => {
    it('lọc theo nhãn, không phân biệt hoa thường', () => {
      cmp.mo();
      cmp.onSearchInput('VĂN');
      on();
      expect(cmp.filteredOptions().map((o) => o['value'])).toEqual(['van']);
    });

    it('không khớp thì hiện emptyText, 0 mục', () => {
      cmp.mo();
      cmp.onSearchInput('zzz');
      on();
      expect(opts().length).toBe(0);
      expect(el.textContent).toContain('Không tìm thấy kết quả');
    });
  });

  describe('đơn chọn', () => {
    it('chọn thì đặt value, phát added, ĐÓNG danh sách', () => {
      cmp.mo();
      on();
      cmp.selectItem(h().opts()[0]);
      on();
      expect(h().val()).toBe('toan');
      expect(h().them).toEqual(['toan']);
      expect(cmp.isOpen()).toBe(false);
    });

    it('mục disabled thì KHÔNG chọn được', () => {
      cmp.mo();
      on();
      cmp.selectItem(h().opts()[3]);
      on();
      expect(h().val()).toBeNull();
      expect(h().them).toEqual([]);
    });

    it('nút xoá đưa về null và phát cleared', () => {
      cmp.selectItem(h().opts()[0]);
      on();
      cmp.clear(new MouseEvent('click'));
      on();
      expect(h().val()).toBeNull();
      expect(h().xoa).toBe(1);
    });
  });

  describe('đa chọn', () => {
    beforeEach(() => {
      h().multi.set(true);
      on();
    });

    it('chọn nhiều mục, KHÔNG đóng danh sách', () => {
      cmp.mo();
      cmp.selectItem(h().opts()[0]);
      cmp.selectItem(h().opts()[1]);
      on();
      expect(h().val()).toEqual(['toan', 'ly']);
      expect(cmp.isOpen()).toBe(true);
    });

    /** Bấm lại mục đã chọn là GỠ — hai sự kiện khác nhau. */
    it('bấm lại mục đã chọn thì gỡ, phát removed', () => {
      cmp.selectItem(h().opts()[0]);
      on();
      h().them = [];
      cmp.selectItem(h().opts()[0]);
      on();
      expect(h().val()).toEqual([]);
      expect(h().go).toEqual(['toan']);
      expect(h().them).toEqual([]);
    });

    it('chạm maxSelectedItems thì không thêm nữa và KHÔNG phát added', () => {
      h().tran.set(2);
      on();
      cmp.selectItem(h().opts()[0]);
      cmp.selectItem(h().opts()[1]);
      on();
      h().them = [];
      cmp.selectItem(h().opts()[2]);
      on();
      expect(h().val()).toEqual(['toan', 'ly']);
      expect(h().them).toEqual([]);
    });

    it('mỗi giá trị hiện một thẻ có nút gỡ', () => {
      cmp.selectItem(h().opts()[0]);
      cmp.selectItem(h().opts()[1]);
      on();
      const the = [...el.querySelectorAll('[class*="bg-brand-softer"]')];
      expect(the.length).toBe(2);
      expect(the[0].querySelector('button')).toBeTruthy();
    });
  });

  describe('gom nhóm', () => {
    it('chèn tiêu đề nhóm, giữ chỉ số MỤC liên tục', () => {
      h().nhom.set('mon');
      cmp.mo();
      on();
      const rows = cmp.rows();
      expect(rows.filter((r) => r.loai === 'nhom').map((r) => r.ten)).toEqual([
        'Tự nhiên',
        'Xã hội',
      ]);
      // Tiêu đề KHÔNG được chiếm chỉ số: bàn phím chạy trên danh sách mục.
      expect(rows.filter((r) => r.loai === 'muc').map((r) => r.chiSo)).toEqual([0, 1, 2, 3]);
    });
  });

  describe('bàn phím', () => {
    it('ArrowDown mở danh sách khi đang đóng', () => {
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      on();
      expect(cmp.isOpen()).toBe(true);
    });

    it('ArrowDown/Up di chuyển và NHẢY QUA mục disabled', () => {
      cmp.mo();
      on();
      // BUG-021: mở ra chưa đánh dấu mục nào; ArrowDown đầu tiên mới về mục 0
      expect(cmp.activeIndex()).toBe(-1);
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      expect(cmp.activeIndex()).toBe(0);
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      expect(cmp.activeIndex()).toBe(1);
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      expect(cmp.activeIndex()).toBe(2);
      // mục 3 disabled -> vòng về 0
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      expect(cmp.activeIndex()).toBe(0);
    });

    /**
     * BUG-021: Enter NGAY sau khi mở không được chọn gì — trước đây nó chọn
     * nhầm option đầu vì mục đó bị đánh dấu sẵn.
     */
    it('Enter ngay sau khi mở KHÔNG chọn gì', () => {
      cmp.mo();
      on();
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      on();
      expect(h().val()).toBeFalsy();
    });

    it('Enter chọn mục đang đánh dấu sau khi điều hướng', () => {
      cmp.mo();
      on();
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      on();
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      on();
      expect(h().val()).toBe('toan');
    });

    it('Escape đóng danh sách', () => {
      cmp.mo();
      on();
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      on();
      expect(cmp.isOpen()).toBe(false);
    });

    /** Ô tìm còn chữ thì Backspace là xoá chữ, không phải gỡ thẻ. */
    it('Backspace gỡ thẻ cuối CHỈ KHI ô tìm rỗng', () => {
      h().multi.set(true);
      on();
      cmp.selectItem(h().opts()[0]);
      cmp.selectItem(h().opts()[1]);
      on();

      cmp.searchQuery.set('abc');
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
      on();
      expect(h().val()).toEqual(['toan', 'ly']); // còn chữ -> không gỡ

      cmp.searchQuery.set('');
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
      on();
      expect(h().val()).toEqual(['toan']);
    });
  });

  describe('lọc từ xa', () => {
    beforeEach(() => {
      h().remote.set(true);
      on();
    });

    it('KHÔNG tự lọc — giữ nguyên options nhận được', () => {
      cmp.mo();
      cmp.onSearchInput('chuỗi không khớp nhãn nào');
      on();
      expect(cmp.filteredOptions().length).toBe(4);
    });

    it('gộp nhiều phím thành MỘT lượt phát search', () => {
      for (const t of ['n', 'ng', 'ngu']) cmp.onSearchInput(t);
      expect(h().tuKhoa).toEqual([]);
      vi.advanceTimersByTime(300);
      expect(h().tuKhoa).toEqual(['ngu']);
    });

    it('dưới minTermLength thì không phát, danh sách trống, hiện typeToSearchText', () => {
      h().minLen.set(3);
      on();
      cmp.mo();
      cmp.onSearchInput('ab');
      vi.advanceTimersByTime(300);
      on();
      expect(h().tuKhoa).toEqual([]);
      expect(cmp.waitingForTerm()).toBe(true);
      expect(el.textContent).toContain('Gõ để tìm kiếm');
    });

    it('huỷ component thì GỠ hẹn giờ đang chờ', () => {
      cmp.onSearchInput('abc');
      const truoc = vi.getTimerCount();
      f.destroy();
      expect(vi.getTimerCount()).toBe(truoc - 1);
    });
  });

  describe('cuộn ảo', () => {
    beforeEach(() => {
      h().ao.set(true);
      h().opts.set(
        Array.from({ length: 1000 }, (_, i) => ({ label: `Mục ${i}`, value: `v${i}`, mon: '' })),
      );
      on();
    });

    /**
     * Điểm chính: 1000 mục mà chỉ vẽ vài chục. Vẽ hết thì trình duyệt đơ —
     * đó là lý do `ng-select` có `virtualScroll`.
     */
    it('1000 mục nhưng chỉ vẽ phần trong tầm nhìn', () => {
      cmp.mo();
      on();
      expect(cmp.rows().length).toBe(1000);
      const ve = cmp.viewport().rows.length;
      expect(ve).toBeGreaterThan(0);
      expect(ve).toBeLessThan(30);
    });

    it('cuộn xuống thì đổi khoảng vẽ và chèn đệm TRÊN', () => {
      cmp.mo();
      on();
      expect(cmp.viewport().dauPad).toBe(0);

      cmp.scrollTop.set(4000); // 100 dòng × 40px
      on();
      const vp = cmp.viewport();
      // buffer 2 -> bắt đầu từ dòng 98
      expect(vp.dauPad).toBe(98 * 40);
      expect(vp.rows[0].ten).toBe('Mục 98');
    });

    /** Thiếu đệm dưới thì thanh cuộn ngắn lại, kéo tới đáy là hết mục sớm. */
    it('tổng đệm + phần vẽ luôn bằng chiều cao thật của danh sách', () => {
      cmp.mo();
      cmp.scrollTop.set(4000);
      on();
      const vp = cmp.viewport();
      const tong = vp.dauPad + vp.rows.length * 40 + vp.cuoiPad;
      expect(tong).toBe(1000 * 40);
    });

    it('TẮT virtualScroll thì vẽ trọn danh sách, không đệm', () => {
      h().ao.set(false);
      cmp.mo();
      on();
      const vp = cmp.viewport();
      expect(vp.rows.length).toBe(1000);
      expect(vp.dauPad).toBe(0);
      expect(vp.cuoiPad).toBe(0);
    });
  });

  describe('token của dropdown theo design system', () => {
    /**
     * Token đọc thẳng từ Figma `ol-autocomplete-menu` (#1149:53147,
     * `Type=Default`) — dropdown chuẩn của design system:
     *
     *   PANEL   bo góc 12px · đệm 8px
     *           nền  `bg-neutral-primary-medium`  (#FFFFFF sáng)
     *           viền `border-default-medium`      (#E5E7EB sáng)
     *   MỤC     bo góc 8px
     *   NHÓM    đệm [8, 10, 0, 10]
     *
     * Bản đầu của tôi lệch bốn chỗ: nền `bg-neutral-primary`, viền
     * `border-default`, đệm `p-1.5` (6px), mục `rounded-md` (12px).
     *
     * Hai token nền/viền TRÙNG NHAU ở chế độ sáng (#ffffff / #e5e7eb) nên
     * nhìn không ra. CHẾ ĐỘ TỐI mới lộ:
     *   bg-primary        gray-950  panel CHÌM vào nền trang
     *   bg-primary-medium gray-800  panel nổi lên
     *   border-default        gray-800
     *   border-default-medium gray-700
     * Đo trên Chrome sau khi sửa: tối -> nền rgb(30,41,57), viền rgb(54,65,83).
     *
     * `ol-autocomplete` cùng lệch y hệt, đã sửa chung một lượt.
     */
    /**
     * Neo vào HỘP BỌC, không vào `[role=listbox]`.
     *
     * Từ 2026-09-18, lớp nổi có hai tầng: hộp bọc mang nền/viền/bo góc và
     * `#panel` (thứ `appendTo="body"` đẩy ra), bên trong là thẻ
     * `role="listbox"` chỉ lo cuộn. Tách ra vì `searchPosition="panel"` đặt ô
     * tìm NGOÀI listbox — một `<input>` trong listbox là sai ARIA.
     */
    const hopBoc = () =>
      (el.querySelector('[role=listbox]') as HTMLElement).parentElement as HTMLElement;

    it('panel dùng token -medium, KHÔNG dùng bậc thường', () => {
      cmp.mo();
      on();
      const cls = [...hopBoc().classList];
      expect(cls).toContain('bg-neutral-primary-medium');
      expect(cls).toContain('border-default-medium');
      // hai cái này trùng màu ở chế độ sáng nhưng SAI ở chế độ tối
      expect(cls).not.toContain('bg-neutral-primary');
      expect(cls).not.toContain('border-default');
    });

    it('panel bo 12px và đệm 8px theo Figma', () => {
      cmp.mo();
      on();
      // Bo góc ở HỘP BỌC (nó mang nền và viền), đệm ở vùng cuộn bên trong.
      expect([...hopBoc().classList]).toContain('rounded-md'); // --radius-md = 12px
      const trong = [...(el.querySelector('[role=listbox]') as HTMLElement).classList];
      expect(trong).toContain('p-2'); // 8px
      expect(trong).not.toContain('p-1.5'); // 6px — lệch Figma
    });

    /**
     * Figma vẽ mục bo 8px, mà thang token không có bậc 8
     * (xs 4 · sm 6 · md/base 12 · lg 16). Lấy bậc GẦN NHẤT thay vì
     * `rounded-[8px]`: giá trị thô nằm ngoài hệ token thì đổi theme không
     * theo được. `ol-dropdown-item` cũng đã chốt `rounded-sm`.
     */
    it('mục bo rounded-sm — bậc token gần 8px nhất, không dùng giá trị thô', () => {
      cmp.mo();
      on();
      const cls = [...opts()[0].classList];
      expect(cls).toContain('rounded-sm');
      expect(cls).not.toContain('rounded-md');
      expect(cls.some((c) => /rounded-\[/.test(c))).toBe(false);
    });

    it('tiêu đề nhóm đệm theo Figma [8, 10, 0, 10]', () => {
      h().nhom.set('mon');
      cmp.mo();
      on();
      const tieuDe = el.querySelector('[role=presentation]') as HTMLElement;
      expect(tieuDe).toBeTruthy(); // đối chứng dương
      const cls = [...tieuDe.classList];
      expect(cls).toContain('px-2.5'); // 10px
      expect(cls).toContain('pt-2'); // 8px
      expect(cls).toContain('pb-0'); // 0
    });
  });

  describe('trạng thái hover / active của mục', () => {
    /**
     * Figma `ol-autocomplete-item` (#1149:53218) có trục
     * **State: Initial | Hover | Disabled**, đọc màu thật ra:
     *
     *   Initial   nền: không       chữ: text-body        #4A5565
     *   Hover     nền: #F3F4F6     chữ: text-heading     #101828
     *   Disabled  nền: không       chữ: text-fg-disabled #99A1AF
     *
     * Bản đầu của tôi KHÔNG có `hover:` nào trên mục — đo trên Chrome ra
     * `class_hover: []`, di chuột không đổi gì. Và nền mục đang đánh dấu dùng
     * `bg-neutral-secondary` (#F9FAFB) trong khi Figma quy định #F3F4F6.
     *
     * Ô ĐIỀU KHIỂN thì KHÔNG thêm hover: Figma `ol-input` (#1149:46826) có
     * trục State gồm Initial/Focus/Filled/Disabled/Read-only/Success/Danger —
     * **không có Hover**. Quét cả 169 component set: chỉ 16 cái có Hover và 8
     * cái có Active, đều là thứ BẤM ĐƯỢC (nút, mục danh sách, ô lịch), không
     * component ô nhập nào.
     */
    it('mục thường có class hover đổi CẢ nền lẫn màu chữ', () => {
      cmp.mo();
      on();
      const m = opts()[1];
      const cls = [...m.classList];
      expect(cls).toContain('hover:bg-neutral-tertiary-medium');
      expect(cls).toContain('hover:text-heading');
    });

    it('mục ĐANG ĐÁNH DẤU dùng đúng token Figma, không phải neutral-secondary', () => {
      cmp.mo();
      on();
      // BUG-021: phải điều hướng mới có mục được đánh dấu
      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      on();
      const cls = [...opts()[0].classList];
      expect(cls).toContain('bg-neutral-tertiary-medium');
      // #F9FAFB — sai màu, lệch Figma một bậc
      expect(cls).not.toContain('bg-neutral-secondary');
      expect(cls).toContain('text-heading');
    });

    it('mục disabled dùng text-fg-disabled, KHÔNG nhận hover', () => {
      cmp.mo();
      on();
      const m = opts()[3]; // 'Lịch sử' disabled
      const cls = [...m.classList];
      expect(cls).toContain('text-fg-disabled');
      expect(cls).not.toContain('hover:bg-neutral-tertiary-medium');
      expect(cls).toContain('cursor-not-allowed');
    });

    it('đánh dấu chạy theo bàn phím, mỗi lúc chỉ MỘT mục có nền', () => {
      cmp.mo();
      on();
      const nenSang = () =>
        opts().filter((m) => [...m.classList].includes('bg-neutral-tertiary-medium')).length;

      // BUG-021: vừa mở, chưa điều hướng -> KHÔNG mục nào có nền
      expect(nenSang()).toBe(0);

      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      on();
      expect(nenSang()).toBe(1);
      expect([...opts()[0].classList]).toContain('bg-neutral-tertiary-medium');

      combo().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      on();
      expect(nenSang()).toBe(1);
      expect([...opts()[1].classList]).toContain('bg-neutral-tertiary-medium');
      expect([...opts()[0].classList]).not.toContain('bg-neutral-tertiary-medium');
    });

    /**
     * Ô điều khiển KHÔNG được có hover — xem lý do Figma ở đầu khối này.
     * Thêm vào là tự bịa trạng thái thiết kế không có.
     */
    it('Ô ĐIỀU KHIỂN không mang class hover nào', () => {
      const cls = [...combo().classList];
      expect(cls.filter((x) => x.startsWith('hover:'))).toEqual([]);
    });
  });

  describe('cụm icon bên phải', () => {
    /**
     * Bản đầu của tôi để nút xoá và `chevron-down` CÙNG hiện — đo 2026-09-17
     * trên `/forms` đếm **2 icon bên phải ở MỌI trạng thái**, kể cả khi danh
     * sách đang mở. Cụm bên phải chật, hai icon 16px chen nhau trông rối.
     *
     * `ol-autocomplete` đã chốt lối MỘT Ô ĐỔI VAI từ trước; `ol-select` phải
     * theo cho nhất quán.
     */
    it('LUÔN đúng MỘT icon bên phải, ở mọi trạng thái', () => {
      const cum = () => el.querySelector('[class*="inset-e-0"]') as HTMLElement;
      const dem = () => cum().querySelectorAll('ol-icon').length;

      expect(dem()).toBe(1); // chưa chọn
      cmp.mo();
      on();
      expect(dem()).toBe(1); // đang mở
      cmp.selectItem(h().opts()[0]);
      on();
      expect(dem()).toBe(1); // đã chọn
      cmp.mo();
      on();
      expect(dem()).toBe(1); // đã chọn + đang mở
    });

    it('chưa chọn thì là chevron, có giá trị thì đổi thành nút xoá', () => {
      const ten = () =>
        [...el.querySelectorAll('[class*="inset-e-0"] ol-icon')].map((i) => i.getAttribute('name'));
      expect(ten()).toEqual(['chevron-down']);
      cmp.selectItem(h().opts()[0]);
      on();
      expect(ten()).toEqual(['close']);
      cmp.clear(new MouseEvent('click'));
      on();
      expect(ten()).toEqual(['chevron-down']);
    });

    /**
     * Icon phải KHÔNG VIỀN. `close-circle` có `<circle r="10">`; Figma vẽ mọi
     * node `close` với **ellipse = 0** và đúng 1 VECTOR — dấu X trần.
     * Bí danh `close` -> `lucide:x` lo việc này, spec khoá TÊN dùng ở template.
     */
    it('dùng tên `close` (X trần), KHÔNG dùng `close-circle`', () => {
      // Bật multiple TRƯỚC khi chọn: đơn chọn đóng danh sách ngay nên thẻ
      // không kịp dựng, và bản đầu của test này đỏ đúng vì lý do đó.
      h().multi.set(true);
      on();
      cmp.selectItem(h().opts()[0]);
      on();
      const ten = [...el.querySelectorAll('ol-icon')].map((i) => i.getAttribute('name'));
      expect(ten).toContain('close');
      expect(ten).not.toContain('close-circle');
    });
  });

  describe('input số nhận undefined', () => {
    /**
     * `[minTermLength]="undefined"` (bind vào khoá state chưa có) đè mất giá
     * trị mặc định, và `x < undefined` ra `NaN` — luôn `false`. Cùng lớp lỗi
     * BUG-009.
     */
    it('undefined không làm hỏng phép so sánh', () => {
      // Đặt qua signal của HOST, không `setInput` thẳng lên OlSelect: host mới
      // là nơi người dùng thật bind (`[minTermLength]="state['x']"` với khoá
      // chưa có), và `setInput` trên Host ném NG0303 vì Host không khai input.
      h().remote.set(true);
      h().minLen.set(undefined as unknown as number);
      h().tran.set(undefined as unknown as number);
      on();
      expect(cmp.waitingForTerm()).toBe(false);
      expect(cmp.safeMaxSelected()).toBe(0);
      expect(() => cmp.viewport()).not.toThrow();
    });
  });
});
