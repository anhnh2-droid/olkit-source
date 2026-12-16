import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { COURSE_ITEMS } from '../../../../core/data/courses-data';
import { TEST_SUBJECTS } from '../../../../core/data/subjects-data';
import { ProfileStore } from '../../../../core/services/profile.store';
import { Lessons } from './lessons';

describe('Lessons', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Lessons],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(Lessons);
    fixture.detectChanges();
    return fixture;
  }

  const cards = (fixture: ReturnType<typeof render>) =>
    [...fixture.nativeElement.querySelectorAll('app-course-card')] as HTMLElement[];

  it('đối chứng dương: mỗi môn đúng MỘT thẻ, không hơn', () => {
    expect(cards(render()).length).toBe(TEST_SUBJECTS.length);
    const subjects = COURSE_ITEMS.map((c) => c.subjectId);
    expect(new Set(subjects).size).toBe(subjects.length);
  });

  it('thẻ xếp theo đúng thứ tự môn của nhóm Tự học', () => {
    const names = cards(render()).map((el) => el.querySelector('h3')?.textContent?.trim());
    expect(names).toEqual(TEST_SUBJECTS.map((s) => `${s.name} 12`));
  });

  it('KHÔNG còn tiêu đề nhóm theo môn — mỗi nhóm một thẻ thì tiêu đề to hơn nội dung', () => {
    expect(render().nativeElement.querySelectorAll('section > h2').length).toBe(0);
  });

  it('đầu trang hiện tiêu đề và khối lớp hiện tại của người dùng', () => {
    const hero = render().nativeElement.querySelector('app-lessons-hero') as HTMLElement;
    expect(hero.querySelector('h1')?.textContent).toContain('Bài giảng');
    expect(hero.textContent).toContain(TestBed.inject(ProfileStore).user().classLabel);
  });

  it('đổi lớp ở hồ sơ thì nhãn khối lớp đổi theo', () => {
    const fixture = render();
    TestBed.inject(ProfileStore).setClass('Lớp 11');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-lessons-hero')?.textContent).toContain(
      'Lớp 11',
    );
  });

  it('KHÔNG dùng app-page-header — đầu trang dùng chung còn hai màn báo cáo xài', () => {
    expect(render().nativeElement.querySelector('app-page-header')).toBeNull();
  });

  it('lưới tối đa 3 cột — thẻ 4 cột quá hẹp cho cụm sao và nút Vào học', () => {
    const grid = render().nativeElement.querySelector('ul') as HTMLElement;
    expect(grid.className).toContain('grid-cols-2');
    expect(grid.className).toContain('grid-cols-3');
    expect(grid.className).not.toContain('grid-cols-4');
  });

  it('mọi khoá đều có ảnh bìa riêng, không khoá nào dùng chung ảnh', () => {
    const thumbs = COURSE_ITEMS.map((c) => c.thumbnailUrl);
    expect(thumbs.every((t) => !!t)).toBe(true);
    expect(new Set(thumbs).size).toBe(thumbs.length);
  });

  /**
   * Khoá chưa có gói (quyết 2026-12-15, người dùng) — màn giữ MỘT hộp thông
   * báo dùng chung cho cả lưới, xem chú thích lớp `Lessons`.
   */
  describe('hộp thông báo khoá chưa có gói', () => {
    const modal = (fixture: ReturnType<typeof render>) =>
      fixture.nativeElement.querySelector('app-course-locked-modal') as HTMLElement;

    /** Bấm nút "Đóng" trong hộp. */
    const dong = (fixture: ReturnType<typeof render>) =>
      (
        [...modal(fixture).querySelectorAll('button')].find((b) =>
          b.textContent?.includes('Đóng'),
        ) as HTMLButtonElement
      ).click();
    /** Thẻ của khoá chưa có gói — nhánh <button>, khoá có gói là <a>. */
    const lockedCards = (fixture: ReturnType<typeof render>) =>
      [...fixture.nativeElement.querySelectorAll('app-course-card button')] as HTMLElement[];

    it('đối chứng dương: dữ liệu mẫu có cả khoá mở lẫn khoá chưa có gói', () => {
      const locked = COURSE_ITEMS.filter((c) => !c.hasPackage);
      expect(locked.length).toBeGreaterThan(0);
      expect(locked.length).toBeLessThan(COURSE_ITEMS.length);
    });

    it('khoá chưa có gói VẪN hiện trong lưới, đúng thứ tự môn — không lọc, không dồn cuối', () => {
      const names = cards(render()).map((el) => el.querySelector('h3')?.textContent?.trim());
      expect(names).toEqual(COURSE_ITEMS.map((c) => c.name));
      expect(lockedCards(render()).length).toBe(COURSE_ITEMS.filter((c) => !c.hasPackage).length);
    });

    it('MỘT hộp cho cả lưới, không phải mỗi thẻ một hộp', () => {
      expect(render().nativeElement.querySelectorAll('app-course-locked-modal').length).toBe(1);
    });

    it('chưa bấm gì thì hộp đóng', () => {
      expect(render().nativeElement.querySelector('[role="dialog"]')).toBeNull();
    });

    it('bấm thẻ chưa có gói thì hộp mở và gọi đúng tên khoá', () => {
      const fixture = render();
      const first = COURSE_ITEMS.find((c) => !c.hasPackage)!;
      lockedCards(fixture)[0].click();
      fixture.detectChanges();
      expect(modal(fixture).querySelector('[role="dialog"]')).not.toBeNull();
      expect(modal(fixture).textContent).toContain(first.name);
    });

    /**
     * `ol-modal` đóng theo nhiều lối (nút Đóng, nút X, Esc, bấm ra ngoài) và
     * lối nào cũng chỉ đẩy `false` ngược lên. Đóng xong phải mở lại được —
     * ca này chặn kiểu lỗi "hai nguồn sự thật": hộp đóng rồi mà cờ vẫn bật
     * thì lần bấm sau không mở nữa.
     */
    it('đóng hộp rồi bấm thẻ khác thì hộp mở lại với tên khoá mới', () => {
      const fixture = render();
      const locked = COURSE_ITEMS.filter((c) => !c.hasPackage);
      lockedCards(fixture)[0].click();
      fixture.detectChanges();

      dong(fixture);
      fixture.detectChanges();
      expect(modal(fixture).querySelector('[role="dialog"]')).toBeNull();

      lockedCards(fixture)[1].click();
      fixture.detectChanges();
      expect(modal(fixture).textContent).toContain(locked[1].name);
      expect(modal(fixture).textContent).not.toContain(locked[0].name);
    });

    it('thẻ khoá ĐÃ có gói vẫn là liên kết, không mở hộp', () => {
      const fixture = render();
      const open = fixture.nativeElement.querySelector('app-course-card a') as HTMLAnchorElement;
      expect(open.getAttribute('href')).toBe('/onluyenv4/self-study/lessons/course-detail');
      expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    });
  });
});
