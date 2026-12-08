import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlOverlayContainer } from './overlay-container.service';

/**
 * Tuỳ chọn `escape` / `clickOutside` của `register()`.
 *
 * Lớp có trong ngăn xếp vì một đường (vd `ol-drawer` `closeOnClickOutside`)
 * nhưng không nhận đường kia (`closeOnEscape=false`) thì không được nuốt sự
 * kiện của đường đó. Cờ là HÀM, hỏi lại mỗi lần — đổi cờ không cần đăng ký
 * lại, nên lớp giữ nguyên vị trí trong ngăn xếp.
 *
 * Dùng một `Document` RIÊNG: chạy chung với spec khác, lớp chưa gỡ của
 * instance cũ còn để listener capture trên `document` toàn cục và
 * `preventDefault` hộ — đo được 1 ca đỏ giả khi chạy cùng 27 file.
 */
describe('OlOverlayContainer — tuỳ chọn escape/clickOutside', () => {
  let service: OlOverlayContainer;
  let isolatedDocument: Document;
  const releases: (() => void)[] = [];

  const pressEscape = () => {
    const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    isolatedDocument.body.dispatchEvent(ev);
    return ev;
  };

  beforeEach(() => {
    isolatedDocument = document.implementation.createHTMLDocument('isolated');
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: isolatedDocument }],
    });
    service = TestBed.inject(OlOverlayContainer);
  });

  afterEach(() => {
    releases.splice(0).forEach((r) => r());
  });

  it('lớp duy nhất không nhận Escape: phím đi tiếp, không preventDefault, không close()', () => {
    let closed = 0;
    let heard = 0;
    const onDocumentKeydown = () => heard++;
    isolatedDocument.addEventListener('keydown', onDocumentKeydown);
    releases.push(service.register(() => closed++, undefined, { escape: () => false }));

    const ev = pressEscape();
    isolatedDocument.removeEventListener('keydown', onDocumentKeydown);

    expect(ev.defaultPrevented).toBe(false);
    expect(heard).toBe(1);
    expect(closed).toBe(0);
  });

  it('lớp trên cùng không nhận Escape: lớp NHẬN gần nhất bên dưới đóng', () => {
    const closed: string[] = [];
    releases.push(service.register(() => closed.push('below')));
    releases.push(service.register(() => closed.push('top'), undefined, { escape: () => false }));

    const ev = pressEscape();

    expect(ev.defaultPrevented).toBe(true);
    expect(closed).toEqual(['below']);
  });

  it('cờ đọc lại mỗi lần nhấn: bật lại thì lớp nhận Escape mà không cần đăng ký lại', () => {
    let accepts = false;
    let closed = 0;
    releases.push(service.register(() => closed++, undefined, { escape: () => accepts }));

    pressEscape();
    expect(closed).toBe(0);

    accepts = true;
    pressEscape();
    expect(closed).toBe(1);
  });

  it('clickOutside() trả false: lớp bị bỏ qua như không khai contains', () => {
    let closed = 0;
    releases.push(
      service.register(
        () => closed++,
        () => false,
        { clickOutside: () => false },
      ),
    );

    isolatedDocument.body.click();
    expect(closed).toBe(0);
  });
});
