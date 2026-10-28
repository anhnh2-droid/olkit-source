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
      [pasteFromPage]="pastePage()"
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
  pastePage = signal(false);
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

  /** URL giả theo thứ tự tạo: blob:1, blob:2… */
  const fakeUrls = () => {
    let n = 0;
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: vi.fn(() => `blob:${++n}`), revokeObjectURL: revoke });
    return revoke;
  };
  const viewer = () => document.querySelector('ol-image-preview [role=dialog]');

  it('một ảnh: bấm ảnh mở trình xem phóng to, phát (filePreview)', () => {
    fakeUrls();
    host.mode.set('image');
    render();
    host.upload().addFiles([file('bia.png', 10, 'image/png')]);
    render();
    expect(viewer()).toBeNull();
    (el.querySelector('button[aria-label="Xem ảnh bia.png"]') as HTMLButtonElement).click();
    render();
    expect(el.querySelector('ol-image-preview [role=dialog] img')?.getAttribute('src')).toBe(
      'blob:1',
    );
  });

  it('nhiều ảnh: cộng dồn thành lưới, mỗi ảnh một ô có nút xem và xoá, có ô "Thêm ảnh"', () => {
    fakeUrls();
    host.mode.set('images');
    render();
    host.upload().addFiles([file('a.png', 10, 'image/png'), file('b.png', 10, 'image/png')]);
    host.upload().addFiles([file('c.png', 10, 'image/png')]);
    render();
    const cells = [...el.querySelectorAll('ul img')].map((i) => i.getAttribute('src'));
    expect(cells).toEqual(['blob:1', 'blob:2', 'blob:3']);
    expect(el.querySelector('button[aria-label="Xoá ảnh b.png"]')).toBeTruthy();
    expect(el.textContent).toContain('Thêm ảnh');
  });

  it('nhiều ảnh: bấm ô thứ hai mở trình xem ĐÚNG ảnh đó, "2 / 3"', () => {
    fakeUrls();
    host.mode.set('images');
    render();
    host.upload().addFiles(['a', 'b', 'c'].map((n) => file(`${n}.png`, 10, 'image/png')));
    render();
    (el.querySelector('button[aria-label="Xem ảnh b.png"]') as HTMLButtonElement).click();
    render();
    expect(el.querySelector('ol-image-preview [role=dialog] img')?.getAttribute('src')).toBe(
      'blob:2',
    );
    expect(el.querySelector('ol-image-preview')!.textContent).toContain('2 / 3');
  });

  /** Thêm ảnh không được tạo lại URL ảnh cũ — ảnh cũ sẽ nháy vì src đổi. */
  it('nhiều ảnh: thêm ảnh giữ nguyên URL ảnh cũ; xoá ảnh thì thu hồi đúng URL của nó', () => {
    const revoke = fakeUrls();
    host.mode.set('images');
    render();
    host.upload().addFiles([file('a.png', 10, 'image/png')]);
    render();
    // Render GIỮA hai lần thêm: gộp một lần render thì effect chỉ chạy một lần
    // và lỗi "tạo lại URL ảnh cũ" không bao giờ lộ (đã tiêm thử, test vẫn xanh).
    host.upload().addFiles([file('b.png', 10, 'image/png')]);
    render();
    expect([...el.querySelectorAll('ul img')].map((i) => i.getAttribute('src'))).toEqual([
      'blob:1',
      'blob:2',
    ]);
    expect(revoke).not.toHaveBeenCalled();
    (el.querySelector('button[aria-label="Xoá ảnh a.png"]') as HTMLButtonElement).click();
    render();
    expect(revoke).toHaveBeenCalledWith('blob:1');
    expect(revoke).not.toHaveBeenCalledWith('blob:2');
  });

  it('nhiều ảnh: đủ maxFiles thì ẩn ô "Thêm ảnh"', () => {
    fakeUrls();
    host.mode.set('images');
    host.maxFiles.set(2);
    render();
    host.upload().addFiles([file('a.png', 10, 'image/png'), file('b.png', 10, 'image/png')]);
    render();
    expect(el.textContent).not.toContain('Thêm ảnh');
  });

  /** Sự kiện dán giả — jsdom không có ClipboardEvent.clipboardData thật. */
  const paste = (target: EventTarget, files: File[]) => {
    const ev = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'clipboardData', { value: { files, items: [] } });
    target.dispatchEvent(ev);
    return ev;
  };

  it('dán khi tiêu điểm ở nút đầu khung → nhận tệp', () => {
    host.mode.set('multiple');
    render();
    const ev = paste(el.querySelector('ol-button button')!, [file('a.pdf')]);
    render();
    expect(host.files().map((f) => f.name)).toEqual(['a.pdf']);
    expect(ev.defaultPrevented).toBe(true);
  });

  /** Vùng kéo thả nhận rồi stopPropagation — khung cha KHÔNG được nhận lần hai. */
  it('dán vào vùng kéo thả chỉ nhận MỘT lần', () => {
    host.mode.set('multiple');
    render();
    paste(el.querySelector('ol-file-dropzone button')!, [file('a.pdf')]);
    render();
    expect(host.files()).toHaveLength(1);
  });

  it('dán chữ (không tệp) → không chặn, không thêm gì', () => {
    const ev = paste(el.querySelector('ol-button button')!, []);
    expect(ev.defaultPrevented).toBe(false);
    expect(host.files()).toHaveLength(0);
  });

  it('dán tệp sai định dạng vẫn qua kiểm như chọn tệp', () => {
    host.accept.set('.pdf');
    render();
    paste(el.querySelector('ol-button button')!, [file('anh.png', 10, 'image/png')]);
    render();
    expect(host.files()).toHaveLength(0);
    expect(host.rejected[0][0].reason).toBe('type');
  });

  it('pasteFromPage TẮT: dán ngoài khung không nhận', () => {
    paste(document.body, [file('a.pdf')]);
    expect(host.files()).toHaveLength(0);
  });

  it('pasteFromPage BẬT: dán ở đâu trên trang cũng nhận, trừ lúc gõ trong ô chữ', () => {
    host.pastePage.set(true);
    render();
    paste(document.body, [file('a.pdf')]);
    expect(host.files().map((f) => f.name)).toEqual(['a.pdf']);

    const text = document.createElement('input');
    document.body.appendChild(text);
    paste(text, [file('b.pdf')]);
    text.remove();
    // Kiểm TÊN chứ không kiểm số lượng: chế độ một tệp thì tệp dán nhầm THAY
    // tệp cũ, số lượng vẫn là 1 — bản đầu của ca này đã xanh trong khi lỗi.
    expect(host.files().map((f) => f.name)).toEqual(['a.pdf']);
  });

  /** Khung A bật pasteFromPage, dán vào khung B: chỉ B nhận, A không nhận lần hai. */
  it('pasteFromPage bỏ qua tệp đã có khung khác nhận (defaultPrevented)', () => {
    host.pastePage.set(true);
    render();
    const other = document.createElement('div');
    other.addEventListener('paste', (e) => e.preventDefault()); // giả khung B đã nhận
    document.body.appendChild(other);
    paste(other, [file('b.pdf')]);
    other.remove();
    expect(host.files()).toHaveLength(0);
  });

  it('ô input tệp là sr-only, không hidden — vẫn trong cây trợ năng', () => {
    const input = el.querySelector('input[type=file]')!;
    expect(input.classList).toContain('sr-only');
    expect(input.classList).not.toContain('hidden');
  });
});
