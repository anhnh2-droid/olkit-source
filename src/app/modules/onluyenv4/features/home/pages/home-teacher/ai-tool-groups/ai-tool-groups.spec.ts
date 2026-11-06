import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AI_TOOL_GROUPS } from '../../../../../core/data/home-teacher-data';
import { AiToolGroups, type AiToolGroupView, type AiToolView } from './ai-tool-groups';

const GROUPS: AiToolGroupView[] = AI_TOOL_GROUPS.map((group) => ({
  ...group,
  route: '/onluyenv4/material-builder',
}));

/**
 * Bảng icon ĐỀ XUẤT cho 15 công cụ (spec §3, chờ user chốt) — chỉ 5 tên dạng
 * snake_case đã dùng sẵn trong module, 10 tên còn lại trước đây dùng ở dạng
 * `solar:...`; tất cả đã đăng ký qua `provideOlIcons`.
 */
const EXPECTED_ICONS: Record<string, string> = {
  'lesson-plan': 'solar_clipboard_list_bold_duotone',
  'mind-map': 'solar_graph_new_bold_duotone',
  'lesson-opener': 'solar_lightbulb_bold_duotone',
  'make-image': 'solar_magic_stick_3_bold_duotone',
  'text-to-audio': 'solar_chat_round_bold_duotone',
  'game-script': 'solar_magic_wand_2_bold_duotone',
  'make-test': 'solar_clipboard_check_bold_duotone',
  discussion: 'solar_chat_round_dots_linear',
  'grade-essay': 'solar_clipboard_text_bold_duotone',
  ocr: 'solar_eye_bold',
  explain: 'solar_question_circle_bold_duotone',
  'find-literature': 'solar_book_2_bold_duotone',
  'weekly-report': 'solar_calendar_mark_bold_duotone',
  'student-comment': 'solar_notes_linear',
  'track-progress': 'solar_chart_2_bold_duotone',
};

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

  it('tiêu đề nhóm kèm số lượng đếm từ danh sách thật (6/6/3)', async () => {
    const fixture = await setup();
    const titles = [
      ...fixture.nativeElement.querySelectorAll('[data-testid="ai-group-title"]'),
    ].map((el: Element) => el.textContent?.trim());
    expect(titles).toEqual(['Soạn bài dạy 6', 'Kiểm tra, đánh giá 6', 'Báo cáo, quản lí lớp 3']);
  });

  it('lưới nhóm AI: 1 cột dưới 720px, 2 cột từ 720px, 3 cột từ 1100px bề ngang khối', async () => {
    const fixture = await setup();
    const grid = fixture.nativeElement.querySelector('[class*="@container"] > .grid');
    expect(grid.className).toContain('@[720px]:grid-cols-2');
    expect(grid.className).toContain('@[1100px]:grid-cols-3');
    expect(grid.className).not.toContain('@[560px]:grid-cols-2');
  });

  it('7 tên công cụ rút gọn đúng bảng mới ở spec §3 (chờ user chốt)', async () => {
    const tools = AI_TOOL_GROUPS.flatMap((group) => group.tools);
    const byId = new Map(tools.map((tool) => [tool.id, tool.title]));
    expect(byId.get('lesson-plan')).toBe('Kế hoạch bài dạy');
    expect(byId.get('text-to-audio')).toBe('Đọc văn bản');
    expect(byId.get('game-script')).toBe('Kịch bản trò chơi');
    expect(byId.get('discussion')).toBe('Câu hỏi thảo luận');
    expect(byId.get('explain')).toBe('Giải nghĩa');
    expect(byId.get('find-literature')).toBe('Tác phẩm văn học');
    expect(byId.get('student-comment')).toBe('Nhận xét học sinh');
    // Cắt hay không chỉ đo bằng trình duyệt thật (jsdom không có layout nên
    // scrollWidth/clientWidth đều 0) — QE đo: 1440/390/768/1920 đều đủ 15 tên.
  });

  it('mỗi hàng render đúng ol-item với một ô icon-square brand', async () => {
    const fixture = await setup();
    const items = fixture.nativeElement.querySelectorAll('ol-item');
    expect(items.length).toBe(15);
    const shapes = fixture.nativeElement.querySelectorAll('ol-icon-shape');
    expect(shapes.length).toBe(15);
    for (const shape of shapes) {
      expect(shape.getAttribute('type')).toBe('square');
      expect(shape.getAttribute('color')).toBe('brand');
      expect(shape.getAttribute('size')).toBe('base');
    }
  });

  it('mọi công cụ đều có icon đúng bảng đề xuất ở spec §3', async () => {
    const tools = AI_TOOL_GROUPS.flatMap((group) => group.tools);
    expect(tools.length).toBe(15);
    for (const tool of tools) {
      expect(tool.icon).toBe(EXPECTED_ICONS[tool.id]);
    }
  });
});
