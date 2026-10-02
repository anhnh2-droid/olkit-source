import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OlSelect } from '@edmicro/olkit';
import { beforeEach, describe, expect, it } from 'vitest';
import type { TestSubject } from '../../../common/models/subject.types';
import { SubjectListComponent } from './subject-list.component';

const subject = (id: string, name: string, count: number): TestSubject => ({
  id,
  name,
  gradeId: '12',
  count,
  order: 0,
  isAccess: true,
});

const SUBJECTS: TestSubject[] = [
  subject('TOANTHPT', 'Toán', 12),
  subject('LYTHPT', 'Vật lí', 5),
  subject('KTPLTHPT', 'Giáo dục kinh tế và Pháp luật', 3),
];

/**
 * Cột "MÔN HỌC" — hai hình dạng.
 *
 * `list`: mỗi môn là một liên kết thật (Tab tới được, mở tab mới được), tên đầy
 * đủ nằm trong `title` vì `ol-sidebar-item` cắt một dòng. `select`: chọn môn
 * khác thì phát `subjectChange`, chọn lại môn đang mở thì KHÔNG phát.
 */
describe('SubjectListComponent', () => {
  let fixture: ComponentFixture<SubjectListComponent>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubjectListComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(SubjectListComponent);
    fixture.componentRef.setInput('subjects', SUBJECTS);
    fixture.componentRef.setInput('activeId', 'LYTHPT');
  });

  it('đối chứng dương: dạng list vẽ mỗi môn một mục kèm số đề', () => {
    fixture.detectChanges();

    const items = el().querySelectorAll('nav ol-sidebar-item');
    expect(items.length).toBe(3);
    expect(items[0].textContent).toContain('Toán');
    expect(items[0].textContent).toContain('12');
    expect(el().querySelector('ol-select')).toBeNull();
  });

  it('mỗi môn là liên kết tới trang đề của môn đó', () => {
    fixture.detectChanges();

    const links = Array.from(el().querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual([
      '/onluyenv4/self-study/tests/TOANTHPT',
      '/onluyenv4/self-study/tests/LYTHPT',
      '/onluyenv4/self-study/tests/KTPLTHPT',
    ]);
  });

  it('chỉ môn trùng activeId được đánh dấu đang mở', () => {
    fixture.detectChanges();

    const links = el().querySelectorAll('nav a');
    expect(links[1].classList.contains('active')).toBe(true);
    expect(links[0].classList.contains('active')).toBe(false);
    expect(links[2].classList.contains('active')).toBe(false);
  });

  it('tên đầy đủ nằm trong title để rê chuột đọc được tên bị cắt', () => {
    fixture.detectChanges();

    const items = el().querySelectorAll('nav ol-sidebar-item');
    expect(items[2].getAttribute('title')).toBe('Giáo dục kinh tế và Pháp luật');
  });

  it('dạng select: nhãn tuỳ chọn gồm tên và số đề, không vẽ cột list', () => {
    fixture.componentRef.setInput('layout', 'select');
    fixture.detectChanges();

    expect(el().querySelector('nav')).toBeNull();
    const select = fixture.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
    expect(select.options().map((o) => o.label)).toEqual([
      'Toán (12)',
      'Vật lí (5)',
      'Giáo dục kinh tế và Pháp luật (3)',
    ]);
    expect(select.value()).toBe('LYTHPT');
  });

  it('dạng select: chọn môn khác thì phát, chọn lại môn đang mở thì không', () => {
    fixture.componentRef.setInput('layout', 'select');
    fixture.detectChanges();

    const emitted: string[] = [];
    fixture.componentInstance.subjectChange.subscribe((id) => emitted.push(id));

    const select = fixture.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
    // `value` là `model()` — `.set()` phát `valueChange`, đúng đường người dùng chọn.
    select.value.set('LYTHPT');
    select.value.set('TOANTHPT');

    expect(emitted).toEqual(['TOANTHPT']);
  });
});
