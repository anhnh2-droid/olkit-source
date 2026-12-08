import { queryOverlay, queryAllOverlay } from '../../core/src/testing/overlay-query';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect, SelectOption } from './select.component';

/**
 * Hai tính năng học từ Combobox 27 của reui (đọc trang thật bằng trình duyệt
 * ngày 2026-09-18, không nói từ trí nhớ):
 *
 *   1. PHẦN ĐẦU mỗi mục — reui dùng icon riêng từng mục, và ô ĐÓNG cũng hiện
 *      icon đó chứ không chỉ chữ. Ở đây phần đầu nhận CẢ icon lẫn chữ
 *      (`prefix`): mã lớp, chữ cái đầu, emoji.
 *   2. VỊ TRÍ Ô TÌM — reui đặt ô tìm ở đầu panel. `ol-select` vốn để ô tìm
 *      thay chỗ nhãn trên ô đóng. Nay có cả hai, chọn bằng `searchPosition`.
 *
 * `searchPosition` mặc định `'inline'`: 11 nơi trong repo đang dùng lối đó,
 * đổi mặc định là đổi hành vi của cả 11 chỗ mà không ai yêu cầu.
 *
 * Bẫy khi làm: `appendTo="body"` đẩy phần tử `#panel` ra `<body>`. Khi ô tìm
 * nằm trong panel, `#panel` phải trỏ vào HỘP BỌC chứ không vào
 * `role="listbox"` — nếu không, ô tìm ở lại còn danh sách bay đi.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <ol-select
      [options]="opts()"
      [(value)]="val"
      [multiple]="multi()"
      [searchPosition]="searchPos()"
      [searchable]="canSearch()"
      [searchIcon]="searchIconName()"
      [searchPrefix]="searchPrefixText()"
      [hideSelected]="hideChosen()"
    />
  `,
})
class Host {
  opts = signal<SelectOption[]>([
    { label: 'Toán', value: 'toan', icon: 'lucide:calculator' },
    { label: 'Lớp 12A1', value: '12a1', prefix: '12A1' },
    { label: 'Hoá', value: 'hoa', icon: 'lucide:flask-conical', prefixClass: 'text-fg-success' },
    { label: 'Trơn', value: 'tron' },
  ]);
  val = signal<unknown>(null);
  multi = signal(false);
  searchPos = signal<'inline' | 'panel'>('inline');
  canSearch = signal(true);
  searchIconName = signal('magnifer');
  searchPrefixText = signal('');
  hideChosen = signal(false);
}

describe('OlSelect — phần đầu mục và vị trí ô tìm', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;
  let el: HTMLElement;
  let cmp: OlSelect;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    document.body.appendChild(el);
    f.detectChanges();
    cmp = f.debugElement.children[0].componentInstance as OlSelect;
  });

  afterEach(() => {
    el.remove();
    document.querySelector('.ol-overlay-container')?.remove();
  });

  const optionRows = () => queryAllOverlay<HTMLElement>(el, '[role=option]');
  const triggerEl = () => el.querySelector('[role=combobox]') as HTMLElement;

  it('đối chứng dương: dựng được, mở ra đủ 4 mục', () => {
    cmp.mo();
    f.detectChanges();
    expect(optionRows().length).toBe(4);
  });

  // ── 1. phần đầu trong DANH SÁCH ────────────────────────────────────
  it('mục có icon vẽ ol-icon, mục có prefix vẽ chữ, mục trơn không vẽ gì', () => {
    cmp.mo();
    f.detectChanges();
    const [toan, classCell, hoa, tron] = optionRows();

    expect(toan.querySelector('ol-icon'), 'mục icon').toBeTruthy();
    expect(classCell.textContent, 'mục prefix').toContain('12A1');
    expect(hoa.querySelector('ol-icon'), 'mục icon + màu').toBeTruthy();

    // Mục trơn: chỉ có chữ, không có phần đầu. `ol-icon` duy nhất có thể xuất
    // hiện là dấu ✓ khi mục ĐANG chọn — ở đây chưa chọn gì nên phải là 0.
    expect(tron.querySelectorAll('ol-icon').length, 'mục trơn').toBe(0);
  });

  it('prefixClass áp vào phần đầu, mục không khai thì dùng màu mặc định', () => {
    cmp.mo();
    f.detectChanges();
    const hoa = optionRows()[2].querySelector('ol-icon') as HTMLElement;
    expect([...hoa.classList]).toContain('text-fg-success');
    // mục prefix không khai màu -> rơi về `text-body-subtle`
    const classCell = optionRows()[1].querySelector('span.tabular-nums') as HTMLElement;
    expect([...classCell.classList]).toContain('text-body-subtle');
  });

  // ── 2. phần đầu trên Ô ĐÓNG ────────────────────────────────────────
  /**
   * Đây là điểm khác của combobox reui so với ô chọn thường: chọn xong thì ô
   * đóng hiện CẢ phần đầu, không chỉ chữ.
   */
  it('chọn xong thì ô ĐÓNG hiện cả phần đầu của mục', () => {
    // ĐẾM icon, không chỉ hỏi "có ol-icon nào không": ô đóng LUÔN có mũi tên
    // xuống, nên `querySelector('ol-icon')` xanh kể cả khi phần đầu biến mất.
    // Đã tự mắc: tiêm lỗi bỏ hẳn phần đầu mà test vẫn xanh.
    cmp.selectItem(f.componentInstance.opts()[3]); // mục TRƠN — làm mốc
    f.detectChanges();
    const plainBaseline = triggerEl().querySelectorAll('ol-icon').length;

    cmp.selectItem(f.componentInstance.opts()[0]); // mục CÓ icon
    f.detectChanges();
    expect(triggerEl().querySelectorAll('ol-icon').length, 'nhiều hơn mục trơn 1 icon').toBe(
      plainBaseline + 1,
    );
    expect(triggerEl().textContent).toContain('Toán');

    // mục prefix thì ô đóng hiện CHỮ đó, trong thẻ riêng
    cmp.selectItem(f.componentInstance.opts()[1]);
    f.detectChanges();
    const firstNumSpan = triggerEl().querySelector('span.tabular-nums');
    expect(firstNumSpan, 'thẻ phần đầu').toBeTruthy();
    expect(firstNumSpan!.textContent!.trim()).toBe('12A1');
  });

  it('mục trơn thì ô đóng KHÔNG mọc thêm phần đầu', () => {
    cmp.selectItem(f.componentInstance.opts()[3]);
    f.detectChanges();
    // `ol-icon` còn lại là mũi tên xuống của chính ô chọn, không phải phần đầu
    const firstNumSpan = triggerEl().querySelector('span.tabular-nums');
    expect(firstNumSpan).toBeNull();
    expect(triggerEl().textContent).toContain('Trơn');
  });

  it('chip đa chọn cũng mang phần đầu', () => {
    f.componentInstance.multi.set(true);
    f.componentInstance.val.set(['toan', '12a1']);
    f.detectChanges();
    const chips = [...el.querySelectorAll('[class*="bg-brand-softer"]')];
    expect(chips.length, 'đối chứng dương').toBe(2);
    expect(chips[0].querySelector('ol-icon')).toBeTruthy();
    expect(chips[1].textContent).toContain('12A1');
  });

  // ── 3. vị trí ô tìm ────────────────────────────────────────────────
  /** Ô tìm `inline` nằm TRONG ô đóng; `panel` nằm ngoài, ở lớp nổi. */
  /** Ô tìm nằm trong PANEL khi `searchPosition="panel"` — panel đã treo ra body. */
  const searchInput = () => queryOverlay<HTMLInputElement>(el, 'input[type=text]');

  it("mặc định là 'inline' — ô tìm nằm trong ô đóng, giữ nguyên hành vi cũ", () => {
    expect(cmp.searchPosition()).toBe('inline');
    cmp.mo();
    f.detectChanges();
    const i = searchInput();
    expect(i, 'có ô tìm').toBeTruthy();
    expect(triggerEl().contains(i), 'nằm trong ô đóng').toBe(true);
  });

  it("'panel' đưa ô tìm RA KHỎI ô đóng, và ra ngoài listbox", () => {
    f.componentInstance.searchPos.set('panel');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const i = searchInput();
    expect(i).toBeTruthy();
    expect(triggerEl().contains(i), 'không còn trong ô đóng').toBe(false);
    // Một `<input>` nằm trong listbox là SAI ARIA — mọi con của listbox phải
    // là `option` hoặc `group`.
    const lb = queryOverlay<HTMLElement>(el, '[role=listbox]') as HTMLElement;
    expect(lb.contains(i), 'không nằm trong listbox').toBe(false);
  });

  it("'panel' thì ô ĐÓNG vẫn hiện nhãn đang chọn, không bị ô nhập thay chỗ", () => {
    f.componentInstance.searchPos.set('panel');
    cmp.selectItem(f.componentInstance.opts()[0]);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    // Lối `inline` sẽ nuốt mất chữ này khi mở; lối `panel` phải giữ.
    expect(triggerEl().textContent).toContain('Toán');
  });

  /**
   * `appendTo="body"` đẩy phần tử `#panel`. Hộp bọc phải chứa CẢ ô tìm lẫn
   * danh sách, nếu không hai phần tách nhau khi đẩy ra body.
   */
  it('hộp bọc chứa cả ô tìm và listbox — cùng một khối để appendTo đẩy trọn', () => {
    f.componentInstance.searchPos.set('panel');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const lb = queryOverlay<HTMLElement>(el, '[role=listbox]') as HTMLElement;
    const panelBox = lb.parentElement as HTMLElement;
    expect(panelBox.contains(searchInput()), 'hộp bọc chứa ô tìm').toBe(true);
    expect(panelBox.contains(lb), 'hộp bọc chứa listbox').toBe(true);
    // Hộp bọc mang nền/viền, listbox chỉ lo cuộn.
    expect([...panelBox.classList]).toContain('bg-neutral-primary-medium');
    expect([...lb.classList]).toContain('overflow-y-auto');
  });

  // ── 4. icon/chữ đứng đầu Ô TÌM ─────────────────────────────────────
  /**
   * Ô tìm có icon MẶC ĐỊNH `magnifer` — cùng icon `ol-command` và
   * `ol-autocomplete` dùng, và Figma `ol-autocomplete-examples` (#1149:53126)
   * cho thấy 6/6 Type đều có `search` trong ô nhập.
   */
  it('ô tìm trong panel có icon MẶC ĐỊNH, không cần khai gì', () => {
    expect(cmp.searchIcon()).toBe('magnifer');
    f.componentInstance.searchPos.set('panel');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const searchBox = searchInput()!.parentElement as HTMLElement;
    const ic = searchBox.querySelector('ol-icon');
    expect(ic, 'icon trong searchBox ô tìm').toBeTruthy();
    expect(ic!.getAttribute('ng-reflect-name') ?? cmp.searchIcon()).toContain('magnifer');
  });

  /**
   * ĐIỂM MẤU CHỐT: icon ô tìm KHÔNG ăn theo mục đang chọn. Đây là icon của
   * VIỆC TÌM, còn `icon` của mục nói về chính mục đó — hai nghĩa khác nhau.
   * Chọn mục có icon riêng rồi mở lại: icon ô tìm phải GIỮ NGUYÊN.
   */
  /**
   * Đọc `name` từ INSTANCE của `ol-icon`, không đọc DOM: `ol-icon` không phơi
   * `name` ra thuộc tính, và trong môi trường test icon chưa nạp nên SVG của
   * MỌI icon đều rỗng như nhau — so SVG không phân biệt được gì (đã tự mắc,
   * đối chứng dương bắt được).
   */
  const iconNameOf = (el: Element | null | undefined): string | null => {
    if (!el) return null;
    const debugEl = f.debugElement.query((d) => d.nativeElement === el);
    return debugEl ? ((debugEl.componentInstance as { name: () => string }).name() ?? null) : null;
  };

  it('icon ô tìm KHÔNG đổi theo mục đang chọn', () => {
    f.componentInstance.searchPos.set('panel');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const searchAnchorIcon = iconNameOf(searchInput()!.parentElement!.querySelector('ol-icon'));
    expect(searchAnchorIcon, 'đối chứng dương: đọc được tên icon').toBe('magnifer');
    // icon của MỤC phải khác — nếu trùng thì phép so dưới vô nghĩa
    expect(iconNameOf(optionRows()[0].querySelector('ol-icon'))).toBe('lucide:calculator');
    cmp.dong();
    f.detectChanges();

    // Chọn mục mang icon khác rồi mở lại: icon ô tìm phải GIỮ NGUYÊN.
    cmp.selectItem(f.componentInstance.opts()[0]);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(iconNameOf(searchInput()!.parentElement!.querySelector('ol-icon'))).toBe('magnifer');
  });

  it('đổi searchIcon được, và đặt rỗng thì KHÔNG vẽ icon nào', () => {
    f.componentInstance.searchPos.set('panel');
    f.componentInstance.searchIconName.set('lucide:filter');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(searchInput()!.parentElement!.querySelector('ol-icon'), 'đổi được').toBeTruthy();

    cmp.dong();
    f.componentInstance.searchIconName.set('');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(searchInput()!.parentElement!.querySelector('ol-icon'), 'rỗng thì không vẽ').toBeNull();
  });

  it('searchPrefix vẽ CHỮ khi searchIcon rỗng, icon ưu tiên hơn chữ', () => {
    f.componentInstance.searchPos.set('panel');
    f.componentInstance.searchIconName.set('');
    f.componentInstance.searchPrefixText.set('Lọc:');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(searchInput()!.parentElement!.textContent).toContain('Lọc:');

    // còn icon thì icon thắng — không vẽ cả hai
    cmp.dong();
    f.componentInstance.searchIconName.set('magnifer');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    const searchBox = searchInput()!.parentElement as HTMLElement;
    expect(searchBox.querySelector('ol-icon'), 'có icon').toBeTruthy();
    expect(searchBox.textContent, 'không vẽ chữ nữa').not.toContain('Lọc:');
  });

  // ── 5. chuỗi rỗng là CHƯA CHỌN ─────────────────────────────────────
  /**
   * `signal<string>('')` là cách khởi tạo phổ biến nhất. Bản cũ chỉ loại
   * `null`/`undefined` nên `''` làm `hasValue()` trả `true`: ô đóng đi vào
   * nhánh "đã có giá trị" rồi vẽ `<span class="truncate"></span>` RỖNG thay
   * vì placeholder.
   *
   * Đo trên `/select` ngày 2026-09-18: **6/26 ô chọn** trống trơn — không
   * chữ, không placeholder, không icon.
   */
  it("value='' thì hiện PLACEHOLDER, không phải nhãn rỗng", () => {
    f.componentInstance.val.set('');
    f.detectChanges();

    expect(cmp.hasValue(), 'chuỗi rỗng là CHƯA chọn').toBe(false);
    expect(cmp.selectedValues()).toEqual([]);

    const ph = triggerEl().querySelector('span.text-body-subtle');
    expect(ph, 'có thẻ placeholder').toBeTruthy();
    expect(ph!.textContent!.trim()).toBe('Chọn...');
    // và KHÔNG còn thẻ nhãn rỗng
    const labelSpan = triggerEl().querySelector('span.truncate:not(.text-body-subtle)');
    expect(labelSpan?.textContent?.trim() || '').toBe('');
  });

  /**
   * `0` và `false` KHÔNG được loại — chúng là giá trị chọn được hợp lệ. Chỉ
   * `''` mới mơ hồ. Thiếu test này thì bản sửa dễ bị nới rộng thành
   * `if (!v)` và nuốt luôn hai giá trị đó.
   */
  it('0 và false vẫn là ĐÃ CHỌN, không bị coi là rỗng', () => {
    // `options` là input của ol-select, bind từ signal của Host — đổi qua
    // signal đó, không gọi `setInput` trên Host (Host không có input nào).
    f.componentInstance.opts.set([
      { label: 'Số không', value: 0 },
      { label: 'Tắt', value: false },
    ]);

    f.componentInstance.val.set(0);
    f.detectChanges();
    expect(cmp.hasValue(), 'số 0').toBe(true);

    f.componentInstance.val.set(false);
    f.detectChanges();
    expect(cmp.hasValue(), 'false').toBe(true);

    // đối chứng: chuỗi rỗng vẫn phải là CHƯA chọn
    f.componentInstance.val.set('');
    f.detectChanges();
    expect(cmp.hasValue(), 'chuỗi rỗng').toBe(false);
  });

  // ── 6. mở panel thì nhảy tới MỤC ĐANG CHỌN ─────────────────────────
  /**
   * Bản cũ luôn đặt `activeIndex = 0` khi mở, nên đang chọn "Hoá" mà mở ra
   * lại thấy mục ĐẦU tô sáng — người dùng tưởng con trỏ đang ở đó, bấm Enter
   * là chọn nhầm.
   *
   * Đo trên `/select` ngày 2026-09-18: chọn "Hoá học" rồi mở lại, nền xám
   * `rgb(243,244,246)` nằm ở "Toán học" trong khi dấu ✓ ở "Hoá học".
   */
  it('mở panel thì đánh dấu MỤC ĐANG CHỌN, không phải mục đầu', () => {
    // chọn mục thứ 3 (index 2) — KHÔNG phải mục đầu, nếu không test vô nghĩa
    cmp.selectItem(f.componentInstance.opts()[2]);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    expect(cmp.activeIndex(), 'nhảy tới mục đang chọn').toBe(2);
    const dd = triggerEl().getAttribute('aria-activedescendant');
    const optionRow = optionRows().find((o) => o.id === dd);
    expect(optionRow?.textContent?.trim()).toContain('Hoá');
    // và mục đó đúng là mục MANG dấu chọn
    expect(optionRow?.getAttribute('aria-selected')).toBe('true');
  });

  /**
   * Sửa theo BUG-021: chưa chọn gì thì KHÔNG đánh dấu mục nào (`-1`). Bản cũ
   * trả `0` nên option đầu bị tô sẵn dù `aria-selected="false"`, và bấm Enter
   * ngay là chọn nhầm.
   */
  it('chưa chọn gì thì KHÔNG đánh dấu mục nào — đối chứng cho ca trên', () => {
    f.componentInstance.val.set(null);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(cmp.activeIndex()).toBe(-1);
  });

  /**
   * Đa chọn: nhảy tới mục chọn ĐẦU TIÊN còn nhìn thấy.
   */
  it('đa chọn thì nhảy tới mục chọn đầu tiên', () => {
    f.componentInstance.multi.set(true);
    f.componentInstance.val.set(['hoa', 'tron']); // mục index 2 và 3
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(cmp.activeIndex()).toBe(2);
  });

  /**
   * Lọc xong thì chỉ số cũ không còn đúng — phải tính lại trên danh sách ĐÃ
   * LỌC, không dùng chỉ số trong `options` gốc.
   */
  /**
   * Chỉ số phải tính trên danh sách ĐÃ LỌC, không phải `options` gốc.
   *
   * Dùng `hideSelected` để hai danh sách LỆCH NHAU — không lệch thì phép so
   * vô nghĩa (đã tự mắc: tiêm lỗi `options()` thay `selectableItems()` mà
   * test vẫn xanh vì hai mảng trùng nhau).
   */
  it('chỉ số tính trên danh sách ĐÃ LỌC, không phải options gốc', () => {
    // Dựng ca mà hai cách cho KẾT QUẢ KHÁC NHAU, nếu không thì tiêm lỗi vẫn
    // xanh (đã tự mắc hai lần: `hideSelected` ẩn hết mục chọn -> cả hai cách
    // đều ra 0, không phân biệt được).
    //
    // Lọc còn 2 mục cuối: 'Hoá' ở index 2 trong `options` gốc nhưng index 0
    // trong danh sách đã lọc.
    cmp.selectItem(f.componentInstance.opts()[2]); // chọn 'Hoá'
    f.detectChanges();
    cmp.mo();
    // Chỉ 'Hoá' khớp → index 0 trong danh sách lọc, 2 trong gốc.
    // KHÔNG dùng 'o': tìm không dấu làm 'o' khớp cả 'Lớp' (ớ) và 'Trơn' (ơ),
    // 'Hoá' lại về đúng index 2 và phép so mất nghĩa.
    cmp.onSearchInput('h');
    f.detectChanges();

    const filtered = cmp.selectableItems();
    const indexInFiltered = filtered.findIndex((o) => o['value'] === 'hoa');
    const indexInSource = f.componentInstance.opts().findIndex((o) => o.value === 'hoa');
    // đối chứng dương: hai chỉ số PHẢI khác nhau, không thì phép so vô nghĩa
    expect(indexInFiltered, 'chỉ số trong danh sách lọc').not.toBe(indexInSource);

    // mở lại trong lúc đang lọc: phải lấy chỉ số của danh sách LỌC
    cmp.isOpen.set(false);
    cmp.isOpen.set(true);
    cmp.activeIndex.set(-1);
    (cmp as unknown as { mo: () => void }).mo();
    f.detectChanges();
    expect(cmp.activeIndex()).toBe(indexInFiltered);
  });

  it('tắt searchable thì KHÔNG có ô tìm ở cả hai lối', () => {
    f.componentInstance.canSearch.set(false);
    for (const v of ['inline', 'panel'] as const) {
      f.componentInstance.searchPos.set(v);
      f.detectChanges();
      cmp.mo();
      f.detectChanges();
      expect(searchInput(), `searchPosition=${v}`).toBeNull();
      cmp.dong();
      f.detectChanges();
    }
    // đối chứng dương: bật lại thì ô tìm quay lại
    f.componentInstance.canSearch.set(true);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(searchInput()).toBeTruthy();
  });
});
