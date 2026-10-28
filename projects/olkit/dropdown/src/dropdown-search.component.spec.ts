import { Component, computed, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { OlDropdown } from './dropdown.component';
import { OlDropdownItem } from './dropdown-item.component';
import { OlDropdownSearch } from './dropdown-search.component';
import { OlDropdownState, DropdownStateType } from './dropdown-state.component';

const SUBJECTS = ['Toán học', 'Ngữ văn', 'Tiếng Anh', 'Vật lý'];

@Component({
  standalone: true,
  imports: [OlDropdown, OlDropdownItem, OlDropdownSearch],
  template: `
    <ol-dropdown label="Môn học" [appendTo]="null" [(isOpen)]="open">
      <ol-dropdown-search [(query)]="query" />
      @for (s of filtered(); track s) {
        <ol-dropdown-item [label]="s" (itemClick)="picked.set(s)" />
      }
    </ol-dropdown>
  `,
})
class SearchHost {
  open = signal(false);
  query = signal('');
  picked = signal('');
  filtered = computed(() =>
    SUBJECTS.filter((s) => s.toLowerCase().includes(this.query().toLowerCase())),
  );
}

@Component({
  standalone: true,
  imports: [OlDropdownState],
  template: `<ol-dropdown-state [type]="type()" [query]="query()" [heading]="heading()" />`,
})
class StateHost {
  type = signal<DropdownStateType>('empty');
  query = signal('');
  heading = signal('');
}

const setup = async <T>(cmp: new () => T) => {
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), provideRouter([])],
  });
  const f = TestBed.createComponent(cmp);
  const stable = async () => {
    f.detectChanges();
    await f.whenStable();
  };
  await stable();
  return { f, host: f.componentInstance, el: f.nativeElement as HTMLElement, stable };
};

describe('OlDropdownState', () => {
  it('ba trạng thái: câu mặc định theo Figma, role="status"', async () => {
    const t = await setup(StateHost);
    const box = () => t.el.querySelector('[role="status"]') as HTMLElement;
    expect(box().textContent).toContain('Chưa có mục nào');
    expect(box().textContent).toContain('Danh sách sẽ hiện khi có dữ liệu.');

    t.host.type.set('no-results');
    t.host.query.set('Đạo hàm');
    await t.stable();
    expect(box().textContent).toContain('Không tìm thấy “Đạo hàm”');
    expect(box().textContent).toContain('Thử từ khoá khác hoặc bỏ bớt bộ lọc.');

    t.host.type.set('loading');
    await t.stable();
    expect(box().querySelectorAll('.animate-pulse')).toHaveLength(3);
    expect(box().querySelector('.sr-only')!.textContent).toContain('Đang tải');
  });

  it('heading của nơi dùng thắng câu mặc định', async () => {
    const t = await setup(StateHost);
    t.host.heading.set('Chưa có lớp nào');
    await t.stable();
    expect(t.el.textContent).toContain('Chưa có lớp nào');
    expect(t.el.textContent).not.toContain('Chưa có mục nào');
  });
});

describe('OlDropdownSearch', () => {
  const field = (el: HTMLElement) =>
    el.querySelector('ol-dropdown-search input') as HTMLInputElement;
  const items = (el: HTMLElement) => [...el.querySelectorAll('[role="menuitem"]')];
  const type = async (t: Awaited<ReturnType<typeof setup<SearchHost>>>, text: string) => {
    field(t.el).value = text;
    field(t.el).dispatchEvent(new Event('input'));
    await t.stable();
  };

  it('gõ → query đổi, nơi dùng lọc danh sách', async () => {
    const t = await setup(SearchHost);
    t.host.open.set(true);
    await t.stable();
    expect(items(t.el)).toHaveLength(4); // đối chứng
    await type(t, 'văn');
    expect(t.host.query()).toBe('văn');
    expect(items(t.el).map((i) => i.textContent?.trim())).toEqual(['Ngữ văn']);
  });

  it('↓ đưa tiêu điểm xuống mục đầu; Enter chọn mục đầu', async () => {
    const t = await setup(SearchHost);
    t.host.open.set(true);
    await t.stable();
    await type(t, 'ti');
    field(t.el).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(items(t.el)[0]);

    field(t.el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await t.stable();
    expect(t.host.picked()).toBe('Tiếng Anh');
  });

  it('mở menu → tiêu điểm vào ô tìm; đóng → xoá từ khoá', async () => {
    vi.useFakeTimers();
    try {
      const t = await setup(SearchHost);
      t.host.open.set(true);
      await t.stable();
      vi.runAllTimers();
      expect(document.activeElement).toBe(field(t.el));

      await type(t, 'toán');
      t.host.open.set(false);
      await t.stable();
      expect(t.host.query()).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });
});
