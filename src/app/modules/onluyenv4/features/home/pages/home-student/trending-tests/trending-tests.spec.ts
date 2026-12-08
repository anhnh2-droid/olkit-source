import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  assignCoverImages,
  TRENDING_COVERS,
  TrendingTests,
  type TrendingTest,
} from './trending-tests';

/**
 * Spec khối "Bài kiểm tra thịnh hành".
 *
 * Khoá bốn thứ dễ vỡ mà nhìn bằng mắt không thấy:
 *   1. danh sách môn rút TỪ dữ liệu, không ghim cứng — ghim thì môn backend
 *      thêm sau sẽ không lọc được
 *   2. lọc thật sự lọc, và chọn "Tất cả" trả về đủ
 *   3. cả thẻ là một `<button>`, không lồng nút trong nút
 *   4. thẻ không có ảnh vẫn dựng được — đó là nhánh dễ quên nhất
 *   5. ảnh bìa mẫu gán ngẫu nhiên, không hai ảnh kề nhau trùng — kể cả sau
 *      khi lọc môn (xem `assignCoverImages`)
 */
describe('TrendingTests', () => {
  let fixture: ComponentFixture<TrendingTests>;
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

  /**
   * Sáu bài KHÔNG ảnh bìa, năm môn (Toán ×2) — mirror dữ liệu thật trong
   * `home.json` (6 bài, tất cả `"thumbnail": ""`). Dùng để khoá phép gán ảnh
   * mẫu, cả ở danh sách đầy đủ lẫn sau khi lọc môn.
   */
  const NO_THUMB_TESTS: TrendingTest[] = [
    {
      id: 'n1',
      title: 'Toán 12 — Hàm số',
      durationMinutes: 60,
      thumbnailUrl: '',
      subject: 'Toán',
      route: '/a',
    },
    {
      id: 'n2',
      title: 'Tiếng Anh — Reading',
      durationMinutes: 60,
      thumbnailUrl: '',
      subject: 'Tiếng Anh',
      route: '/b',
    },
    {
      id: 'n3',
      title: 'Vật lí — Dao động',
      durationMinutes: 45,
      thumbnailUrl: '',
      subject: 'Vật lí',
      route: '/c',
    },
    {
      id: 'n4',
      title: 'Toán 12 — Tích phân',
      durationMinutes: 90,
      thumbnailUrl: '',
      subject: 'Toán',
      route: '/d',
    },
    {
      id: 'n5',
      title: 'Hoá học — Este',
      durationMinutes: 45,
      thumbnailUrl: '',
      subject: 'Hoá học',
      route: '/e',
    },
    {
      id: 'n6',
      title: 'Sinh học — Di truyền',
      durationMinutes: 30,
      thumbnailUrl: '',
      subject: 'Sinh học',
      route: '/f',
    },
  ];

  const imgSrcs = () => [...el.querySelectorAll('li img')].map((i) => i.getAttribute('src') ?? '');

  const mo = () => (el.querySelector('[aria-haspopup="listbox"]') as HTMLButtonElement).click();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendingTests],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(TrendingTests);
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

  /**
   * Bài không có ảnh bìa ĐƯỢC GÁN ảnh mẫu — không còn hiện nền gradient trơn.
   * Nền gradient vẫn nằm dưới ảnh (`.trending-thumb`) để lúc ảnh chưa tải
   * xong khung vẫn có màu.
   */
  it('bài không có ảnh bìa được gán ảnh mẫu, vẫn hiện không vỡ', () => {
    setInputs({ tests: [TESTS[2]] });
    expect(el.querySelectorAll('li button').length).toBe(1);
    const imgs = el.querySelectorAll('li img');
    expect(imgs.length).toBe(1);
    expect(TRENDING_COVERS).toContain(imgs[0].getAttribute('src'));
    expect(el.querySelector('.trending-thumb')).toBeTruthy();
  });

  it('đang tải thì hiện khung xương, không hiện thẻ thật', () => {
    setInputs({ tests: TESTS, loading: true });
    expect(el.querySelectorAll('li button').length).toBe(0);
    expect(el.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  describe('ảnh bìa mẫu — gán ngẫu nhiên, không kề trùng', () => {
    it('pool đủ 9 ảnh mẫu, khác nhau từng đôi một, đều là WebP trong trending/', () => {
      expect(TRENDING_COVERS).toHaveLength(9);
      expect(new Set(TRENDING_COVERS).size).toBe(9);
      for (const c of TRENDING_COVERS) {
        expect(c).toMatch(/^assets\/images\/onluyenv4\/trending\/trending-[a-z-]+\.webp$/);
      }
      expect(TRENDING_COVERS).toContain('assets/images/onluyenv4/trending/trending-book-open.webp');
      expect(TRENDING_COVERS).toContain('assets/images/onluyenv4/trending/trending-blocks.webp');
      expect(TRENDING_COVERS).toContain('assets/images/onluyenv4/trending/trending-trophy.webp');
    });

    it('6 bài chưa có ảnh đều được gán ảnh mẫu, không 2 ảnh kề nhau trùng', () => {
      setInputs({ tests: NO_THUMB_TESTS });
      const srcs = imgSrcs();
      expect(srcs.length).toBe(6);
      for (const s of srcs) expect(TRENDING_COVERS).toContain(s);
      for (let i = 1; i < srcs.length; i++) expect(srcs[i]).not.toBe(srcs[i - 1]);
      // Pool 9 ảnh mà chỉ 6 thẻ nên 6 ảnh phải khác nhau từng đôi một.
      expect(new Set(srcs).size).toBe(6);
    });

    it('lọc môn rồi vẫn không 2 ảnh kề nhau trùng', () => {
      setInputs({ tests: NO_THUMB_TESTS });
      mo();
      fixture.detectChanges();
      (
        [...el.querySelectorAll('[role="option"]')].find(
          (o) => o.textContent?.trim() === 'Toán',
        ) as HTMLButtonElement
      ).click();
      fixture.detectChanges();
      // Toán có 2 bài (vị trí 0 và 3 trong danh sách đầy đủ) — gán trên danh
      // sách ĐÃ LỌC nên hai thẻ này nhận hai ảnh khác nhau.
      const srcs = imgSrcs();
      expect(srcs.length).toBe(2);
      expect(srcs[0]).not.toBe(srcs[1]);
    });

    it('ảnh bìa lazy + object-cover', () => {
      setInputs({ tests: NO_THUMB_TESTS });
      for (const img of el.querySelectorAll('li img')) {
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(img.className).toContain('object-cover');
      }
    });

    it('giữ nguyên ảnh thật trong dữ liệu, ảnh mẫu kề nó phải khác nó', () => {
      setInputs({ tests: TESTS });
      const srcs = imgSrcs();
      // t1 'a.jpg', t2 'b.jpg' giữ nguyên; t3 (rỗng) nhận ảnh mẫu; t4 'd.jpg'.
      expect(srcs).toEqual(['a.jpg', 'b.jpg', expect.any(String), 'd.jpg']);
      expect(TRENDING_COVERS).toContain(srcs[2]);
      expect(srcs[2]).not.toBe('b.jpg');
      expect(srcs[2]).not.toBe('d.jpg');
    });
  });

  describe('assignCoverImages', () => {
    const covers = ['c1', 'c2', 'c3', 'c4', 'c5'];
    const mk = (n: number): TrendingTest[] =>
      Array.from({ length: n }, (_, i) => ({
        id: `x${i}`,
        title: `T${i}`,
        durationMinutes: 60,
        thumbnailUrl: '',
        subject: 'Toán',
        route: '/x',
      }));

    it('mọi bài đều có ảnh thuộc bộ mẫu, không kề trùng — mọi độ dài', () => {
      for (const n of [0, 1, 2, 3, 5, 6, 10, 11, 12]) {
        for (let run = 0; run < 20; run++) {
          const out = assignCoverImages(mk(n), covers);
          expect(out.length).toBe(n);
          for (let i = 0; i < n; i++) {
            expect(covers).toContain(out[i].thumbnailUrl);
            if (i > 0) expect(out[i].thumbnailUrl).not.toBe(out[i - 1].thumbnailUrl);
          }
        }
      }
    });

    it('giữ nguyên ảnh thật trong dữ liệu', () => {
      const tests = mk(3);
      tests[1] = { ...tests[1], thumbnailUrl: 'real.jpg' };
      const out = assignCoverImages(tests, covers);
      expect(out[1].thumbnailUrl).toBe('real.jpg');
      expect(out[0].thumbnailUrl).not.toBe('real.jpg');
      expect(out[2].thumbnailUrl).not.toBe('real.jpg');
    });

    it('không có ảnh mẫu thì trả danh sách y nguyên', () => {
      const tests = mk(2);
      expect(assignCoverImages(tests, [])).toEqual(tests);
    });
  });

  it('không có bài nào thì báo rõ, không để trống', () => {
    setInputs({ tests: [] });
    expect(el.textContent).toContain('Chưa có bài kiểm tra nào');
  });
});
