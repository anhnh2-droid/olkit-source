import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TrendingTestsComponent, type TrendingTest } from './trending-tests.component';

/**
 * Spec khối "Bài kiểm tra thịnh hành".
 *
 * Khoá bốn thứ dễ vỡ mà nhìn bằng mắt không thấy:
 *   1. danh sách môn rút TỪ dữ liệu, không ghim cứng — ghim thì môn backend
 *      thêm sau sẽ không lọc được
 *   2. lọc thật sự lọc, và chọn "Tất cả" trả về đủ
 *   3. cả thẻ là một `<button>`, không lồng nút trong nút
 *   4. thẻ không có ảnh vẫn dựng được — đó là nhánh dễ quên nhất
 */
describe('TrendingTestsComponent', () => {
  let fixture: ComponentFixture<TrendingTestsComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Bốn bài, BA môn — hai bài cùng môn Toán để phép lọc có gì để lọc. */
  const TESTS: TrendingTest[] = [
    {
      id: 't1',
      title: 'Toán 12 — Hàm số',
      durationMinutes: 60,
      thumbnailUrl: 'a.jpg',
      subject: 'Toán',
      route: '/a',
    },
    {
      id: 't2',
      title: 'Tiếng Anh — Reading',
      durationMinutes: 60,
      thumbnailUrl: 'b.jpg',
      subject: 'Tiếng Anh',
      route: '/b',
    },
    {
      id: 't3',
      title: 'Vật lí — Dao động',
      durationMinutes: 45,
      thumbnailUrl: '',
      subject: 'Vật lí',
      route: '/c',
    },
    {
      id: 't4',
      title: 'Toán 12 — Tích phân',
      durationMinutes: 90,
      thumbnailUrl: 'd.jpg',
      subject: 'Toán',
      route: '/d',
    },
  ];

  const mo = () => (el.querySelector('[aria-haspopup="listbox"]') as HTMLButtonElement).click();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendingTestsComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(TrendingTestsComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương. */
  it('vẽ đúng số thẻ bằng số bài truyền vào', () => {
    setInputs({ tests: TESTS });
    expect(el.querySelectorAll('li button').length).toBe(4);
  });

  it('hiện tiêu đề và thời lượng', () => {
    setInputs({ tests: TESTS });
    const t = el.textContent ?? '';
    expect(t).toContain('Toán 12 — Hàm số');
    expect(t).toContain('60 phút');
    expect(t).toContain('45 phút');
  });

  /**
   * Danh sách môn rút TỪ dữ liệu và KHỬ TRÙNG.
   *
   * Bốn bài nhưng chỉ ba môn (Toán xuất hiện hai lần). Không khử trùng thì
   * menu hiện "Toán" hai dòng.
   */
  it('menu môn khử trùng, lấy từ dữ liệu', () => {
    setInputs({ tests: TESTS });
    mo();
    fixture.detectChanges();
    const items = [...el.querySelectorAll('[role="option"]')].map((o) => o.textContent?.trim());
    expect(items).toEqual(['Tất cả môn', 'Toán', 'Tiếng Anh', 'Vật lí']);
  });

  it('chọn một môn thì chỉ còn bài của môn đó', () => {
    setInputs({ tests: TESTS });
    mo();
    fixture.detectChanges();
    const toan = [...el.querySelectorAll('[role="option"]')].find(
      (o) => o.textContent?.trim() === 'Toán',
    ) as HTMLButtonElement;
    toan.click();
    fixture.detectChanges();

    expect(el.querySelectorAll('li button').length).toBe(2);
    expect(el.textContent).toContain('Tích phân');
    // Đối chứng: bài môn khác BIẾN MẤT, không chỉ mờ đi.
    expect(el.textContent).not.toContain('Reading');
  });

  it('chọn lại "Tất cả môn" thì đủ bài trở lại', () => {
    setInputs({ tests: TESTS });
    mo();
    fixture.detectChanges();
    (
      [...el.querySelectorAll('[role="option"]')].find(
        (o) => o.textContent?.trim() === 'Vật lí',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('li button').length).toBe(1);

    mo();
    fixture.detectChanges();
    (el.querySelector('[role="option"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('li button').length).toBe(4);
  });

  /** Chỉ một môn thì nút lọc vô nghĩa — ẩn đi. */
  it('một môn duy nhất thì không hiện nút lọc', () => {
    setInputs({ tests: [TESTS[0], TESTS[3]] });
    expect(el.querySelector('[aria-haspopup="listbox"]')).toBeNull();
    // Đối chứng: hai bài vẫn hiện bình thường.
    expect(el.querySelectorAll('li button').length).toBe(2);
  });

  it('bấm thẻ phát ra đúng bài được chọn', () => {
    setInputs({ tests: TESTS });
    const spy = vi.fn();
    fixture.componentInstance.selectTest.subscribe(spy);
    (el.querySelector('li button') as HTMLButtonElement).click();
    expect(spy).toHaveBeenCalledOnce();
    expect(spy.mock.calls[0][0].id).toBe('t1');
  });

  /**
   * Cả thẻ là MỘT nút — không lồng nút trong nút.
   *
   * "Làm bài" trông như nút nhưng phải là `<span>`: `<button>` lồng nhau là
   * HTML không hợp lệ, trình duyệt tự sửa theo cách khó đoán.
   */
  it('mỗi thẻ đúng một nút, phần "Làm bài" không phải nút', () => {
    setInputs({ tests: TESTS });
    for (const li of el.querySelectorAll('li')) {
      expect(li.querySelectorAll('button').length).toBe(1);
    }
    expect(el.textContent).toContain('Làm bài');
  });

  /** Thẻ không có ảnh vẫn dựng — nền gradient lo phần nhìn. */
  it('bài không có ảnh bìa vẫn hiện, không vỡ', () => {
    setInputs({ tests: [TESTS[2]] });
    expect(el.querySelectorAll('li button').length).toBe(1);
    expect(el.querySelectorAll('li img').length).toBe(0);
    expect(el.querySelector('.trending-thumb')).toBeTruthy();
  });

  it('đang tải thì hiện khung xương, không hiện thẻ thật', () => {
    setInputs({ tests: TESTS, loading: true });
    expect(el.querySelectorAll('li button').length).toBe(0);
    expect(el.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('không có bài nào thì báo rõ, không để trống', () => {
    setInputs({ tests: [] });
    expect(el.textContent).toContain('Chưa có bài kiểm tra nào');
  });
});
