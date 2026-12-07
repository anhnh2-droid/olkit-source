import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlFocusTrapService } from './focus-trap.service';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Tab khi tiêu điểm đã RỜI bẫy.
 *
 * Tái hiện trên Chrome trong `ol-modal`: phần tử đang focus nằm trong một
 * popup treo ra `<body>` (nút ngày của datepicker, nút xoá của select) bị gỡ
 * khỏi DOM → tiêu điểm rơi về `<body>` → Tab đi tiếp từ `<body>` tới liên kết
 * đầu trang (`a "OL OlKitAngular 22"` ở header portal), ra ngoài modal trong
 * khi modal vẫn mở.
 *
 * Bản cũ chỉ can thiệp ở phần tử đầu/cuối nên không thấy gì. Đồng thời không
 * được kéo nhầm khi tiêu điểm đang ở lớp nổi MỞ TỪ TRONG bẫy (panel lịch treo
 * ra `body > .ol-overlay-container`).
 */
describe('OlFocusTrapService — Tab khi tiêu điểm đã rời bẫy', () => {
  let service: OlFocusTrapService;
  let overlay: OlOverlayContainer;
  let page: HTMLElement;
  let root: HTMLElement;
  let undo: (() => void) | null = null;

  const byId = (id: string) => document.getElementById(id) as HTMLElement;

  /** Nhấn Tab như người dùng: phát trên phần tử đang focus, nổi bọt lên `document`. */
  const tab = (shiftKey = false) => {
    const ev = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey,
      bubbles: true,
      cancelable: true,
    });
    (document.activeElement ?? document).dispatchEvent(ev);
    return ev;
  };

  beforeEach(() => {
    // Trang nền có liên kết đứng TRƯỚC modal — đúng như header portal.
    page = document.createElement('div');
    page.innerHTML = `<a href="#" id="logo">OL OlKitAngular 22</a><button id="ngoai">Ngoài</button>`;
    document.body.appendChild(page);

    root = document.createElement('div');
    root.innerHTML = `
      <button id="dau">Đầu</button>
      <input id="giua" />
      <div id="cho-lich"></div>
      <button id="cuoi">Cuối</button>
    `;
    document.body.appendChild(root);

    overlay = TestBed.inject(OlOverlayContainer);
    service = TestBed.inject(OlFocusTrapService);
    service.trap(root);
  });

  afterEach(() => {
    service.release();
    undo?.();
    undo = null;
    root.remove();
    page.remove();
    document.querySelector('.ol-overlay-container')?.remove();
  });

  it('tiêu điểm rơi về <body>, Tab → vào phần tử ĐẦU của bẫy, không ra liên kết đầu trang', () => {
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);

    const ev = tab();

    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('dau'));
  });

  it('tiêu điểm rơi về <body>, Shift+Tab → vào phần tử CUỐI của bẫy', () => {
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);

    const ev = tab(true);

    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('cuoi'));
  });

  it('tái hiện đúng ca thật: phần tử đang focus bị gỡ khỏi DOM rồi nhấn Tab', () => {
    const tempButton = document.createElement('button');
    tempButton.textContent = '15';
    byId('cho-lich').appendChild(tempButton);
    undo = overlay.attach(tempButton);
    tempButton.focus();
    tempButton.remove(); // lịch đóng/vẽ lại — tiêu điểm rơi về body

    expect(document.activeElement).toBe(document.body);
    expect(tab().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('dau'));
  });

  it('tiêu điểm ở một nút khác ngoài bẫy, Tab → kéo về phần tử đầu', () => {
    byId('ngoai').focus();

    const ev = tab();

    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('dau'));
  });

  it('tiêu điểm trong lớp nổi attach() từ TRONG bẫy → để trình duyệt tự đi, không kéo', () => {
    const panel = document.createElement('div');
    panel.innerHTML = `<button id="ngay-1">1</button><button id="ngay-2">2</button>`;
    byId('cho-lich').appendChild(panel);
    undo = overlay.attach(panel);

    // Panel đã ra khỏi cây DOM của bẫy — `contains()` một mình sẽ trả sai.
    expect(root.contains(panel)).toBe(false);

    byId('ngay-1').focus();
    const ev = tab();

    expect(ev.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(byId('ngay-1'));
  });

  it('lớp nổi trong container nhưng KHÔNG mở từ bẫy (vd toast) → coi là ngoài, kéo về', () => {
    const toast = document.createElement('div');
    toast.innerHTML = `<button id="dong-toast">Đóng</button>`;
    page.appendChild(toast);
    undo = overlay.attach(toast);

    byId('dong-toast').focus();

    expect(tab().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('dau'));
  });

  it('phần tử giữa trong bẫy → không chặn, như cũ', () => {
    byId('giua').focus();

    expect(tab().defaultPrevented).toBe(false);
    expect(tab(true).defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(byId('giua'));
  });

  it('vòng đầu/cuối vẫn như cũ: Tab ở cuối → đầu, Shift+Tab ở đầu → cuối', () => {
    byId('cuoi').focus();
    expect(tab().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('dau'));

    expect(tab(true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('cuoi'));
  });

  it('release() rồi thì không can thiệp nữa, kể cả khi tiêu điểm ở <body>', () => {
    service.release();
    (document.activeElement as HTMLElement | null)?.blur();

    expect(tab().defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });
});
