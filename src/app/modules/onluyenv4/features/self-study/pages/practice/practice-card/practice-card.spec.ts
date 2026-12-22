import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OlIcon } from '@edmicro/olkit-icons';
import { beforeEach, describe, expect, it } from 'vitest';
import type { PracticeCourse } from '../../../../../shared/models/practice.types';
import { PracticeCard } from './practice-card';

/** Một gói mẫu; mọi `it` chỉ đè đúng trường nó đang kiểm. */
const course = (patch: Partial<PracticeCourse> = {}): PracticeCourse => ({
  id: 'math',
  subjectId: 'TOANTHPT',
  name: 'Giáo dục kinh tế và Pháp luật 12',
  thumbnailUrl: 'assets/images/courses/math.svg',
  hasPackage: true,
  chapterCount: 12,
  lessonCount: 36,
  questionCount: 1240,
  practicedCount: 596,
  ...patch,
});

describe('PracticeCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PracticeCard],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render(patch: Partial<PracticeCourse> = {}) {
    const fixture = TestBed.createComponent(PracticeCard);
    fixture.componentRef.setInput('course', course(patch));
    fixture.detectChanges();
    return fixture;
  }

  const host = (fixture: ReturnType<typeof render>) => fixture.nativeElement as HTMLElement;
  const link = (fixture: ReturnType<typeof render>) => host(fixture).querySelector('a');
  const button = (fixture: ReturnType<typeof render>) => host(fixture).querySelector('button');
  const title = (fixture: ReturnType<typeof render>) =>
    host(fixture).querySelector('h3') as HTMLElement;
  const bar = (fixture: ReturnType<typeof render>) => host(fixture).querySelector('ol-progress');
  /** Nút CTA là <span>, không phải <button> — xem chú thích template. */
  const cta = (fixture: ReturnType<typeof render>) =>
    [...host(fixture).querySelectorAll('span')].find((el) =>
      el.className.includes('shadow-xs'),
    ) as HTMLElement;

  /**
   * Tên icon trong một vùng của thẻ.
   *
   * KHÔNG đọc `getAttribute('name')`: template dùng `[name]` (binding thuộc
   * tính) cho icon đổi theo trạng thái, nên thuộc tính HTML không tồn tại và
   * phép kiểm sẽ XANH GIẢ — `null?.startsWith(...)` trả `undefined`, tức là
   * "không có icon nào sai" cho cả thẻ không có icon nào.
   */
  const iconNames = (fixture: ReturnType<typeof render>, scope?: HTMLElement) =>
    fixture.debugElement
      .queryAll(By.directive(OlIcon))
      .filter((de) => !scope || scope.contains(de.nativeElement as Node))
      .map((de) => (de.componentInstance as OlIcon).name);

  it('tiêu đề, ảnh bìa và CTA — ba thứ bắt buộc của một thẻ khoá', () => {
    const fixture = render();
    expect(title(fixture).textContent?.trim()).toBe('Giáo dục kinh tế và Pháp luật 12');
    expect(host(fixture).querySelector('img')?.getAttribute('src')).toBe(
      'assets/images/courses/math.svg',
    );
    expect(cta(fixture).textContent?.trim()).toContain('Luyện tiếp');
  });

  it('khoá MỞ là <a> dẫn tới màn luyện của chính môn đó', () => {
    const fixture = render();
    expect(button(fixture)).toBeNull();
    expect(link(fixture)?.getAttribute('href')).toBe('/onluyenv4/self-study/practice/math');
  });

  /**
   * Đối chứng dương cho công thức phần trăm: 596/1240 = 48,06% → 48.
   */
  it('thanh tiến độ vẽ đúng phần trăm đã luyện', () => {
    const fixture = render();
    expect(bar(fixture)).not.toBeNull();
    expect(host(fixture).textContent).toContain('48%');
  });

  it('chưa luyện câu nào: thanh 0% và nút ghi "Luyện ngay"', () => {
    const fixture = render({ practicedCount: 0 });
    expect(host(fixture).textContent).toContain('0%');
    expect(cta(fixture).textContent?.trim()).toContain('Luyện ngay');
  });

  it('luyện hết: nút ghi "Luyện lại", icon đổi sang mũi tên quay vòng', () => {
    const fixture = render({ practicedCount: 1240 });
    expect(host(fixture).textContent).toContain('100%');
    expect(cta(fixture).textContent?.trim()).toContain('Luyện lại');
    // `[name]` là binding thuộc TÍNH nên `getAttribute` trả null — phải đọc
    // qua chính component `ol-icon`.
    expect(iconNames(fixture, cta(fixture))).toEqual(['solar:refresh-linear']);
  });

  /**
   * Nút và thanh nằm cùng MỘT hàng, cách nhau 12px, nên "xong" phải nói bằng
   * cùng một màu: `ol-progress [color]="success"` vẽ ra đúng token
   * `bg-success-surface` (xem `progress.component.ts`).
   */
  it('luyện hết: nút đổi sang xanh lá, cùng token với thanh', () => {
    const xong = cta(render({ practicedCount: 1240 }));
    expect(xong.className).toContain('bg-success-surface');
    expect(xong.className).not.toContain('bg-brand');
    // Đối chứng dương: đang dở thì vẫn là tông thương hiệu.
    const dangDo = cta(render());
    expect(dangDo.className).toContain('bg-brand');
    expect(dangDo.className).not.toContain('bg-success-surface');
  });

  /**
   * Thứ tự xét trong `ctaClass()`: khoá TRƯỚC đã. Người học từng có gói rồi
   * hết hạn thì dữ liệu vẫn ghi đã luyện hết — đảo thứ tự là nút ra xanh lá
   * trong khi chữ trên nó là "Mở khoá".
   */
  it('môn chưa có gói mà dữ liệu ghi đã luyện hết: nút vẫn XÁM, không xanh', () => {
    const el = cta(render({ hasPackage: false, practicedCount: 1240 }));
    expect(el.textContent?.trim()).toContain('Mở khoá');
    expect(el.className).toContain('bg-neutral-tertiary');
    expect(el.className).not.toContain('bg-success-surface');
  });

  /**
   * Dữ liệu BẨN có thật: ngân hàng bị rút bớt sau khi người học đã làm. Kẹp
   * trần 100% chứ không để thanh vẽ tràn khung.
   */
  it('đã luyện nhiều hơn tổng số câu thì kẹp lại ở 100%', () => {
    expect(host(render({ practicedCount: 2000 })).textContent).toContain('100%');
    expect(host(render({ practicedCount: 2000 })).textContent).not.toContain('161%');
  });

  it('gói chưa có câu nào: KHÔNG vẽ thanh — "0%" sẽ nói sai', () => {
    const fixture = render({ questionCount: 0, practicedCount: 0 });
    expect(bar(fixture)).toBeNull();
    expect(host(fixture).textContent).toContain('Chưa có câu hỏi');
  });

  /**
   * Dòng thông tin đếm CHƯƠNG và BÀI (người dùng đổi 2026-12-16), không còn
   * "chuyên đề · câu". Tổng số câu vẫn còn trong dữ liệu — nó là mẫu số của
   * thanh tiến độ — nhưng KHÔNG được hiện thành chữ nữa.
   */
  it('dòng thông tin đếm chương và bài, không hiện số câu', () => {
    const text = host(render()).textContent ?? '';
    expect(text).toContain('12 chương');
    expect(text).toContain('36 bài');
    expect(text).not.toContain('chuyên đề');
    expect(text).not.toContain('1.240 câu');
  });

  it('số nhóm hàng nghìn bằng dấu chấm, không phụ thuộc ICU của máy chạy', () => {
    expect(host(render({ lessonCount: 1240 })).textContent).toContain('1.240 bài');
  });

  it('thiếu số chương thì mảnh đó biến mất, không in "0 chương"', () => {
    const text = host(render({ chapterCount: 0 })).textContent ?? '';
    expect(text).not.toContain('chương');
    expect(text).toContain('36 bài');
  });

  it('thiếu số bài thì mảnh đó biến mất, không in "0 bài"', () => {
    const text = host(render({ lessonCount: 0 })).textContent ?? '';
    expect(text).not.toContain('bài');
    expect(text).toContain('12 chương');
  });

  describe('môn chưa có gói', () => {
    it('là <button> chứ không phải <a> — liên kết chặn click vẫn mở được bằng đường vòng', () => {
      const fixture = render({ hasPackage: false });
      expect(link(fixture)).toBeNull();
      expect(button(fixture)).not.toBeNull();
    });

    it('bấm vào thì PHÁT lockedClick, thẻ không tự mở hộp thoại', () => {
      const fixture = render({ hasPackage: false });
      let emitted: PracticeCourse | null = null;
      fixture.componentInstance.lockedClick.subscribe((c) => (emitted = c));
      button(fixture)!.click();
      expect(emitted).not.toBeNull();
      expect(host(fixture).querySelector('ol-modal')).toBeNull();
    });

    it('trường hasPackage VẮNG MẶT cũng phải khoá — đoán sai theo hướng mở là cho vào miễn phí', () => {
      const dirty = { ...course() } as Partial<PracticeCourse>;
      delete dirty.hasPackage;
      const fixture = TestBed.createComponent(PracticeCard);
      fixture.componentRef.setInput('course', dirty);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a')).toBeNull();
    });

    it('ba dấu hiệu: ảnh hạ tông, ổ khoá, nút xám ghi "Mở khoá"', () => {
      const fixture = render({ hasPackage: false });
      expect(host(fixture).innerHTML).toContain('brightness-75');
      expect(host(fixture).querySelector('ol-icon[name="lock"]')).not.toBeNull();
      expect(cta(fixture).className).toContain('bg-neutral-tertiary');
      expect(cta(fixture).textContent?.trim()).toContain('Mở khoá');
    });

    it('ổ khoá dùng tên TRẦN — tên có tiền tố bộ kéo theo cả gói icon 30MB', () => {
      const names = iconNames(render({ hasPackage: false }));
      expect(names).toContain('lock');
      expect(names.some((n) => n.startsWith('solar:lock'))).toBe(false);
    });

    it('KHÔNG vẽ thanh tiến độ — môn khoá thì tiến độ không còn nghĩa', () => {
      const fixture = render({ hasPackage: false, practicedCount: 100 });
      expect(bar(fixture)).toBeNull();
      expect(host(fixture).textContent).toContain('Chưa có trong gói');
    });

    it('"chưa có gói" đứng NGAY SAU tên môn trong aria-label, không ở cuối', () => {
      const label = button(render({ hasPackage: false }))!.getAttribute('aria-label') ?? '';
      expect(label).toContain('Tự luyện Giáo dục kinh tế và Pháp luật 12, chưa có gói,');
    });
  });

  describe('ảnh bìa', () => {
    it('không có đường dẫn thì vẽ ô dự phòng trong CÙNG khung tỉ lệ', () => {
      const fixture = render({ thumbnailUrl: null });
      expect(fixture.nativeElement.querySelector('img')).toBeNull();
      expect(fixture.nativeElement.querySelector('ol-aspect-ratio ol-icon')).not.toBeNull();
    });

    it('ảnh 404 (chỉ biết lúc chạy) cũng rơi về ô dự phòng', () => {
      const fixture = render();
      fixture.nativeElement.querySelector('img')!.dispatchEvent(new Event('error'));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('img')).toBeNull();
      expect(fixture.nativeElement.querySelector('ol-aspect-ratio ol-icon')).not.toBeNull();
    });
  });

  /**
   * Thanh tiến độ và số liệu bị `aria-label` của thẻ bọc che hết, nên mọi con
   * số phải được ghép vào chính nhãn đó.
   */
  it('aria-label mang đủ số chương, số bài và phần trăm', () => {
    const label = link(render())!.getAttribute('aria-label') ?? '';
    expect(label).toContain('12 chương');
    expect(label).toContain('36 bài');
    expect(label).toContain('đã luyện 48%');
  });

  /**
   * Hai quyết định HÌNH THỨC của người dùng 2026-12-16. JSDOM không dựng bố
   * cục nên không đo được pixel — gác bằng lớp và bằng THỨ TỰ trong cây DOM,
   * hai thứ duy nhất ở đây nói đúng ý định.
   */
  describe('hàng dưới cùng', () => {
    it('nút GHIM bề ngang nên cả bốn nhãn ra cùng một cỡ', () => {
      const nhan = new Set<string>();
      for (const patch of [
        { practicedCount: 0 }, // "Luyện ngay" — nhãn rộng nhất
        {}, // "Luyện tiếp"
        { practicedCount: 1240 }, // "Luyện lại"
        { hasPackage: false }, // "Mở khoá" — nhãn hẹp nhất
      ] satisfies Partial<PracticeCourse>[]) {
        const el = cta(render(patch));
        nhan.add(el.textContent!.trim());
        expect(el.className).toContain('w-28');
      }
      // Bốn nhãn thật sự khác nhau, nếu không phép kiểm trên là xanh giả.
      expect(nhan.size).toBe(4);
    });

    it('phần trăm đứng TRƯỚC thanh và có bề ngang cố định', () => {
      const fixture = render();
      const pct = [...host(fixture).querySelectorAll('span')].find((el) =>
        el.textContent?.trim().endsWith('%'),
      ) as HTMLElement;
      // `w-10`: thiếu nó thì "7%" và "100%" đẩy thanh bắt đầu ở hai chỗ khác
      // nhau, nhìn dọc danh sách thấy ngay.
      expect(pct.className).toContain('w-10');
      // Cụm tiến độ có CẢ sàn lẫn trần: sàn giữ thanh khỏi co về vài pixel ở
      // thẻ hẹp, trần giữ nó khỏi kéo thành sợi chỉ ở thẻ rộng.
      const cum = pct.parentElement!;
      expect(cum.className).toContain('min-w-24');
      expect(cum.className).toContain('max-w-48');
      expect(pct.compareDocumentPosition(bar(fixture)!) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
  });
});
