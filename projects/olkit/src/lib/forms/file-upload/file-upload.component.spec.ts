import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FileUploadMode, OlFileUpload } from './file-upload.component';
import type { FileRejection, OlUploadFile } from './file-kind';

const file = (name: string, size = 1000, type = '') =>
  new File([new Uint8Array(size)], name, { type });

@Component({
  standalone: true,
  imports: [OlFileUpload],
  template: `
    <ol-file-upload
      title="Tài liệu"
      [mode]="mode()"
      [accept]="accept()"
      [maxSize]="maxSize()"
      [maxFiles]="maxFiles()"
      [(files)]="files"
      (filesAdded)="added.push($event)"
      (rejected)="rejected.push($event)"
    />
  `,
})
class Host {
  mode = signal<FileUploadMode>('single');
  accept = signal('*');
  maxSize = signal(0);
  maxFiles = signal(0);
  files = signal<OlUploadFile[]>([]);
  added: File[][] = [];
  rejected: FileRejection[][] = [];
  upload = viewChild.required(OlFileUpload);
}

/**
 * `ol-file-upload` nhận tệp, KIỂM, thêm vào `[(files)]` và phát sự kiện.
 * Gọi thẳng `addFiles()` thay cho giả lập hộp chọn tệp — jsdom không mở được
 * hộp thoại của hệ điều hành, và kéo thả cũng đổ về đúng hàm này.
 */
describe('OlFileUpload', () => {
  let host: Host;
  let el: HTMLElement;
  let fixture: ReturnType<typeof TestBed.createComponent<Host>>;
  const render = () => fixture.detectChanges();

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    render();
  });

  it('đối chứng: chưa có tệp thì hiện tiêu đề, nút "Chọn tệp" và vùng kéo thả', () => {
    expect(el.textContent).toContain('Tài liệu');
    expect(el.textContent).toContain('Chọn tệp');
    expect(el.querySelector('ol-file-dropzone')).toBeTruthy();
  });

  it('một tệp: nhận tệp, hiện thẻ tệp, nút đổi thành "Thay đổi"', () => {
    host.upload().addFiles([file('ke-hoach.xlsx')]);
    render();
    expect(host.files().map((f) => f.name)).toEqual(['ke-hoach.xlsx']);
    expect(host.added).toHaveLength(1);
    expect(el.textContent).toContain('Thay đổi');
    expect(el.querySelector('ol-file-dropzone')).toBeNull();
  });

  it('một tệp: tệp mới THAY tệp cũ', () => {
    host.upload().addFiles([file('a.pdf')]);
    host.upload().addFiles([file('b.pdf')]);
    expect(host.files().map((f) => f.name)).toEqual(['b.pdf']);
  });

  it('nhiều tệp: cộng dồn, hiện chip', () => {
    host.mode.set('multiple');
    render();
    host.upload().addFiles([file('a.pdf'), file('b.pdf')]);
    host.upload().addFiles([file('c.pdf')]);
    render();
    expect(host.files()).toHaveLength(3);
    expect(el.querySelectorAll('ol-file-item')).toHaveLength(3);
  });

  it('sai định dạng: không thêm, phát (rejected), hiện câu lỗi role=alert', () => {
    host.accept.set('.pdf');
    render();
    host.upload().addFiles([file('virus.exe')]);
    render();
    expect(host.files()).toHaveLength(0);
    expect(host.rejected[0][0].reason).toBe('type');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('virus.exe');
  });

  it('quá dung lượng: loại tệp, câu lỗi có dung lượng', () => {
    host.maxSize.set(1024);
    render();
    host.upload().addFiles([file('to.pdf', 5000)]);
    render();
    expect(host.rejected[0][0].reason).toBe('size');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('vượt quá 1 KB');
  });

  it('đủ số tệp tối đa: nút tải lên bị khoá', () => {
    host.mode.set('multiple');
    host.maxFiles.set(2);
    render();
    host.upload().addFiles([file('a.pdf'), file('b.pdf'), file('c.pdf')]);
    render();
    expect(host.files()).toHaveLength(2);
    expect(host.rejected[0][0].reason).toBe('count');
    expect(el.querySelector('ol-button button')?.hasAttribute('disabled')).toBe(true);
  });

  it('xoá tệp: bỏ khỏi danh sách, xoá luôn câu lỗi cũ', () => {
    host.mode.set('multiple');
    host.accept.set('.pdf');
    render();
    host.upload().addFiles([file('a.pdf'), file('x.exe')]);
    render();
    (el.querySelector('button[aria-label="Xoá a.pdf"]') as HTMLButtonElement).click();
    render();
    expect(host.files()).toHaveLength(0);
    expect(el.querySelector('[role=alert]')).toBeNull();
  });

  it('ảnh: tạo object URL để xem trước và THU HỒI khi đổi ảnh', () => {
    const create = vi.fn(() => 'blob:anh-1');
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    host.mode.set('image');
    render();
    host.upload().addFiles([file('bia.png', 10, 'image/png')]);
    render();
    expect(el.querySelector('img')?.getAttribute('src')).toBe('blob:anh-1');
    host.upload().addFiles([file('bia-2.png', 10, 'image/png')]);
    render();
    expect(revoke).toHaveBeenCalledWith('blob:anh-1');
  });

  it('ô input tệp là sr-only, không hidden — vẫn trong cây trợ năng', () => {
    const input = el.querySelector('input[type=file]')!;
    expect(input.classList).toContain('sr-only');
    expect(input.classList).not.toContain('hidden');
  });
});
