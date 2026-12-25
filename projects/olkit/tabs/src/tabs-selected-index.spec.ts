import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlTabs } from './tabs.component';
import { OlTabItem } from './tab-item.component';

@Component({
  imports: [OlTabs, OlTabItem],
  template: `
    <ol-tabs [(selectedIndex)]="index">
      <ol-tab-item label="Một">1</ol-tab-item>
      <ol-tab-item label="Hai">2</ol-tab-item>
      <ol-tab-item label="Ba">3</ol-tab-item>
    </ol-tabs>
  `,
})
class Host {
  readonly index = signal(0);
}

describe('OlTabs — chỉ nối `selectedIndex`', () => {
  it('cha đưa về 0 sau khi người dùng bấm tab khác thì hàng tab về tab đầu', async () => {
    const fixture = TestBed.createComponent(Host);
    const render = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const tabs = () =>
      [...fixture.nativeElement.querySelectorAll('[role=tab]')] as HTMLButtonElement[];
    const selected = () => tabs().findIndex((t) => t.getAttribute('aria-selected') === 'true');
    await render();
    tabs()[2].click();
    await render();
    expect(fixture.componentInstance.index()).toBe(2);
    expect(selected()).toBe(2);

    fixture.componentInstance.index.set(0);
    await render();
    expect(selected()).toBe(0);

    tabs()[1].click();
    await render();
    expect(selected()).toBe(1);
  });
});
