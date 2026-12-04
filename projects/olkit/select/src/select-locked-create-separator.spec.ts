import { queryOverlay, queryAllOverlay } from '../../core/src/testing/overlay-query';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect, SelectOption } from './select.component';

/**
 * Ba tính năng bổ sung sau khi đối chiếu combobox của reui (2026-09-18).
 *
 * Đối chiếu 9 tính năng reui công bố với `ol-select`: đã có 6 (WAI-ARIA,
 * multi-select chip, appendTo/dialog, gom nhóm, render tuỳ biến, cuộn ảo
 * danh sách lớn) và auto-highlight vốn đã luôn bật. Thiếu ba:
 *
 *   3. chip KHOÁ, không gỡ được
 *   4. tạo giá trị mới khi gõ
 *   6b. đường ngăn giữa các nhóm
 *
 * Bẫy của `locked`: nó phải chặn ở BA đường vào, thiếu một đường là khoá chỉ
 * có tác dụng nửa vời —
 *   · nút × trên chip          (chuột)
 *   · phím Backspace           (bàn phím, cùng gọi `removeValue`)
 *   · bấm lại dòng đã chọn     (bỏ chọn trong danh sách)
 * cộng nút "xoá tất cả" phải GIỮ LẠI mục khoá.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <ol-select
      [options]="opts()"
      [(value)]="val"
      [multiple]="true"
      [allowCreate]="allowCreate()"
      [groupBy]="groupKey()"
      [groupSeparator]="showSeparator()"
    />
  `,
})
class Host {
  opts = signal<SelectOption[]>([
    { label: 'Toán', value: 'toan', locked: true, subjectGroup: 'Tự nhiên' },
    { label: 'Vật lí', value: 'li', subjectGroup: 'Tự nhiên' },
    { label: 'Ngữ văn', value: 'van', subjectGroup: 'Xã hội' },
    { label: 'Lịch sử', value: 'su', subjectGroup: 'Xã hội' },
  ]);
  val = signal<unknown>(['toan', 'li']);
  allowCreate = signal(false);
  groupKey = signal('');
  showSeparator = signal(false);
}

describe('OlSelect — chip khoá · tạo mới · đường ngăn nhóm', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;
  let cmp: OlSelect;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    f = TestBed.createComponent(Host);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    cmp = f.debugElement.children[0].componentInstance as OlSelect;
  });

  afterEach(() => {
    f.nativeElement.remove();
    document.querySelector('.ol-overlay-container')?.remove();
  });

  const chips = () => [...f.nativeElement.querySelectorAll('[role=combobox] > span')];

  it('đối chứng dương: dựng được, có đúng hai chip', () => {
    expect(chips().length).toBe(2);
    expect(cmp.isLocked('toan')).toBe(true);
    expect(cmp.isLocked('li')).toBe(false);
  });

  // ── 3. chip khoá ───────────────────────────────────────────────────
  it('chip khoá KHÔNG có nút gỡ, chip thường thì có', () => {
    const [lockedChip, normalChip] = chips();
    expect(lockedChip.textContent).toContain('Toán');
    expect(lockedChip.querySelector('button')).toBeNull();
    expect(normalChip.querySelector('button')).not.toBeNull();
  });

  it('removeValue KHÔNG gỡ được mục khoá', () => {
    cmp.removeValue('toan', new Event('click'));
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['toan', 'li']);
    // đối chứng: mục thường vẫn gỡ được, nếu không thì test trên vô nghĩa
    cmp.removeValue('li', new Event('click'));
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['toan']);
  });

  /**
   * Backspace gọi CHÍNH `removeValue`, nên chặn trong hàm mới đủ. Ẩn nút ×
   * trong template mà không chặn hàm thì khoá chỉ có tác dụng với chuột.
   */
  it('Backspace KHÔNG gỡ được mục khoá đứng cuối', () => {
    f.componentInstance.val.set(['li', 'toan']);
    f.detectChanges();
    cmp.mo();
    cmp.onKeyDown(new KeyboardEvent('keydown', { key: 'Backspace' }));
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['li', 'toan']);
  });

  /** Bấm lại dòng ĐÃ chọn là bỏ chọn — đường vào thứ ba, cũng phải chặn. */
  it('bấm lại dòng đã chọn KHÔNG bỏ được mục khoá', () => {
    cmp.selectItem(f.componentInstance.opts()[0]);
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['toan', 'li']);
    // đối chứng: mục thường bấm lại thì bỏ được
    cmp.selectItem(f.componentInstance.opts()[1]);
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['toan']);
  });

  it('xoá tất cả GIỮ LẠI mục khoá', () => {
    cmp.clear(new Event('click'));
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['toan']);
  });

  /**
   * Mọi mục đã chọn đều khoá thì nút "xoá tất cả" phải BIẾN MẤT — nút hiện mà
   * bấm không làm gì còn khó hiểu hơn là không có nút.
   */
  it('chỉ còn mục khoá thì ẩn nút xoá tất cả', () => {
    expect(cmp.hasClearable()).toBe(true); // đối chứng dương
    f.componentInstance.val.set(['toan']);
    f.detectChanges();
    expect(cmp.hasClearable()).toBe(false);
  });

  // ── 4. tạo giá trị mới ─────────────────────────────────────────────
  it('allowCreate TẮT thì không bao giờ cho tạo', () => {
    cmp.mo();
    cmp.onSearchInput('Hoá học');
    f.detectChanges();
    expect(cmp.canCreate()).toBe(false);
  });

  it('allowCreate BẬT: gõ tên mới thì cho tạo, gõ tên đã có thì không', () => {
    f.componentInstance.allowCreate.set(true);
    f.detectChanges();
    cmp.mo();

    cmp.onSearchInput('Hoá học');
    expect(cmp.canCreate(), 'tên mới').toBe(true);

    // Trùng nhãn đã có (không phân biệt hoa thường) -> nên chọn mục đó, không tạo bản trùng
    cmp.onSearchInput('toán');
    expect(cmp.canCreate(), 'trùng nhãn, khác hoa thường').toBe(false);

    cmp.onSearchInput('   ');
    expect(cmp.canCreate(), 'chỉ khoảng trắng').toBe(false);
  });

  it('createOption thêm giá trị và phát (added), KHÔNG tự sửa options', () => {
    f.componentInstance.allowCreate.set(true);
    f.detectChanges();
    const optsCountBefore = f.componentInstance.opts().length;

    cmp.mo();
    cmp.onSearchInput('Hoá học');
    f.detectChanges();
    cmp.createOption();
    f.detectChanges();

    expect(f.componentInstance.val()).toEqual(['toan', 'li', 'Hoá học']);
    // `options` thuộc về nơi gọi — component ghi vào là sửa dữ liệu người khác
    expect(f.componentInstance.opts().length).toBe(optsCountBefore);
  });

  it('Enter tạo mục khi lọc ra rỗng, nhưng CHỌN mục khi còn mục khớp', () => {
    f.componentInstance.allowCreate.set(true);
    f.componentInstance.val.set([]);
    f.detectChanges();

    // còn mục khớp -> Enter phải CHỌN, không tạo
    cmp.mo();
    cmp.onSearchInput('Vật');
    f.detectChanges();
    cmp.onKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['li']);

    // lọc ra rỗng -> Enter tạo mới
    cmp.onSearchInput('Hoá học');
    f.detectChanges();
    cmp.onKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    f.detectChanges();
    expect(f.componentInstance.val()).toEqual(['li', 'Hoá học']);
  });

  // ── 6b. đường ngăn giữa nhóm ───────────────────────────────────────
  const separatorCount = () =>
    queryAllOverlay(f.nativeElement, '[role=listbox] .border-t.border-default-subtle').length;

  it('groupSeparator TẮT thì không kẻ đường nào', () => {
    f.componentInstance.groupKey.set('subjectGroup');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(queryAllOverlay(f.nativeElement, '[role=listbox]').length, 'đối chứng dương').toBe(1);
    expect(separatorCount()).toBe(0);
  });

  /**
   * Hai nhóm thì chỉ MỘT đường ngăn — nhóm đầu không có gì ở trên để ngăn,
   * kẻ vào là thừa một vạch sát mép panel.
   */
  it('groupSeparator BẬT: hai nhóm kẻ đúng một đường, không kẻ trước nhóm đầu', () => {
    f.componentInstance.groupKey.set('subjectGroup');
    f.componentInstance.showSeparator.set(true);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const rows = cmp.rows();
    expect(rows.filter((r) => r.kind === 'group').length, 'đối chứng dương: có 2 nhóm').toBe(2);
    expect(separatorCount()).toBe(1);
  });

  it('không gom nhóm thì groupSeparator không kẻ gì', () => {
    f.componentInstance.showSeparator.set(true);
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(separatorCount()).toBe(0);
  });
});
