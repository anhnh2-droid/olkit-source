import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BadgeDocComponent } from './badge-doc.component';

/**
 * `pgState` phải suy từ chính `playgroundControls`, KHÔNG viết tay.
 *
 * Hai danh sách lệch nhau thì khoá thiếu ra `undefined`, và
 * `[input]="$any(pgState()['x'])"` bind `undefined` **ĐÈ MẤT** giá trị mặc
 * định của input — Angular chỉ dùng default khi input KHÔNG được bind.
 * `$any(...)` tắt kiểm tra kiểu nên build vẫn xanh; chỉ runtime mới lộ.
 *
 * Đo ngày 2026-09-15 trước khi sửa: trang này khai tay **6 khoá** trong khi
 * `playgroundControls` có **15** — thiếu `color`, làm `ol-badge` nổ ngay lúc
 * tải trang ("Cannot read properties of undefined (reading 'toLowerCase')").
 * Đây là route DUY NHẤT trong 61 route có lỗi console; 42 trang còn lại cũng
 * thiếu khoá nhưng chưa nổ. Xem BUG-009.
 */
describe('BadgeDocComponent — pgState đủ khoá theo playgroundControls', () => {
  let fixture: ComponentFixture<BadgeDocComponent>;
  let ins: BadgeDocComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeDocComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(BadgeDocComponent);
    ins = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('ĐỐI CHỨNG DƯƠNG: có control để đối chiếu', () => {
    // Thiếu mục này thì `controls` rỗng cũng làm mục dưới xanh.
    expect(ins.playgroundControls.length).toBeGreaterThan(10);
  });

  it('mọi control đều có khoá trong pgState', () => {
    const keys = Object.keys(ins.pgState());
    const missing = ins.playgroundControls.map((c) => c.name).filter((n) => !keys.includes(n));
    expect(missing).toEqual([]);
  });

  it('không khoá nào mang giá trị undefined', () => {
    const undef = Object.entries(ins.pgState())
      .filter(([, v]) => v === undefined)
      .map(([k]) => k);
    expect(undef).toEqual([]);
  });

  it('trang render được, badge playground không nổ', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('ol-badge').length).toBeGreaterThan(0);
  });
});
