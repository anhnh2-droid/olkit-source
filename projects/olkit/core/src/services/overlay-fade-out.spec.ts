import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Lớp nổi mờ dần khi đóng, bằng một bản sao trơ.
 *
 * Trước đây dropdown, select, popover, menu dòng mở thì có hiệu ứng còn đóng
 * thì biến mất ngay trong một khung hình (đo cf-admin 24/12/2026). jsdom không
 * có Web Animations nên ở đây giả `animate`.
 */
describe('OlOverlayContainer — mờ dần khi đóng', () => {
  let service: OlOverlayContainer;
  let host: HTMLElement;
  let leaving: { onfinish: (() => void) | null; oncancel: (() => void) | null };
  const proto = HTMLElement.prototype as unknown as { animate?: unknown };
  const original = proto.animate;
  const ghost = () => document.querySelector<HTMLElement>('[data-ol-leaving]');

  const panel = (html: string, className = 'ol-pop') => {
    const el = document.createElement('div');
    el.className = className;
    el.id = 'menu-1';
    el.setAttribute('role', 'menu');
    el.innerHTML = html;
    host.appendChild(el);
    return el;
  };

  beforeEach(() => {
    service = TestBed.inject(OlOverlayContainer);
    host = document.body.appendChild(document.createElement('div'));
    leaving = { onfinish: null, oncancel: null };
    proto.animate = vi.fn(() => leaving);
  });

  afterEach(() => {
    proto.animate = original;
    host.remove();
    ghost()?.remove();
  });

  it('panel thật về chỗ cũ ngay, bản sao ở lại tới khi hoạt họa xong', () => {
    const el = panel('Sửa');
    service.attach(el)();

    expect(el.parentElement).toBe(host);
    expect(ghost()?.textContent).toBe('Sửa');
    leaving.onfinish?.();
    expect(ghost()).toBeNull();
  });

  it('bản sao không bị nhận nhầm là panel thật', () => {
    const el = panel('<input type="radio" name="kieu" id="a" checked><input value="cũ">');
    el.classList.add('hidden');
    const [radio, text] = el.querySelectorAll('input');
    text.value = 'đang gõ';
    service.attach(el)();

    expect(ghost()?.classList.contains('hidden')).toBe(false);
    expect(ghost()?.getAttribute('aria-hidden')).toBe('true');
    expect(document.querySelectorAll('[role="menu"], #menu-1')).toHaveLength(1);
    expect(ghost()?.querySelector('[name], [id]')).toBeNull();
    expect(radio.checked).toBe(true);
    expect(ghost()?.querySelectorAll('input')[1].value).toBe('đang gõ');
  });

  it('gắn lại ngay (chỉ đổi vị trí) thì không để lại bản sao', () => {
    const el = panel('Sửa');
    service.attach(el)();
    const detach = service.attach(el);
    expect(ghost()).toBeNull();
    detach();
    expect(ghost()).not.toBeNull();
  });

  it('gọi tay trước rồi mới hoàn tác: một bản sao, chụp lúc ruột còn đủ', () => {
    const el = panel('Đăng xuất');
    const detach = service.attach(el);
    service.fadeOut(el);
    el.replaceChildren();
    detach();
    expect(document.querySelectorAll('[data-ol-leaving]')).toHaveLength(1);
    expect(ghost()?.textContent).toBe('Đăng xuất');
  });

  it('lớp không mang ol-pop (ngăn kéo tự có hoạt họa) thì không sinh bản sao', () => {
    service.attach(panel('Ngăn kéo', 'drawer'))();
    expect(ghost()).toBeNull();
  });

  it('trình duyệt không có Web Animations thì đóng như cũ', () => {
    proto.animate = undefined;
    service.attach(panel('Sửa'))();
    expect(ghost()).toBeNull();
  });
});
