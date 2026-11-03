import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  AI_TOOL_GROUPS,
  CLASS_ACTIVITIES,
  RESOURCE_CATEGORIES,
} from '../../../../../core/data/home-teacher-data';
import type { AiToolGroupView } from '../ai-tool-groups/ai-tool-groups';
import type { ClassActivityView } from '../class-activities/class-activities';
import type { ResourceCategoryView } from '../resource-grid/resource-grid';
import { TeacherTabs } from './teacher-tabs';

const CATEGORIES: ResourceCategoryView[] = RESOURCE_CATEGORIES.map((item) => ({
  ...item,
  route: '/onluyenv4/material-builder',
}));
const AI_GROUPS: AiToolGroupView[] = AI_TOOL_GROUPS.map((group) => ({
  ...group,
  route: '/onluyenv4/material-builder',
}));
const ACTIVITIES: ClassActivityView[] = CLASS_ACTIVITIES.map((item) => ({
  ...item,
  route: '/onluyenv4/homeroom',
}));

describe('TeacherTabs', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [TeacherTabs],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeacherTabs);
    fixture.componentRef.setInput('categories', CATEGORIES);
    fixture.componentRef.setInput('aiGroups', AI_GROUPS);
    fixture.componentRef.setInput('activities', ACTIVITIES);
    fixture.detectChanges();
    return fixture;
  }

  function tabButton(fixture: { nativeElement: HTMLElement }, label: string): HTMLElement | null {
    const found = [...fixture.nativeElement.querySelectorAll('[role="tab"]')].find((el: Element) =>
      el.textContent?.includes(label),
    );
    return (found ?? null) as HTMLElement | null;
  }

  it('mặc định mở tab 1 với đủ 9 loại học liệu', async () => {
    const fixture = await setup();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="resource-title"]').length).toBe(9);
  });

  it('bấm tab “Trợ lý AI” thì đổi nội dung sang 3 nhóm công cụ', async () => {
    const fixture = await setup();
    tabButton(fixture, 'Trợ lý AI')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="ai-group-title"]').length).toBe(3);
    expect(fixture.nativeElement.querySelector('[data-testid="resource-title"]')).toBeNull();
  });

  it('tab thứ hai giữ cùng lưới với tab đầu cho v1', async () => {
    const fixture = await setup();
    tabButton(fixture, 'Bài giảng số')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="resource-title"]').length).toBe(9);
  });

  it('bấm tab “Hoạt động lớp” thì đổi nội dung sang 4 hoạt động', async () => {
    const fixture = await setup();
    tabButton(fixture, 'Hoạt động lớp')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="activity-title"]').length).toBe(4);
  });
});
