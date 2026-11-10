import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { OlFocusTrapService } from './focus-trap.service';

/**
 * Tiêu điểm khi overlay mở.
 *
 * Báo 2026-09-28: mở popup nào tiêu điểm cũng rơi vào nút ✕ vì header đứng
 * trước nội dung trong DOM. Người dùng muốn trỏ thẳng vào ô đầu tiên của nội
 * dung.
 */
describe('OlFocusTrapService — tiêu điểm ban đầu', () => {
  let service: OlFocusTrapService;
  let root: HTMLElement;

  const mount = (html: string) => {
    root = document.createElement('div');
    root.innerHTML = html;
    document.body.appendChild(root);
    service = TestBed.runInInjectionContext(() => new OlFocusTrapService());
    service.trap(root);
    return document.activeElement as HTMLElement;
  };

  afterEach(() => {
    service.release();
    root.remove();
  });

  const HEADER = `<button data-ol-dismiss id="close">✕</button>`;

  it('đối chứng: không đánh dấu thì vẫn vào phần tử đầu tiên như cũ', () => {
    expect(mount(`<button id="close">✕</button><input id="name" />`).id).toBe('close');
  });

  it('bỏ qua nút đóng, vào ô nhập đầu tiên của nội dung', () => {
    expect(mount(`${HEADER}<input id="name" /><input id="email" />`).id).toBe('name');
  });

  it('nút đóng lồng sâu (icon bên trong) vẫn được bỏ qua', () => {
    const el = mount(`<div data-ol-dismiss><button id="close">✕</button></div><input id="name" />`);
    expect(el.id).toBe('name');
  });

  it('nội dung không có gì bấm được thì vào nút đầu tiên ở footer', () => {
    expect(mount(`${HEADER}<p>Chỉ có chữ</p><button id="cancel">Huỷ</button>`).id).toBe('cancel');
  });

  it('chỉ có nút đóng thì vẫn vào nút đóng — không để tiêu điểm lạc', () => {
    expect(mount(`${HEADER}<p>Thông báo</p>`).id).toBe('close');
  });

  it('autofocus thắng thứ tự DOM', () => {
    const el = mount(`${HEADER}<input id="name" /><input id="email" autofocus />`);
    expect(el.id).toBe('email');
  });

  it('data-autofocus cũng được, cho thẻ không hỗ trợ autofocus', () => {
    const el = mount(
      `${HEADER}<input id="a" /><div id="editor" tabindex="0" data-autofocus></div>`,
    );
    expect(el.id).toBe('editor');
  });

  it('autofocus trên phần tử disabled bị bỏ qua, không focus vào thứ không bấm được', () => {
    const el = mount(`${HEADER}<input id="name" /><input id="x" disabled autofocus />`);
    expect(el.id).toBe('name');
  });

  it('trap(el, false) không tự focus', () => {
    root = document.createElement('div');
    root.innerHTML = `${HEADER}<input id="name" />`;
    document.body.appendChild(root);
    const before = document.activeElement;
    service = TestBed.runInInjectionContext(() => new OlFocusTrapService());
    service.trap(root, false);
    expect(document.activeElement).toBe(before);
  });
});
