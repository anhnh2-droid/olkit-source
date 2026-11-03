import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AI_TOOL_GROUPS } from '../../../../../core/data/home-teacher-data';
import { AiToolGroups, type AiToolGroupView, type AiToolView } from './ai-tool-groups';

const GROUPS: AiToolGroupView[] = AI_TOOL_GROUPS.map((group) => ({
  ...group,
  route: '/onluyenv4/material-builder',
}));

describe('AiToolGroups', () => {
  async function setup(groups: AiToolGroupView[] = GROUPS) {
    await TestBed.configureTestingModule({
      imports: [AiToolGroups],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(AiToolGroups);
    fixture.componentRef.setInput('groups', groups);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: vẽ đủ 3 nhóm, mỗi nhóm có công cụ riêng', async () => {
    const fixture = await setup();
    const titles = fixture.nativeElement.querySelectorAll('[data-testid="ai-group-title"]');
    expect(titles.length).toBe(3);
    expect(titles[0].textContent).toContain('Soạn bài dạy');
    expect(titles[1].textContent).toContain('Kiểm tra, đánh giá');
    expect(titles[2].textContent).toContain('Báo cáo, quản lí lớp');
    const tools = fixture.nativeElement.querySelectorAll('[data-testid="ai-tool-title"]');
    expect(tools.length).toBe(15);
  });

  it('nhóm không có công cụ thì ẩn hẳn', async () => {
    const fixture = await setup([
      { id: 'empty', title: 'Nhóm trống', tools: [], route: '/onluyenv4/reports' },
      ...GROUPS,
    ]);
    const titles = [
      ...fixture.nativeElement.querySelectorAll('[data-testid="ai-group-title"]'),
    ].map((el: Element) => el.textContent?.trim());
    expect(titles).not.toContain('Nhóm trống');
    expect(titles.length).toBe(3);
  });

  it('bấm công cụ phát công cụ đó kèm đích của nhóm', async () => {
    const fixture = await setup();
    const emitted: AiToolView[] = [];
    fixture.componentInstance.selectTool.subscribe((tool) => emitted.push(tool));
    const hosts = fixture.nativeElement.querySelectorAll('ol-button');
    hosts[0].querySelector('button')?.click();
    fixture.detectChanges();
    expect(emitted[0]?.id).toBe('lesson-plan');
    expect(emitted[0]?.route).toBe('/onluyenv4/material-builder');
  });
});
