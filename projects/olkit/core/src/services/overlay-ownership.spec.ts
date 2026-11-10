import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Quan hệ sở hữu LOGIC giữa các lớp nổi — `isWithin()` và `ownsEvent()`.
 *
 * ## Lỗi đã xảy ra
 *
 * `ol-date-range-picker` (mặc định `appendTo="body"`) đặt trong `ol-dropdown`:
 * bấm một ô ngày hay mũi tên đổi tháng là dropdown ĐÓNG. `attach()` đã chuyển
 * panel lịch ra `body > .ol-overlay-container`, nên nó không còn nằm trong
 * host lẫn menu của dropdown — phép kiểm click-ngoài theo đường DOM coi cú bấm
 * đó là bấm ra ngoài.
 *
 * Sửa bằng cách để `attach()` nhớ phần tử được lấy ra từ đâu, rồi trả lời
 * "có thuộc host không" theo cây logic đó thay vì cây DOM.
 *
 * ## Vì sao dựng DOM thật và phát sự kiện thật
 *
 * Phần dễ sai nhất là `composedPath()` — nó chốt lúc phát và vẫn còn nguyên
 * khi phần tử bị gỡ giữa chừng. Giả lập `composedPath` bằng tay thì kiểm đúng
 * thứ mình tự viết ra, không kiểm thứ trình duyệt thật sự gửi. Ở đây gọi
 * `attach()` thật và `dispatchEvent` thật, cùng mô thức `escape-stack.spec.ts`.
 */
describe('OlOverlayContainer — quan hệ sở hữu lớp nổi', () => {
  let service: OlOverlayContainer;

  /** Mọi phần tử spec thêm vào trang — gỡ hết ở `afterEach`. */
  const added: Element[] = [];

  /** Tạo phần tử, gắn dưới `parent` (mặc định `<body>`) và ghi lại để dọn. */
  const make = (parent: Element = document.body, tag = 'div'): HTMLElement => {
    const el = document.createElement(tag);
    parent.appendChild(el);
    added.push(el);
    return el;
  };

  const container = () => service.getContainer();

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OlOverlayContainer);
  });

  afterEach(() => {
    // Panel đã `attach()` nằm trong container chung chứ không trong host —
    // gỡ từng phần tử chứ không chỉ gỡ host, kẻo container tích rác qua các ca.
    for (const el of added.splice(0)) el.remove();
  });

  it('đối chứng: con DOM thường của host thì thuộc host, phần tử rời thì không', () => {
    const host = make();
    const child = make(make(host));
    const unrelated = make();

    expect(service.isWithin(host, child)).toBe(true);
    expect(service.isWithin(host, host)).toBe(true);
    expect(service.isWithin(host, unrelated)).toBe(false);
  });

  it('panel attach() từ trong host vẫn thuộc host dù đã nằm trong container', () => {
    const host = make();
    const slot = make(host);
    const panel = make(slot);
    const panelChild = make(panel, 'button');

    service.attach(panel);

    // Đối chứng dương cho chính mô hình: panel phải THẬT SỰ đã rời host,
    // nếu không thì `true` bên dưới chẳng chứng minh được gì.
    expect(panel.parentElement).toBe(container());
    expect(host.contains(panel)).toBe(false);

    expect(service.isWithin(host, panel)).toBe(true);
    expect(service.isWithin(host, panelChild)).toBe(true);
    expect(service.isWithin(slot, panelChild)).toBe(true);
  });

  /**
   * Đúng hình dạng của lỗi gốc: menu dropdown treo ra body, lịch nằm trong
   * menu cũng treo ra body. Hai panel là anh em trong container.
   */
  it('hai tầng: panel attach() từ trong một panel đã attach() vẫn lần về host ngoài', () => {
    const host = make();
    const outer = make(host);
    service.attach(outer);
    const inner = make(outer);
    service.attach(inner);

    expect(inner.parentElement).toBe(container());
    expect(outer.contains(inner)).toBe(false);

    expect(service.isWithin(host, inner)).toBe(true);
    expect(service.isWithin(outer, inner)).toBe(true);
    // Chiều ngược lại không đúng: lớp ngoài không thuộc lớp trong.
    expect(service.isWithin(inner, outer)).toBe(false);
  });

  it('nơi cũ đã bị gỡ khỏi trang thì panel không còn thuộc host', () => {
    const host = make();
    const slot = make(host);
    const panel = make(slot);
    service.attach(panel);

    slot.remove();

    expect(service.isWithin(host, panel)).toBe(false);
  });

  it('đầu vào không phải Element (null, document, window) trả false, không ném lỗi', () => {
    const host = make();

    expect(() => service.isWithin(host, null)).not.toThrow();
    expect(service.isWithin(host, null)).toBe(false);
    expect(service.isWithin(host, document)).toBe(false);
    expect(service.isWithin(host, window)).toBe(false);
    expect(service.isWithin(host, document.createTextNode('x'))).toBe(false);
  });

  it('attach() lại từ cha mới thì thuộc cha mới, không còn thuộc cha cũ', () => {
    const hostA = make();
    const hostB = make();
    const panel = make(hostA);

    const undo = service.attach(panel);
    undo();
    expect(panel.parentElement).toBe(hostA); // đối chứng: hoàn tác trả về đúng chỗ

    hostB.appendChild(panel);
    service.attach(panel);

    expect(service.isWithin(hostB, panel)).toBe(true);
    expect(service.isWithin(hostA, panel)).toBe(false);
  });

  /**
   * Đi đúng đường người dùng: click thật, nổi bọt thật, đọc ở trình nghe
   * `document` — nơi `ol-dropdown` nghe `document:click`.
   */
  it('ownsEvent với click thật trong panel đã attach(): đúng host logic, sai host bên cạnh', () => {
    const host = make();
    const sibling = make();
    const panel = make(host);
    service.attach(panel);
    const button = make(panel, 'button');

    let owned: boolean | undefined;
    let ownedBySibling: boolean | undefined;
    const listener = (event: Event) => {
      owned = service.ownsEvent(host, event);
      ownedBySibling = service.ownsEvent(sibling, event);
    };
    document.addEventListener('click', listener);
    try {
      button.click();
    } finally {
      document.removeEventListener('click', listener);
    }

    expect(owned).toBe(true);
    expect(ownedBySibling).toBe(false);
  });

  it('ownsEvent: click thật lên chính host (không qua panel) vẫn thuộc host', () => {
    const host = make();
    const child = make(host, 'button');

    let owned: boolean | undefined;
    const listener = (event: Event) => (owned = service.ownsEvent(host, event));
    document.addEventListener('click', listener);
    try {
      child.click();
    } finally {
      document.removeEventListener('click', listener);
    }

    expect(owned).toBe(true);
  });

  it('ownsEvent: click ra ngoài (vào body) không thuộc host', () => {
    const host = make();
    const panel = make(host);
    service.attach(panel);
    const outside = make();

    let owned: boolean | undefined;
    const listener = (event: Event) => (owned = service.ownsEvent(host, event));
    document.addEventListener('click', listener);
    try {
      outside.click();
    } finally {
      document.removeEventListener('click', listener);
    }

    // Đối chứng âm: sửa kiểu "luôn coi là bên trong" sẽ đỏ ở đây.
    expect(owned).toBe(false);
  });

  /**
   * Ca mũi tên đổi tháng: trình nghe ở pha target làm lưới vẽ lại và gỡ chính
   * nút vừa bấm. Tới `document`, `event.target` đã rời trang — đi ngược cha DOM
   * từ nó không tới đâu cả. `composedPath()` chốt lúc phát nên vẫn còn panel.
   */
  it('ownsEvent vẫn đúng khi trình nghe pha target gỡ phần tử vừa bấm', () => {
    const host = make();
    const panel = make(host);
    service.attach(panel);
    const button = make(panel, 'button');

    button.addEventListener('click', () => button.remove());

    let owned: boolean | undefined;
    let targetConnected: boolean | undefined;
    const listener = (event: Event) => {
      targetConnected = (event.target as Element).isConnected;
      owned = service.ownsEvent(host, event);
    };
    document.addEventListener('click', listener);
    try {
      button.click();
    } finally {
      document.removeEventListener('click', listener);
    }

    // Đối chứng: phần tử phải THẬT SỰ đã bị gỡ, và `isWithin` từ target đúng
    // là ra false — nếu không thì ca này không phân biệt được hai cách.
    expect(targetConnected).toBe(false);
    expect(service.isWithin(host, button)).toBe(false);

    expect(owned).toBe(true);
  });
});
