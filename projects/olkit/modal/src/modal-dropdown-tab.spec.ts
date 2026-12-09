import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';

import { clearOverlayContainer, queryAllOverlay } from '../../core/src/testing/overlay-query';
import { OlModal } from './modal.component';

/**
 * `ol-dropdown` là phần tử CUỐI của modal, trang còn nút đứng sau `<ol-modal>`.
 *
 * Tab ở mục cuối menu: dropdown `preventDefault()` rồi focus "phần tử ngay sau
 * trigger" — quét cả `document.body` nên ra `#after`, ngoài modal. Bẫy focus
 * phải kéo về dù phím đã bị lớp con xử lý. Cùng ca với a5 của
 * `drawer-overlays.spec.ts`, ở hộp thoại thứ hai dùng chung bẫy.
 */
@Component({
  standalone: true,
  imports: [OlModal, OlDropdown, OlDropdownItem],
  template: `
    <ol-modal title="Sửa bộ lọc" [(isOpen)]="open">
      <p>Nội dung</p>
      <!-- Chiếu vào slot footer để thay nút "Đóng" mặc định: dropdown thành
           phần tử CUỐI của modal. -->
      <div footer>
        <ol-dropdown label="Thêm">
          <ol-dropdown-item label="Một" />
          <ol-dropdown-item label="Hai" />
        </ol-dropdown>
      </div>
    </ol-modal>
    <button type="button" id="after">Sau modal</button>
  `,
})
class DropdownLastInModalHost {
  readonly open = signal(true);
}

const tick = () => new Promise<void>((r) => setTimeout(r));

describe('OlModal — dropdown là phần tử cuối, Tab rời menu', () => {
  let fixture: ComponentFixture<DropdownLastInModalHost>;

  afterEach(() => {
    fixture?.destroy();
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    await tick();
    fixture.detectChanges();
  }

  it('Tab ở mục cuối menu — focus ở lại trong modal, không ra #after', async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownLastInModalHost],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DropdownLastInModalHost);
    await settle();

    const root = fixture.nativeElement as HTMLElement;
    (root.querySelector('ol-dropdown button[aria-haspopup="true"]') as HTMLElement).click();
    await settle();
    const items = queryAllOverlay<HTMLElement>(root, '[role="menuitem"]');
    expect(items.length).toBe(2);

    items[1].focus();
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    items[1].dispatchEvent(ev);
    await settle();

    const dialog = document.querySelector('[aria-modal="true"]')!;
    expect(ev.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).not.toBe('after');
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
