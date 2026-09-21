import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TableDocComponent } from './table-doc.component';

/**
 * Bảng demo ở `/table` có ô "chọn tất cả" ba trạng thái. Trước 2026-09-15 nó
 * là `<input type="checkbox">` thô và sai hai chuyện cùng lúc:
 *
 *  - Ô gốc chỉ vẽ được hai trạng thái, nên chọn 2/5 hàng đầu bảng hiện y như
 *    chưa chọn gì. Đo DOM: ô 12–13px, bo 0, màu xanh hệ điều hành (class
 *    `rounded text-fg-brand` không tô được checkbox gốc).
 *  - `selectAll` so với `assignments()` — TOÀN BỘ 10 bản ghi — trong khi người
 *    dùng chỉ thấy 5 hàng của trang hiện tại, nên chọn hết những gì nhìn thấy
 *    mà ô đầu bảng không bao giờ thành "đã chọn".
 */
describe('TableDocComponent — ô chọn tất cả theo trang hiện tại', () => {
  let fixture: ComponentFixture<TableDocComponent>;
  let el: HTMLElement;
  let ins: TableDocComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableDocComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TableDocComponent);
    el = fixture.nativeElement as HTMLElement;
    ins = fixture.componentInstance;
    fixture.detectChanges();
  });

  const selectRow = (i: number) => {
    ins.toggleItem(ins.pagedAssignments()[i].id);
    fixture.detectChanges();
  };

  it('bảng dùng ol-checkbox, không còn input thô', () => {
    // Khoanh trong BẢNG, không quét cả trang: playground dùng chung
    // (doc-playground.component.html) có ô boolean riêng của nó, không thuộc
    // phạm vi trang này.
    const tableEl = [...el.querySelectorAll('table')].find((b) => b.querySelector('ol-checkbox'));
    expect(tableEl).toBeDefined();
    expect(tableEl!.querySelectorAll('ol-checkbox').length).toBe(6);
    const rawCheckboxes = [...tableEl!.querySelectorAll('input[type=checkbox]')].filter(
      (x) => !x.closest('ol-checkbox'),
    );
    expect(rawCheckboxes.length).toBe(0);
  });

  it('chưa chọn gì: không hết, không một phần', () => {
    expect(ins.allOnPageSelected()).toBe(false);
    expect(ins.partiallySelected()).toBe(false);
  });

  it('chọn một hàng: một phần, chưa hết', () => {
    selectRow(0);
    expect(ins.partiallySelected()).toBe(true);
    expect(ins.allOnPageSelected()).toBe(false);
  });

  it('chọn đủ số hàng ĐANG HIỆN thì thành hết, dù danh sách còn hàng khác', () => {
    // Đây là mục bắt đúng lỗi cũ: 5 hàng hiện / 10 bản ghi.
    const pageSize = ins.pagedAssignments().length;
    expect(ins.assignments().length).toBeGreaterThan(pageSize);
    for (let i = 0; i < pageSize; i++) selectRow(i);
    expect(ins.allOnPageSelected()).toBe(true);
    expect(ins.partiallySelected()).toBe(false);
  });

  it('toggleSelectAll chỉ đụng hàng của trang hiện tại', () => {
    const offPageRows = ins
      .assignments()
      .filter((x) => !ins.pagedAssignments().some((p) => p.id === x.id));
    expect(offPageRows.length).toBeGreaterThan(0); // đối chứng dương
    ins.toggleSelectAll();
    fixture.detectChanges();
    expect(ins.allOnPageSelected()).toBe(true);
    const untouched = ins
      .assignments()
      .filter((x) => offPageRows.some((n) => n.id === x.id))
      .every((x) => !x.selected);
    expect(untouched).toBe(true);
  });

  it('bấm lần nữa thì bỏ chọn cả trang', () => {
    ins.toggleSelectAll();
    fixture.detectChanges();
    ins.toggleSelectAll();
    fixture.detectChanges();
    expect(ins.allOnPageSelected()).toBe(false);
    expect(ins.partiallySelected()).toBe(false);
  });

  it('mã mẫu hiển thị khớp mã chạy — không còn input thô lẫn selectAll', () => {
    // Người đọc chép mã mẫu ra; để nguyên bản cũ là truyền lại đúng hai lỗi.
    expect(ins.interactiveTableHtml).toContain('<ol-checkbox');
    expect(ins.interactiveTableHtml).not.toContain('type="checkbox"');
    expect(ins.interactiveTableTs).toContain('allOnPageSelected');
    expect(ins.interactiveTableTs).not.toContain('selectAll');
    expect(ins.interactiveTableTs).toContain('OlCheckbox');
  });
});
