import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OL_ICONS, OlIconService, provideOlIcons } from './icon.service';

const OUTER = { ngoai_xa: '<svg id="xa"></svg>', trung_ten: '<svg id="xa"></svg>' };
const MIDDLE = { o_giua: '<svg id="giua"></svg>', trung_ten: '<svg id="giua"></svg>' };
const INNER = { trong_cung: '<svg id="trong"></svg>' };

@Component({ selector: 'app-inner', template: '', providers: [provideOlIcons(INNER)] })
class Inner {
  readonly tables = inject(OL_ICONS);
}

@Component({
  imports: [Inner],
  template: `<app-inner />`,
  providers: [provideOlIcons(MIDDLE)],
})
class Middle {}

describe('provideOlIcons lồng nhau', () => {
  it('component có bảng riêng vẫn tìm được icon của các cấp ngoài, cấp gần thắng', () => {
    TestBed.configureTestingModule({ providers: [provideOlIcons(OUTER)] });
    const fixture = TestBed.createComponent(Middle);
    const inner = fixture.debugElement.children[0].componentInstance as Inner;
    // Angular chỉ trả bảng cấp gần nhất: đây là lý do phải nhớ bảng cấp cha.
    expect(inner.tables).toEqual([INNER]);

    const icons = TestBed.inject(OlIconService);
    for (const table of inner.tables) {
      icons.registerParents(table);
      icons.register(table);
    }
    expect(icons.getSvg('trong_cung')).toContain('trong');
    expect(icons.getSvg('o_giua')).toContain('giua');
    expect(icons.getSvg('ngoai_xa')).toContain('xa');
    expect(icons.getSvg('trung_ten')).toContain('giua');
  });
});
