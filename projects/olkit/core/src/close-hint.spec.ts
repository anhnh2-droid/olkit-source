import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OL_CLOSE_HINT } from '@edmicro/olkit/core';
import { OlDrawerHeader } from '@edmicro/olkit/drawer';
import { OlModalHeader } from '@edmicro/olkit/modal';

for (const [name, type] of [
  ['ol-drawer-header', OlDrawerHeader],
  ['ol-modal-header', OlModalHeader],
] as const) {
  describe(`${name} — OL_CLOSE_HINT`, () => {
    const kbd = () => {
      const fixture = TestBed.createComponent<unknown>(type);
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).querySelector('ol-kbd');
    };

    it('mặc định không in phím', () => expect(kbd()).toBeNull());

    it('app khai thì in, trình đọc màn hình bỏ qua', () => {
      TestBed.configureTestingModule({ providers: [{ provide: OL_CLOSE_HINT, useValue: 'Esc' }] });
      expect(kbd()?.textContent?.trim()).toBe('Esc');
      expect(kbd()?.getAttribute('aria-hidden')).toBe('true');
    });
  });
}
