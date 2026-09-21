import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ListGroupDocComponent } from './list-group-doc.component';

/**
 * Khối "danh sách cài đặt" ở `/list-group` dùng `<input type="checkbox">` thô
 * với class `rounded text-fg-brand` — cả hai class đều KHÔNG tô được checkbox
 * gốc. Đo ở khung 390px: ô ra **13×13, bo 0**, trong khi `ol-checkbox` vẽ
 * **16×16 bo 4px** nền brand. Cùng bệnh đã sửa ở `/table` (BUG-008).
 *
 * Bẫy khi thay: input thô nằm trong `<label>` nên bấm nhãn cũng tích.
 * `ol-checkbox` standalone tự gắn `(click)` lên ô vẽ của nó, nên để nguyên
 * `<label>` thì nhãn CŨNG chuyển click xuống input — tích hai lần và huỷ
 * nhau. Đã đổi sang `<div>`; đo thật xác nhận bấm một lần đổi đúng một lần.
 */
describe('ListGroupDocComponent — danh sách cài đặt dùng ol-checkbox', () => {
  let fixture: ComponentFixture<ListGroupDocComponent>;
  let el: HTMLElement;
  let ins: ListGroupDocComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListGroupDocComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ListGroupDocComponent);
    el = fixture.nativeElement as HTMLElement;
    ins = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('dùng ol-checkbox, không còn input thô trong danh sách', () => {
    const inListGroup = el.querySelectorAll('ol-list-group ol-checkbox');
    expect(inListGroup.length).toBeGreaterThan(0); // đối chứng dương
    const rawInputs = [...el.querySelectorAll('ol-list-group input[type=checkbox]')].filter(
      (x) => !x.closest('ol-checkbox'),
    );
    expect(rawInputs.length).toBe(0);
  });

  it('ô đánh dấu KHÔNG bọc trong <label> — tránh tích hai lần', () => {
    for (const c of el.querySelectorAll('ol-list-group ol-checkbox')) {
      expect(c.closest('label')).toBeNull();
    }
  });

  it('mã mẫu khớp mã chạy và khai OlCheckbox', () => {
    expect(ins.checkboxListHtml).toContain('<ol-checkbox');
    expect(ins.checkboxListHtml).not.toContain('type="checkbox"');
    expect(ins.checkboxListHtml).not.toContain('<label');
    expect(ins.checkboxListTs).toContain('OlCheckbox');
  });
});
