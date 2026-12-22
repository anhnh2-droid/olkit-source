import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlDrawerFooter } from './drawer-footer.component';
import { OlDrawerHeader } from './drawer-header.component';

@Component({
  imports: [OlDrawerHeader, OlDrawerFooter],
  template: `<ol-drawer-header heading="A" [sticky]="on()" />
    <ol-drawer-footer class="cua-app" [sticky]="on()"></ol-drawer-footer>`,
})
class Host {
  readonly on = signal(false);
}

describe('OlDrawer — đầu và chân ghim khi cuộn', () => {
  it('mặc định không ghim; bật thì ghim và giữ class của app', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const header = f.nativeElement.querySelector('ol-drawer-header') as HTMLElement;
    const footer = f.nativeElement.querySelector('ol-drawer-footer') as HTMLElement;
    expect(header.classList).not.toContain('sticky');
    expect(footer.classList).not.toContain('sticky');

    f.componentInstance.on.set(true);
    f.detectChanges();
    expect([...header.classList]).toEqual(expect.arrayContaining(['sticky', '-top-3']));
    expect([...footer.classList]).toEqual(
      expect.arrayContaining(['sticky', '-bottom-3', 'mt-auto', 'cua-app']),
    );
  });
});
