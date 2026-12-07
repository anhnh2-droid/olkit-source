import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlFocusTrapService } from './focus-trap.service';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Lớp con đã `preventDefault()` phím Tab và tự dời focus.
 *
 * `ol-dropdown`/`ol-popover` xử lý Tab ở mục cuối panel: đóng panel, tìm
 * phần tử ngay sau nút trigger bằng cách quét CẢ `document.body`, focus nó rồi
 * `preventDefault()`. Bẫy focus (nghe ở `document`, chạy sau) không được vòng
 * đầu–cuối thêm lần nữa (ca a3 của `drawer-overlays.spec.ts`), nhưng nếu phần
 * tử lớp con chọn nằm NGOÀI bẫy thì vẫn phải kéo về — nếu không focus thoát
 * khỏi hộp thoại `aria-modal` đang mở.
 */
describe('OlFocusTrapService — Tab đã bị lớp con preventDefault()', () => {
  let service: OlFocusTrapService;
  let overlay: OlOverlayContainer;
  let before: HTMLElement;
  let root: HTMLElement;
  let after: HTMLElement;
  let panel: HTMLElement;
  let undo: (() => void) | null = null;

  const byId = (id: string) => document.getElementById(id) as HTMLElement;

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

  /** Lớp con giả: Tab trong panel thì chặn phím và focus `targetId`, đồng bộ như dropdown. */
  const childMovesFocusTo = (targetId: string) => {
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      event.preventDefault();
      byId(targetId).focus();
    });
  };

  beforeEach(() => {
    before = document.createElement('div');
    before.innerHTML = `<button id="before">Trước</button>`;
    document.body.appendChild(before);

    root = document.createElement('div');
    root.innerHTML = `
      <button id="first">Đầu</button>
      <div id="anchor"></div>
      <button id="last">Cuối</button>
    `;
    document.body.appendChild(root);

    after = document.createElement('div');
    after.innerHTML = `<button id="after">Sau</button>`;
    document.body.appendChild(after);

    overlay = TestBed.inject(OlOverlayContainer);
    service = TestBed.inject(OlFocusTrapService);
    service.trap(root);

    // Panel mở từ trong bẫy rồi treo ra `<body>` — như menu dropdown.
    panel = document.createElement('div');
    panel.innerHTML = `<button id="item">Mục cuối</button>`;
    byId('anchor').appendChild(panel);
    undo = overlay.attach(panel);
  });

  afterEach(() => {
    service.release();
    undo?.();
    undo = null;
    panel.remove();
    root.remove();
    before.remove();
    after.remove();
    document.querySelector('.ol-overlay-container')?.remove();
  });

  it('lớp con dời focus RA NGOÀI bẫy (phần tử sau bẫy) → Tab kéo về phần tử đầu', () => {
    childMovesFocusTo('after');
    byId('item').focus();

    const ev = tab();

    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('first'));
  });

  it('lớp con dời focus ra ngoài bẫy khi Shift+Tab → kéo về phần tử cuối', () => {
    childMovesFocusTo('before');
    byId('item').focus();

    tab(true);

    expect(document.activeElement).toBe(byId('last'));
  });

  it('lớp con dời focus tới phần tử CUỐI của bẫy → giữ nguyên, không vòng về đầu', () => {
    childMovesFocusTo('last');
    byId('item').focus();

    const ev = tab();

    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(byId('last'));
  });
});
