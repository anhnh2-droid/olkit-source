import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FileItemVariant, OlFileItem } from './file-item.component';
import type { OlUploadFile } from './file-kind';

@Component({
  standalone: true,
  imports: [OlFileItem],
  template: `
    <ol-file-item
      [file]="file()"
      [variant]="variant()"
      [previewable]="previewable()"
      [removable]="removable()"
      (remove)="events.push('remove:' + $event.name)"
      (preview)="events.push('preview:' + $event.name)"
      (retry)="events.push('retry:' + $event.name)"
    />
  `,
})
class Host {
  file = signal<OlUploadFile>({ id: '1', name: 'bang-diem.xlsx', size: 12_700 });
  variant = signal<FileItemVariant>('row');
  previewable = signal(false);
  removable = signal(true);
  events: string[] = [];
}

describe('OlFileItem', () => {
  let host: Host;
  let el: HTMLElement;
  const render = () => {
    fixture.detectChanges();
  };
  let fixture: ReturnType<typeof TestBed.createComponent<Host>>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    render();
  });

  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) => b.getAttribute('aria-label')?.startsWith(label));

  it('đối chứng: dòng hiện tên, dung lượng và loại tệp', () => {
    expect(el.textContent).toContain('bang-diem.xlsx');
    expect(el.textContent).toContain('12,4 KB · Bảng tính Excel');
  });

  it('đang tải: hiện phần trăm và thanh tiến trình, nút ✕ là "Huỷ tải"', () => {
    host.file.set({ id: '1', name: 'a.pdf', size: 1000, status: 'uploading', progress: 42 });
    render();
    expect(el.textContent).toContain('Đang tải 42%');
    expect(el.querySelector('ol-progress')).toBeTruthy();
    expect(button('Huỷ tải a.pdf')).toBeTruthy();
  });

  it('tiến trình ngoài 0–100 bị kẹp lại', () => {
    host.file.set({ id: '1', name: 'a.pdf', size: 1000, status: 'uploading', progress: 180 });
    render();
    expect(el.textContent).toContain('Đang tải 100%');
  });

  it('lỗi: hiện câu lỗi, có nút thử lại, bấm thì phát (retry)', () => {
    host.file.set({ id: '1', name: 'a.pdf', size: 1000, status: 'error', error: 'Mất kết nối' });
    render();
    expect(el.textContent).toContain('Mất kết nối');
    button('Thử tải lại a.pdf')!.click();
    expect(host.events).toEqual(['retry:a.pdf']);
  });

  it('không có nút thử lại khi không lỗi', () => {
    expect(button('Thử tải lại')).toBeUndefined();
  });

  it('nút xoá có tên tệp trong aria-label và phát (remove)', () => {
    button('Xoá bang-diem.xlsx')!.click();
    expect(host.events).toEqual(['remove:bang-diem.xlsx']);
  });

  it('removable=false thì không có nút xoá', () => {
    host.removable.set(false);
    render();
    expect(button('Xoá')).toBeUndefined();
  });

  it('chip có nút xem khi previewable, phát (preview)', () => {
    host.variant.set('chip');
    host.previewable.set(true);
    render();
    button('Xem bang-diem.xlsx')!.click();
    expect(host.events).toEqual(['preview:bang-diem.xlsx']);
  });

  it('card hiện tên và nút xoá ở góc', () => {
    host.variant.set('card');
    render();
    expect(el.textContent).toContain('bang-diem.xlsx');
    expect(button('Xoá bang-diem.xlsx')).toBeTruthy();
  });
});
