import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { OlTabs } from '@edmicro/olkit/tabs';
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

  /** Ô chọn của instance hẹp — lib vẽ `<select aria-label="Chọn tab">`. */
  function mobileSelect(fixture: { nativeElement: HTMLElement }): HTMLSelectElement | null {
    return fixture.nativeElement.querySelector('select[aria-label="Chọn tab"]');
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

  it('ô chọn ở hẹp hiện đủ 4 nhãn, không còn khái niệm tab bị cắt', async () => {
    const fixture = await setup();
    const select = mobileSelect(fixture);
    expect(select).not.toBeNull();
    const labels = [...(select?.querySelectorAll('option') ?? [])].map((el) =>
      el.textContent?.trim(),
    );
    expect(labels).toEqual(['Học liệu số', 'Bài giảng số', 'Trợ lý AI', 'Hoạt động lớp']);
  });

  it('đổi ô chọn thì đổi nội dung sang 3 nhóm công cụ', async () => {
    const fixture = await setup();
    const select = mobileSelect(fixture);
    expect(select).not.toBeNull();
    select!.value = '2';
    select!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[data-testid="ai-group-title"]').length).toBe(3);
    expect(fixture.nativeElement.querySelector('[data-testid="resource-title"]')).toBeNull();
  });

  it('2 instance dùng chung trạng thái: bấm tab ở hàng rộng thì instance hẹp đổi theo', async () => {
    const fixture = await setup();
    tabButton(fixture, 'Trợ lý AI')?.click();
    fixture.detectChanges();
    // Cả hai instance ol-tabs (rộng + hẹp) đều trỏ cùng signal activeIndex
    // nên currentIndex() của chúng phải bằng nhau sau khi đổi tab.
    // (Không assert select.value: jsdom không phản ánh ngModel của lib vào
    // DOM select — xem ghi chú trong spec §6; QE kiểm hiển thị thật ở 390.)
    const tabs = fixture.debugElement
      .queryAll(By.directive(OlTabs))
      .map((d) => d.componentInstance as OlTabs);
    expect(tabs.length).toBe(2);
    expect(tabs.map((t) => t.currentIndex())).toEqual([2, 2]);
    expect(fixture.nativeElement.querySelectorAll('[data-testid="ai-group-title"]').length).toBe(3);
  });

  it('ngưỡng đổi instance đo theo bề ngang hàng tab: div bọc là @container, ngưỡng @[510px]', async () => {
    const fixture = await setup();
    // Div bọc 2 instance phải là @container (đo hàng tab, không đo khối trang —
    // khối trang 906px mà hàng tab chỉ 490px ở viewport 1240, tab 4 bị cắt 15px).
    const wrapper = fixture.nativeElement.querySelector(
      '[data-testid="teacher-tabs"] > div',
    ) as HTMLElement;
    expect(wrapper.classList.contains('@container')).toBe(true);
    const tabs = fixture.debugElement.queryAll(By.directive(OlTabs));
    expect(tabs.length).toBe(2);
    expect(tabs[0].nativeElement.classList.contains('@[510px]:block')).toBe(true);
    expect(tabs[1].nativeElement.classList.contains('@[510px]:hidden')).toBe(true);
  });
});
