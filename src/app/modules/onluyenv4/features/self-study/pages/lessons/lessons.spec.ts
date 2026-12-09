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
});
