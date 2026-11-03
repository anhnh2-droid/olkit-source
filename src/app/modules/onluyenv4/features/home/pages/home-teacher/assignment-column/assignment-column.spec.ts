import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ASSIGNMENTS, ASSIGNMENT_CREATIONS } from '../../../../../core/data/home-teacher-data';
import {
  AssignmentColumn,
  assignmentDueLabel,
  type AssignmentCreationView,
  type TeacherAssignmentView,
} from './assignment-column';

const CREATIONS: AssignmentCreationView[] = ASSIGNMENT_CREATIONS.map((item) => ({
  ...item,
  route: '/onluyenv4/assessments',
}));
const ASSIGNMENT_LIST: TeacherAssignmentView[] = ASSIGNMENTS.map((item) => ({
  ...item,
  route: '/onluyenv4/homeroom/assignments',
}));

describe('AssignmentColumn', () => {
  async function setup(
    creations: AssignmentCreationView[] = CREATIONS,
    assignments: TeacherAssignmentView[] = ASSIGNMENT_LIST,
  ) {
    await TestBed.configureTestingModule({
      imports: [AssignmentColumn],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(AssignmentColumn);
    fixture.componentRef.setInput('creations', creations);
    fixture.componentRef.setInput('assignments', assignments);
    fixture.detectChanges();
    return fixture;
  }

  function cards(fixture: { nativeElement: HTMLElement }): HTMLElement[] {
    return [
      ...fixture.nativeElement.querySelectorAll('[data-testid="assignment-card"]'),
    ] as HTMLElement[];
  }

  function innerButton(host: Element): HTMLElement | null {
    return host.querySelector('button');
  }

  it('đối chứng dương: 4 hàng tạo mới + 4 thẻ bài tập với tỉ lệ %', async () => {
    const fixture = await setup();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="creation-row"]').length).toBe(4);
    expect(cards(fixture).length).toBe(4);
    expect(cards(fixture)[0].textContent).toContain('40% đã nộp');
    expect(cards(fixture)[0].textContent).toContain('12A - Toán');
  });

  it('hàng tạo mới: nguồn cách nhãn một khoảng, không dính liền', async () => {
    const fixture = await setup();
    const row = fixture.nativeElement.querySelector('[data-testid="creation-row"]');
    expect(row?.querySelector('span.ml-2')?.textContent).toContain(CREATIONS[0].source);
  });

  it('bài quá hạn hiện “Quá hạn”, giữ thanh tiến trình, ẩn nút nhắc nhở', async () => {
    const fixture = await setup();
    const overdue = cards(fixture).find((card) => card.textContent?.includes('Mệnh đề và tập hợp'));
    expect(overdue?.querySelector('[data-testid="assignment-overdue"]')).not.toBeNull();
    expect(overdue?.querySelector('ol-progress')).not.toBeNull();
    expect(overdue?.textContent).not.toContain('Nhắc nhở');
    const open = cards(fixture)[0];
    expect(open.textContent).toContain('Nhắc nhở');
    expect(open.querySelector('[data-testid="assignment-overdue"]')).toBeNull();
  });

  it('bấm “Nhắc nhở” phát đúng bài chưa quá hạn', async () => {
    const fixture = await setup();
    const emitted: TeacherAssignmentView[] = [];
    fixture.componentInstance.remind.subscribe((item) => emitted.push(item));
    const remindHost = [...cards(fixture)[0].querySelectorAll('ol-button')].find((host: Element) =>
      host.textContent?.includes('Nhắc nhở'),
    );
    innerButton(remindHost as Element)?.click();
    fixture.detectChanges();
    expect(emitted[0]?.id).toBe('a1');
  });

  it('bấm “Xem thêm” phát viewAll', async () => {
    const fixture = await setup();
    let seen = 0;
    fixture.componentInstance.viewAll.subscribe(() => seen++);
    const hosts = fixture.nativeElement.querySelectorAll('ol-button');
    innerButton(hosts[hosts.length - 1])?.click();
    fixture.detectChanges();
    expect(seen).toBe(1);
  });

  it('không có bài tập thì vẽ trạng thái rỗng nhưng vẫn giữ 4 hàng tạo mới', async () => {
    const fixture = await setup(CREATIONS, []);
    expect(cards(fixture).length).toBe(0);
    expect(fixture.nativeElement.querySelector('ol-empty')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="creation-row"]').length).toBe(4);
  });

  it('nhãn hạn chỉ lấy ngày/tháng từ epoch giây', () => {
    expect(assignmentDueLabel(Math.floor(new Date(2026, 10, 3).getTime() / 1000))).toBe('03/11');
  });
});
