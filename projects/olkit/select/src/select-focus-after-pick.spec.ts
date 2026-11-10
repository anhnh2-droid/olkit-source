import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect, SelectOption } from './select.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * Chọn bằng CHUỘT làm mất focus về `<body>`.
 *
 * Đo trên Chrome thật: dòng `role="option"` không có `tabindex`, panel treo
 * ở `body > .ol-overlay-container` (ngoài combobox). Nhấn chuột vào dòng là
 * combobox mất focus, focus rơi về `<body>`; `close()` lại không trả focus
 * về. Kết quả: Tab kế tiếp chạy từ cuối trang — trong `ol-dropdown` thì focus
 * thoát khỏi dropdown. Chọn bằng phím thì không sao vì focus vẫn ở combobox.
 *
 * jsdom KHÔNG dời focus khi `mousedown`, nên ở đây kiểm CƠ CHẾ:
 *   · `mousedown` trên dòng/nút trong panel bị `preventDefault` (trình duyệt
 *     thật sẽ không dời focus), còn trên ô tìm thì KHÔNG (ô tìm phải nhận
 *     focus khi bấm).
 *   · chọn xong mà panel đóng thì focus về combobox nếu focus đang nằm trong
 *     panel / ô tìm / `<body>`.
 *   · đóng vì lý do khác (bấm ra ngoài) thì KHÔNG kéo focus về combobox.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <button type="button" id="ngoai">Ngoài</button>
    <ol-select
      [options]="opts()"
      [(value)]="val"
      [searchable]="searchable()"
      [searchPosition]="searchPosition()"
      [multiple]="multiple()"
      [allowCreate]="allowCreate()"
      [groupBy]="groupKey()"
    />
  `,
})
class Host {
  opts = signal<SelectOption[]>([
    { label: 'Toán', value: 'toan', nhom: 'Tự nhiên' },
    { label: 'Vật lí', value: 'li', nhom: 'Tự nhiên' },
    { label: 'Ngữ văn', value: 'van', nhom: 'Xã hội' },
  ]);
  val = signal<unknown>(null);
  searchable = signal(false);
  searchPosition = signal<'inline' | 'panel'>('inline');
  multiple = signal(false);
  allowCreate = signal(false);
  groupKey = signal('');
}

/** Chờ `setTimeout` trong `open()` (đưa focus vào ô tìm) chạy xong. */
const nextTick = () => new Promise<void>((r) => setTimeout(r));

const mousedown = (el: Element): MouseEvent => {
  const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
  el.dispatchEvent(ev);
  return ev;
};

describe('OlSelect — giữ focus khi chọn bằng chuột (panel treo ở body)', () => {
  let f: ComponentFixture<Host>;
  let host: Host;
  let cmp: OlSelect;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    host = f.componentInstance;
    // Gắn vào `document` để `focus()` có tác dụng trong jsdom.
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    cmp = f.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
  });

  afterEach(() => {
    clearOverlayContainer();
    f.nativeElement.remove();
    (document.activeElement as HTMLElement | null)?.blur?.();
  });

  const el = () => f.nativeElement as HTMLElement;
  const combobox = () => el().querySelector<HTMLElement>('[role="combobox"]')!;
  const options = () => queryAllOverlay<HTMLElement>(el(), '[role="option"]');

  async function openPanel(): Promise<void> {
    combobox().click();
    f.detectChanges();
    await nextTick();
    f.detectChanges();
  }

  describe('mousedown trong panel bị chặn mặc định', () => {
    it('mousedown trên dòng option bị preventDefault', async () => {
      await openPanel();
      expect(options().length).toBe(3);
      expect(mousedown(options()[0]).defaultPrevented).toBe(true);
    });

    it('mousedown trên tiêu đề nhóm bị preventDefault', async () => {
      host.groupKey.set('nhom');
      f.detectChanges();
      await openPanel();
      const header = queryAllOverlay<HTMLElement>(el(), '[role="presentation"]').find((h) =>
        h.textContent?.includes('Tự nhiên'),
      );
      expect(header).toBeTruthy();
      expect(mousedown(header!).defaultPrevented).toBe(true);
    });

    it('mousedown trên nút "tạo mới" (danh sách rỗng) bị preventDefault', async () => {
      host.allowCreate.set(true);
      host.searchable.set(true);
      f.detectChanges();
      await openPanel();
      cmp.onSearchInput('Tin học');
      f.detectChanges();
      expect(options().length).toBe(0);
      const btn = queryOverlay<HTMLButtonElement>(el(), '[role="listbox"] button');
      expect(btn?.textContent).toContain('Tin học');
      expect(mousedown(btn!).defaultPrevented).toBe(true);
    });

    it('mousedown trên nút "tạo mới" (danh sách còn mục) bị preventDefault', async () => {
      host.allowCreate.set(true);
      host.searchable.set(true);
      f.detectChanges();
      await openPanel();
      cmp.onSearchInput('Vật');
      f.detectChanges();
      expect(options().length).toBe(1);
      const btn = queryOverlay<HTMLButtonElement>(el(), '[role="listbox"] button');
      expect(btn?.textContent).toContain('Vật');
      expect(mousedown(btn!).defaultPrevented).toBe(true);
    });

    it('mousedown trên ô tìm ở đầu panel KHÔNG bị preventDefault', async () => {
      host.searchable.set(true);
      host.searchPosition.set('panel');
      f.detectChanges();
      await openPanel();
      const search = queryOverlay<HTMLInputElement>(el(), 'input[type="text"]');
      expect(search).toBeTruthy();
      expect(mousedown(search!).defaultPrevented).toBe(false);
    });

    it('mousedown trên ô tìm inline KHÔNG bị preventDefault', async () => {
      host.searchable.set(true);
      f.detectChanges();
      await openPanel();
      const search = combobox().querySelector<HTMLInputElement>('input[type="text"]');
      expect(search).toBeTruthy();
      expect(mousedown(search!).defaultPrevented).toBe(false);
    });
  });

  describe('chọn xong panel đóng → focus về combobox', () => {
    it('đơn chọn: combobox đang focus, bấm option → focus vẫn ở combobox', async () => {
      combobox().focus();
      await openPanel();
      options()[1].click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(host.val()).toBe('li');
      expect(document.activeElement).toBe(combobox());
    });

    it('đơn chọn: focus đã rơi về <body> (như Chrome sau mousedown), bấm option → focus về combobox', async () => {
      combobox().focus();
      await openPanel();
      // Giả lập điều trình duyệt làm khi KHÔNG chặn mousedown.
      combobox().blur();
      expect(document.activeElement).toBe(document.body);
      options()[0].click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combobox());
    });

    it('ô tìm ở đầu panel: focus trong ô tìm, bấm option → sau khi đóng focus về combobox', async () => {
      host.searchable.set(true);
      host.searchPosition.set('panel');
      f.detectChanges();
      await openPanel();
      const search = queryOverlay<HTMLInputElement>(el(), 'input[type="text"]')!;
      search.focus();
      expect(document.activeElement).toBe(search);
      options()[2].click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(host.val()).toBe('van');
      expect(document.activeElement).toBe(combobox());
    });

    it('ô tìm inline: open() tự đưa focus vào ô tìm, bấm option → focus về combobox', async () => {
      host.searchable.set(true);
      f.detectChanges();
      await openPanel();
      const search = combobox().querySelector<HTMLInputElement>('input[type="text"]')!;
      expect(document.activeElement).toBe(search);
      options()[0].click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(combobox());
    });

    it('nút "tạo mới": focus trong ô tìm, bấm tạo → focus về combobox', async () => {
      host.allowCreate.set(true);
      host.searchable.set(true);
      f.detectChanges();
      await openPanel();
      cmp.onSearchInput('Tin học');
      f.detectChanges();
      queryOverlay<HTMLButtonElement>(el(), '[role="listbox"] button')!.click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(host.val()).toBe('Tin học');
      expect(document.activeElement).toBe(combobox());
    });
  });

  describe('không cướp focus', () => {
    it('đa chọn: bấm option thì panel vẫn mở và focus ở nguyên ô tìm', async () => {
      host.multiple.set(true);
      host.searchable.set(true);
      host.searchPosition.set('panel');
      f.detectChanges();
      await openPanel();
      const search = queryOverlay<HTMLInputElement>(el(), 'input[type="text"]')!;
      search.focus();
      options()[0].click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(true);
      expect(host.val()).toEqual(['toan']);
      expect(document.activeElement).toBe(search);
      expect(document.activeElement).not.toBe(combobox());
    });

    it('bấm ra ngoài khi focus ở ô tìm trong panel → đóng nhưng KHÔNG kéo focus về combobox', async () => {
      host.searchable.set(true);
      host.searchPosition.set('panel');
      f.detectChanges();
      await openPanel();
      const search = queryOverlay<HTMLInputElement>(el(), 'input[type="text"]')!;
      search.focus();
      document.body.click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).not.toBe(combobox());
    });

    it('bấm ra ngoài khi focus ở nút khác → focus ở nguyên nút đó', async () => {
      await openPanel();
      const outside = el().querySelector<HTMLButtonElement>('#ngoai')!;
      outside.focus();
      outside.click();
      f.detectChanges();
      expect(cmp.isOpen()).toBe(false);
      expect(document.activeElement).toBe(outside);
    });
  });
});
