import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { COURSE_ITEMS } from '../../../../core/data/courses-data';
import { PRACTICE_COURSES } from '../../../../core/data/practice-data';
import { TEST_SUBJECTS } from '../../../../core/data/subjects-data';
import { ProfileStore } from '../../../../core/services/profile.store';
import { Practice } from './practice';

describe('Practice', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Practice],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(Practice);
    fixture.detectChanges();
    return fixture;
  }

  const cards = (fixture: ReturnType<typeof render>) =>
    [...fixture.nativeElement.querySelectorAll('app-practice-card')] as HTMLElement[];

  it('đối chứng dương: mỗi môn đúng MỘT thẻ, không hơn', () => {
    expect(cards(render()).length).toBe(TEST_SUBJECTS.length);
    const subjects = PRACTICE_COURSES.map((c) => c.subjectId);
    expect(new Set(subjects).size).toBe(subjects.length);
  });

  it('thẻ xếp theo đúng thứ tự môn của nhóm Tự học', () => {
    const names = cards(render()).map((el) => el.querySelector('h3')?.textContent?.trim());
    expect(names).toEqual(TEST_SUBJECTS.map((s) => `${s.name} 12`));
  });

  /**
   * Ba màn con của nhóm Tự học đọc CHUNG quyền của người học. Lệch nhau thì
   * người học tưởng gói của mình mở được môn này mà không mở được môn kia.
   */
  it('môn khoá trùng đúng với màn Bài giảng và cột môn màn Kiểm tra', () => {
    const lockedHere = PRACTICE_COURSES.filter((c) => !c.hasPackage)
      .map((c) => c.subjectId)
      .sort();
    const lockedLessons = COURSE_ITEMS.filter((c) => !c.hasPackage)
      .map((c) => c.subjectId)
      .sort();
    const lockedTests = TEST_SUBJECTS.filter((s) => !s.isAccess)
      .map((s) => s.id)
      .sort();
    expect(lockedHere).toEqual(lockedLessons);
    expect(lockedHere).toEqual(lockedTests);
  });

  /**
   * Dòng thông tin trên thẻ đếm chương và BÀI. Số bài phải lấy từ cùng cây
   * chương trình với màn Bài giảng — lệch nhau thì người học tưởng phần luyện
   * tập thiếu bài so với phần bài giảng của chính môn đó.
   */
  it('số bài của mỗi môn TRÙNG số bài của khoá học cùng môn ở màn Bài giảng', () => {
    const baiGiang = new Map(COURSE_ITEMS.map((c) => [c.id, c.lessonCount]));
    for (const course of PRACTICE_COURSES) {
      expect(baiGiang.get(course.id), course.name).toBe(course.lessonCount);
    }
  });

  it('đầu trang hiện tiêu đề màn và khối lớp hiện tại của người dùng', () => {
    const hero = render().nativeElement.querySelector('app-practice-hero') as HTMLElement;
    expect(hero.querySelector('h1')?.textContent).toContain('Tự luyện');
    expect(hero.textContent).toContain(TestBed.inject(ProfileStore).user().classLabel);
  });

  it('đổi lớp ở hồ sơ thì nhãn khối lớp đổi theo', () => {
    const fixture = render();
    TestBed.inject(ProfileStore).setClass('Lớp 11');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-practice-hero')?.textContent).toContain(
      'Lớp 11',
    );
  });

  it('KHÔNG dùng app-page-header — màn tự vẽ đầu trang', () => {
    expect(render().nativeElement.querySelector('app-page-header')).toBeNull();
  });

  /**
   * Thẻ ở đây NẰM NGANG nên lưới tối đa 2 cột; màn Bài giảng (thẻ dọc) là
   * 2 → 3 cột. Đây là phần "thiết kế phải khác" của yêu cầu 2026-12-16.
   */
  it('lưới 1 → 2 cột, KHÁC lưới 2 → 3 cột của màn Bài giảng', () => {
    const grid = render().nativeElement.querySelector(
      'ul[aria-label="Tự luyện theo môn"]',
    ) as HTMLElement;
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('grid-cols-2');
    expect(grid.className).not.toContain('grid-cols-3');
  });

  it('mọi môn đều có ảnh bìa riêng, không môn nào dùng chung ảnh', () => {
    const thumbs = PRACTICE_COURSES.map((c) => c.thumbnailUrl);
    expect(thumbs.every((t) => !!t)).toBe(true);
    expect(new Set(thumbs).size).toBe(thumbs.length);
  });

  /** Màn giữ MỘT hộp thông báo dùng chung — xem chú thích lớp `Practice`. */
  describe('hộp thông báo môn chưa có gói', () => {
    const modal = (fixture: ReturnType<typeof render>) =>
      fixture.nativeElement.querySelector('app-practice-locked-modal') as HTMLElement;

    /** Thẻ của môn chưa có gói — nhánh <button>, môn có gói là <a>. */
    const lockedCards = (fixture: ReturnType<typeof render>) =>
      cards(fixture).filter((el) => el.querySelector('button'));

    it('MỘT hộp cho cả danh sách, không phải mỗi thẻ một hộp', () => {
      const fixture = render();
      expect(fixture.nativeElement.querySelectorAll('app-practice-locked-modal').length).toBe(1);
      expect(lockedCards(fixture).length).toBeGreaterThan(1);
    });

    it('bấm thẻ khoá thì hộp gọi đúng tên môn vừa bấm', () => {
      const fixture = render();
      const card = lockedCards(fixture)[0];
      const name = card.querySelector('h3')?.textContent?.trim();
      card.querySelector('button')!.click();
      fixture.detectChanges();
      expect(modal(fixture).textContent).toContain(name);
    });

    it('đóng hộp rồi bấm lại thẻ khác thì hộp mở lại với tên mới', () => {
      const fixture = render();
      const [first, second] = lockedCards(fixture);
      first.querySelector('button')!.click();
      fixture.detectChanges();
      const close = [...document.body.querySelectorAll('button')].find((b) =>
        b.textContent?.includes('Đóng'),
      ) as HTMLButtonElement;
      close.click();
      fixture.detectChanges();
      second.querySelector('button')!.click();
      fixture.detectChanges();
      expect(modal(fixture).textContent).toContain(second.querySelector('h3')?.textContent?.trim());
    });
  });
});
