import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TableDocComponent } from './table-doc.component';

/**
 * Sắp xếp bảng trên `/table` phải LÀM THẬT (BUG-028 §3).
 *
 * Demo trước đây có bốn icon `sort` chỉ để trang trí: bấm không phản ứng,
 * không tab tới được, `aria-sort` bằng 0 trên toàn repo — trong khi mô tả
 * hứa "Hỗ trợ sorting". Ba nhóm người dùng đều thiệt:
 *
 *   chuột              thấy icon → bấm → không gì xảy ra, tưởng hỏng
 *   bàn phím           không tab tới được, không biết có tồn tại
 *   trình đọc màn hình nghe tên cột kèm một icon vô nghĩa
 *
 * `ol-table` là KHUNG (`<thead>`/`<th>` do nơi gọi viết) nên sắp xếp làm ở
 * docs là đúng vai — không phải thiếu tính năng của thư viện.
 */
describe('table-doc — sắp xếp thật', () => {
  beforeEach(() => {
    // Trang docs dùng `RouterLink` nên cần `ActivatedRoute`; thiếu là
    // NG0201 và CẢ TÁM test đỏ vì không dựng nổi component, chứ không phải
    // vì logic sắp xếp sai.
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  const build = () => {
    const f = TestBed.createComponent(TableDocComponent);
    f.detectChanges();
    return f;
  };

  const scores = (c: TableDocComponent) => c.filteredAssignments().map((x) => x.score);
  const deadlines = (c: TableDocComponent) => c.filteredAssignments().map((x) => x.deadline);

  it('chưa bấm: giữ nguyên thứ tự gốc, không cột nào mang aria-sort', () => {
    const c = build().componentInstance;
    expect(c.sortColumn()).toBeNull();
    expect(c.ariaSortOf('score')).toBeNull();
    // ĐỐI CHỨNG DƯƠNG: dữ liệu phải có thật, không thì mọi so sánh dưới vô nghĩa
    expect(scores(c).length).toBeGreaterThan(3);
  });

  /**
   * Ba trạng thái chứ không phải hai: không có đường quay về thứ tự gốc thì
   * người dùng lỡ tay bấm là mất luôn thứ tự ban đầu.
   */
  it('bấm ba lần: tăng → giảm → bỏ sắp xếp', () => {
    const c = build().componentInstance;
    const original = scores(c);

    c.toggleSort('score');
    const asc = scores(c);
    expect(c.ariaSortOf('score')).toBe('ascending');
    expect(asc).toEqual([...asc].sort((a, b) => a - b));

    c.toggleSort('score');
    const desc = scores(c);
    expect(c.ariaSortOf('score')).toBe('descending');
    expect(desc).toEqual([...desc].sort((a, b) => b - a));

    c.toggleSort('score');
    expect(c.sortColumn()).toBeNull();
    expect(c.ariaSortOf('score')).toBeNull();
    expect(scores(c)).toEqual(original);
  });

  /**
   * Cột ngày là chỗ dễ sai nhất: `dd/MM/yyyy` so bằng CHUỖI cho ra
   * `'10/04/2026' < '30/01/2026'`, nhưng tháng 4 sau tháng 1.
   */
  it('cột hạn nộp sắp theo NGÀY, không theo chuỗi', () => {
    const c = build().componentInstance;
    c.toggleSort('deadline');
    const dates = deadlines(c);

    const toMs = (s: string) => {
      const [d, m, y] = s.split('/').map(Number);
      return new Date(y, m - 1, d).getTime();
    };
    expect(dates).toEqual([...dates].sort((a, b) => toMs(a) - toMs(b)));

    // ĐỐI CHỨNG: phải KHÁC kết quả sắp theo chuỗi — không thì test này không
    // phân biệt được hai cách và sẽ xanh kể cả khi mã sai.
    expect(dates).not.toEqual([...dates].sort());
  });

  /**
   * WAI-ARIA: CHỈ MỘT cột mang `aria-sort` tại một thời điểm. Đổi cột mà
   * không gỡ `aria-sort` của cột cũ là thông báo hai cột cùng đang sắp.
   */
  it('đổi cột: cột cũ mất aria-sort', () => {
    const c = build().componentInstance;
    c.toggleSort('score');
    expect(c.ariaSortOf('score')).toBe('ascending');

    c.toggleSort('title');
    expect(c.ariaSortOf('score')).toBeNull();
    expect(c.ariaSortOf('title')).toBe('ascending');
  });

  /** Đổi cột thì về chiều TĂNG, không giữ chiều của cột trước. */
  it('đổi cột: bắt đầu lại từ chiều tăng', () => {
    const c = build().componentInstance;
    c.toggleSort('score');
    c.toggleSort('score'); // đang giảm
    expect(c.sortDirection()).toBe('desc');

    c.toggleSort('title');
    expect(c.sortDirection()).toBe('asc');
  });

  /**
   * Sắp xếp phải về trang 1. Đang ở trang 3 mà sắp lại thì trang 3 của thứ
   * tự MỚI chứa dữ liệu hoàn toàn khác — người dùng mất dấu.
   */
  it('sắp xếp đưa về trang đầu', () => {
    const c = build().componentInstance;
    c.currentPage.set(2);
    c.toggleSort('score');
    expect(c.currentPage()).toBe(1);
  });

  /**
   * `sort()` đổi mảng TẠI CHỖ. Sắp xếp rồi bỏ sắp xếp mà không lấy lại được
   * thứ tự gốc nghĩa là mã đã ghi đè dữ liệu nguồn.
   */
  it('không ghi đè dữ liệu gốc', () => {
    const c = build().componentInstance;
    const original = c.assignments().map((x) => x.id);

    c.toggleSort('score');
    c.toggleSort('title');
    c.toggleSort('title');
    c.toggleSort('title'); // bỏ sắp xếp

    expect(c.assignments().map((x) => x.id)).toEqual(original);
  });

  it('sắp xếp giữ nguyên bộ lọc đang bật', () => {
    const c = build().componentInstance;
    c.selectedFilter.set('graded');
    const before = c.filteredAssignments().length;
    expect(before).toBeGreaterThan(0); // đối chứng dương

    c.toggleSort('score');
    expect(c.filteredAssignments().length).toBe(before);
    expect(c.filteredAssignments().every((x) => x.status === 'graded')).toBe(true);
  });
});
