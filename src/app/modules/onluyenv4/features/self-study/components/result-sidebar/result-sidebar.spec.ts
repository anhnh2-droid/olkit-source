import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ResultSidebar, type ResultSidebarModel } from './result-sidebar';

const MODEL: ResultSidebarModel = {
  score10: '8.0',
  sections: [
    { id: 's1', name: 'Phần 1', correct: 20, total: 22, earnedPoints: 40, totalPoints: 44 },
    { id: 's2', name: 'Phần 2', correct: 1, total: 2, earnedPoints: 3, totalPoints: 4 },
  ],
  stats: [
    { label: 'Số câu đúng', value: '21' },
    { label: 'Số câu sai', value: '2' },
    { label: 'Số câu bỏ qua', value: '1' },
    { label: 'Thời gian', value: '41 phút' },
    { label: 'Tốc độ', value: '0.6 câu/phút' },
    { label: 'Độ chính xác', value: '88%' },
  ],
  grids: [
    {
      id: 's1',
      name: 'Phần 1',
      cells: [
        { stepId: 't~0', number: 1, status: 'correct' },
        { stepId: 't~1', number: 2, status: 'wrong', saved: true },
        { stepId: 't~2', number: 3, status: 'unanswered' },
      ],
    },
    {
      id: 's2',
      name: 'Phần 2',
      cells: [
        { stepId: 't~22', number: 23, status: 'correct' },
        { stepId: 't~23', number: 24, status: 'wrong' },
      ],
    },
  ],
};

/** Đề 1 phần (2026-11-26): chỉ 1 section, 3 câu. */
const SINGLE_SECTION_MODEL: ResultSidebarModel = {
  score10: '5.0',
  sections: [{ id: 's1', name: 'Phần 1', correct: 2, total: 3, earnedPoints: 4, totalPoints: 6 }],
  stats: [
    { label: 'Số câu đúng', value: '2' },
    { label: 'Số câu sai', value: '1' },
    { label: 'Số câu bỏ qua', value: '0' },
    { label: 'Thời gian', value: '5 phút' },
    { label: 'Tốc độ', value: '0.6 câu/phút' },
    { label: 'Độ chính xác', value: '67%' },
  ],
  grids: [
    {
      id: 's1',
      name: 'Phần 1',
      cells: [
        { stepId: 't~0', number: 1, status: 'correct' },
        { stepId: 't~1', number: 2, status: 'wrong' },
        { stepId: 't~2', number: 3, status: 'correct' },
      ],
    },
  ],
};

/** Điểm theo phần (2026-12-04): 12 MCQ đúng Phần 1 → 24/44; TF đúng 2/4 ý
 * Phần 2 → 1/4 (câu vẫn tính sai); TF đúng 1/4 ý Phần 3 → 0,5/2. */
const POINTS_MODEL: ResultSidebarModel = {
  score10: '5.2',
  sections: [
    { id: 's1', name: 'Phần 1', correct: 12, total: 22, earnedPoints: 24, totalPoints: 44 },
    { id: 's2', name: 'Phần 2', correct: 0, total: 2, earnedPoints: 1, totalPoints: 4 },
    { id: 's3', name: 'Phần 3', correct: 0, total: 1, earnedPoints: 0.5, totalPoints: 2 },
  ],
  stats: [
    { label: 'Số câu đúng', value: '12' },
    { label: 'Số câu sai', value: '2' },
    { label: 'Số câu bỏ qua', value: '10' },
    { label: 'Thời gian', value: '41 phút' },
    { label: 'Tốc độ', value: '0.6 câu/phút' },
    { label: 'Độ chính xác', value: '50%' },
  ],
  grids: [
    {
      id: 's1',
      name: 'Phần 1',
      cells: [{ stepId: 't~0', number: 1, status: 'correct' }],
    },
    {
      id: 's2',
      name: 'Phần 2',
      cells: [{ stepId: 't~22', number: 23, status: 'wrong' }],
    },
    {
      id: 's3',
      name: 'Phần 3',
      cells: [{ stepId: 't~23', number: 24, status: 'wrong' }],
    },
  ],
};

describe('ResultSidebar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ResultSidebar],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(model: ResultSidebarModel = MODEL, currentStepId = '') {
    const fixture = TestBed.createComponent(ResultSidebar);
    fixture.componentRef.setInput('model', model);
    fixture.componentRef.setInput('currentStepId', currentStepId);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: thẻ trắng, điểm lớn căn giữa, điểm đạt được / tổng điểm phần cùng hàng tên phần, thống kê, lưới 2 phần — KHÔNG legend, KHÔNG link in (Stitch SC06)', () => {
    const el: HTMLElement = render().nativeElement;
    const aside = el.querySelector('aside') as HTMLElement;
    expect(aside.className).toContain('bg-neutral-primary');
    expect(el.textContent).toContain('8.0');
    expect(el.textContent).toContain('/ 10');
    // Điểm tổng nổi bật: số điểm text-5xl (trước đây text-4xl), "/ 10" nhỏ hơn.
    const bigScore = el.querySelector('.text-5xl') as HTMLElement;
    expect(bigScore).not.toBeNull();
    expect(bigScore.textContent).toContain('8.0');
    // BỎ block "Điểm theo phần" riêng (2026-11-25): điểm đạt được / tổng
    // điểm phần chuyển xuống cùng hàng tên phần trong lưới câu hỏi.
    // 2026-12-04: số cạnh tên phần là điểm đạt/tổng (40/44, 3/4) — THAY
    // quyết định 2026-11-26 hiển thị số câu đúng/tổng (20/22, 1/2).
    expect(el.textContent).not.toContain('Điểm theo phần');
    expect(el.textContent).toContain('Phần 1');
    expect(el.textContent).toContain('40/44');
    expect(el.textContent).toContain('3/4');
    expect(el.textContent).not.toContain('20/22');
    expect(el.textContent).not.toContain('1/2');
    // Bỏ thanh tỉ lệ theo phần (Q15): không còn ol-progress nào.
    expect(el.querySelectorAll('ol-progress')).toHaveLength(0);
    expect(el.textContent).toContain('Số câu đúng');
    expect(el.textContent).toContain('Số câu bỏ qua');
    // 2026-11-26: BỎ 2 hàng "Tổng số câu" + "Tổng điểm đạt".
    expect(el.textContent).not.toContain('Tổng số câu');
    expect(el.textContent).not.toContain('Tổng điểm đạt');
    expect(el.textContent).toContain('41 phút');
    expect(el.textContent).toContain('0.6 câu/phút');
    expect(el.textContent).toContain('88%');
    expect(el.textContent).toContain('Danh sách câu hỏi');
    // Stitch SC06 không có legend (fidelity 2026-11-23): trạng thái câu chỉ
    // thể hiện bằng màu ô trong lưới, không có dòng chú thích riêng.
    expect(el.textContent).not.toContain('Làm đúng');
    expect(el.textContent).not.toContain('Làm sai');
    expect(el.textContent).not.toContain('Chưa làm');
    // "Bỏ qua" giờ xuất hiện HỢP LỆ ở hàng thống kê "Số câu bỏ qua"
    // (2026-11-26) — chỉ legend mới không được có; legend vẫn không có.
    expect(el.textContent).toContain('Số câu bỏ qua');
    // Stitch SC06 không có link in — in là hạng mục riêng sau này.
    expect(el.textContent).not.toContain('In đề');
    expect(el.textContent).not.toContain('In đề và lời giải');
    expect(el.textContent).not.toContain('In đề và bảng đáp án');
  });

  it('điểm đạt được / tổng điểm phần cùng hàng tên phần, căn phải; tên phần in đậm (2026-11-25, theo ảnh user gửi; 2026-12-04 đổi từ số câu đúng sang điểm)', () => {
    const el: HTMLElement = render().nativeElement;
    for (const [name, count] of [
      ['Phần 1', '40/44'],
      ['Phần 2', '3/4'],
    ] as const) {
      const section = el.querySelector(`section[aria-label="${name}"]`) as HTMLElement;
      expect(section).not.toBeNull();
      // Hàng tiêu đề: tên phần + điểm phần cùng 1 hàng flex justify-between.
      const row = section.querySelector(':scope > div') as HTMLElement;
      expect(row.className).toContain('justify-between');
      expect(row.textContent).toContain(name);
      expect(row.textContent).toContain(count);
      // Tên phần in đậm, màu heading (trước đây text-xs semibold màu subtle).
      const h3 = row.querySelector('h3') as HTMLElement;
      expect(h3.className).toContain('font-bold');
      expect(h3.className).toContain('text-heading');
      // Điểm phần căn phải (shrink-0, tabular-nums) trong hàng.
      const score = row.querySelector('span') as HTMLElement;
      expect(score.textContent?.trim()).toBe(count);
      expect(score.className).toContain('tabular-nums');
      // Điểm phần màu xanh lá (text-fg-success, giữ nguyên khi đổi số).
      expect(score.className).toContain('text-fg-success');
    }
  });

  it('số theo phần là điểm đạt được / tổng điểm: 12 câu đúng → 24/44, TF đúng 2/4 ý → 1/4, TF đúng 1/4 ý → 0,5/2 (2026-12-04)', () => {
    const el: HTMLElement = render(POINTS_MODEL).nativeElement;
    for (const [name, count] of [
      ['Phần 1', '24/44'],
      ['Phần 2', '1/4'],
      ['Phần 3', '0,5/2'],
    ] as const) {
      const section = el.querySelector(`section[aria-label="${name}"]`) as HTMLElement;
      expect(section).not.toBeNull();
      const row = section.querySelector(':scope > div') as HTMLElement;
      expect(row.textContent).toContain(count);
      const score = row.querySelector('span') as HTMLElement;
      expect(score.textContent?.trim()).toBe(count);
      expect(score.className).toContain('text-fg-success');
    }
    // Không hiện số câu đúng/tổng ở đâu (12/22, 0/2, 0/1).
    expect(el.textContent).not.toContain('12/22');
    expect(el.textContent).not.toContain('0/2');
    expect(el.textContent).not.toContain('0/1');
  });

  it('thống kê sidebar chỉ 7 mục theo đúng thứ tự: Điểm tổng + đúng/sai/bỏ qua/thời gian/tốc độ/độ chính xác (2026-11-26)', () => {
    const el: HTMLElement = render().nativeElement;
    // "Điểm tổng" là tiêu đề khối điểm lớn phía trên <dl>.
    expect(el.textContent).toContain('Điểm tổng');
    const labels = [...el.querySelectorAll('dl dt')].map((d) => d.textContent?.trim());
    expect(labels).toEqual([
      'Số câu đúng',
      'Số câu sai',
      'Số câu bỏ qua',
      'Thời gian',
      'Tốc độ',
      'Độ chính xác',
    ]);
    const values = [...el.querySelectorAll('dl dd')].map((d) => d.textContent?.trim());
    expect(values).toEqual(['21', '2', '1', '41 phút', '0.6 câu/phút', '88%']);
  });

  it('lưới câu hỏi: 5 ô 32px, nhãn trạng thái đúng/sai/chưa làm theo từng ô', () => {
    const el: HTMLElement = render().nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toHaveLength(5);
    expect(aria[0]).toBe('Câu 1, đúng');
    expect(aria[1]).toBe('Câu 2, sai');
    expect(aria[2]).toBe('Câu 3, chưa làm');
    expect(aria[3]).toBe('Câu 23, đúng');
    expect(aria[4]).toBe('Câu 24, sai');
    const hosts = [...el.querySelectorAll('[role="listitem"]')].map(
      (h) => (h as HTMLElement).className,
    );
    for (const c of hosts) {
      expect(c).toContain('[&>button]:h-8');
      expect(c).toContain('[&>button]:w-8');
    }
  });

  it('ô lưới bo tròn (pill) như footer màn làm bài + cao 32px thật (exam-check 2026-11-25)', () => {
    const el: HTMLElement = render(MODEL, 't~1').nativeElement;
    const buttons = [...el.querySelectorAll('[role="listitem"] button')] as HTMLElement[];
    expect(buttons).toHaveLength(5);
    for (const b of buttons) expect(b.className).toContain('rounded-full');
    // h-8! ép chiều cao 32px thắng h-9 (36px) của size sm — như question-navigator.
    const hosts = [...el.querySelectorAll('[role="listitem"]')];
    for (const h of hosts) expect(h.className).toContain('[&>button]:h-8!');
  });

  it('ô đang xem có ring brand TRÒN trên nút trong, host KHÔNG mang ring (fix 2026-11-25)', () => {
    // Bài học QE13: ring từng đặt trên host ol-button (vuông) nên viền hiện
    // vuông bao quanh nút tròn; test cũ chỉ đo nút trong nên không bắt được.
    // Ring phải nằm trên nút trong ([&>button]:...) — test bắt đúng element
    // mang ring: host chỉ giữ class [&>button]:ring-*, không có token ring trần.
    const el: HTMLElement = render(MODEL, 't~1').nativeElement;
    const hosts = [...el.querySelectorAll('[role="listitem"]')] as HTMLElement[];
    const tokens = (h: HTMLElement) => h.className.split(/\s+/).filter(Boolean);
    const currentTokens = tokens(hosts[1]);
    expect(currentTokens).toContain('[&>button]:ring-2');
    expect(currentTokens).toContain('[&>button]:ring-brand-700');
    expect(currentTokens).toContain('[&>button]:ring-offset-2');
    for (const h of hosts) {
      const t = tokens(h);
      expect(t).not.toContain('ring-2');
      expect(t).not.toContain('ring-brand-700');
      expect(t).not.toContain('ring-offset-2');
    }
    // Nút trong bo tròn thật (rounded-full) để ring theo hình tròn.
    const buttons = [...el.querySelectorAll('[role="listitem"] button')] as HTMLElement[];
    expect(buttons[1].className).toContain('rounded-full');
  });

  it('ô đã đánh dấu có chấm vàng góc trên-phải, ô khác không (Stitch SC06)', () => {
    const el: HTMLElement = render().nativeElement;
    // MODEL: chỉ câu 2 (t~1) có saved: true.
    const dots = el.querySelectorAll('span.bg-warning.rounded-full');
    expect(dots).toHaveLength(1);
    const cell2 = el.querySelectorAll('[role="listitem"]')[1].parentElement as HTMLElement;
    expect(cell2.querySelector('span.bg-warning.rounded-full')).not.toBeNull();
    const cell1 = el.querySelectorAll('[role="listitem"]')[0].parentElement as HTMLElement;
    expect(cell1.querySelector('span.bg-warning.rounded-full')).toBeNull();
  });

  it('đề 1 phần: ẨN hàng tiêu đề nhóm (tên phần + số câu đúng phần), chỉ hiện lưới ô — thống kê + ô vẫn đủ (2026-11-26, user chốt)', () => {
    const el: HTMLElement = render(SINGLE_SECTION_MODEL).nativeElement;
    // Không còn chữ "Phần" nào hiện ra (aria-label của section không tính — không phải text hiện).
    expect(el.textContent).not.toContain('Phần');
    expect(el.textContent).not.toContain('2/3');
    expect(el.textContent).not.toContain('4/6');
    // Lưới ô vẫn đủ 3 ô, nhãn trạng thái đúng.
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toEqual(['Câu 1, đúng', 'Câu 2, sai', 'Câu 3, đúng']);
    // Thống kê + điểm tổng + tiêu đề danh sách nguyên vẹn.
    expect(el.textContent).toContain('5.0');
    expect(el.textContent).toContain('Số câu đúng');
    expect(el.textContent).toContain('Số câu bỏ qua');
    expect(el.textContent).toContain('Danh sách câu hỏi');
  });

  it('bấm ô trong lưới phát select đúng stepId', () => {
    const fixture = render();
    let selected = '';
    fixture.componentInstance.select.subscribe((id) => (selected = id));
    const buttons = fixture.nativeElement.querySelectorAll('[role="listitem"] button');
    (buttons[1] as HTMLElement).click();
    expect(selected).toBe('t~1');
  });

});
