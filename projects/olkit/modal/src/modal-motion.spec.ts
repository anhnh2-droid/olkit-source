import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlModal } from './modal.component';

/**
 * Hiệu ứng mở/đóng, thân cuộn riêng và tấm trượt đáy trên màn hẹp.
 *
 * jsdom không chạy hoạt họa nên ở đây chỉ gác phần DOM: class có được gắn,
 * đúng một khối cuộn, đầu/chân nằm ngoài khối đó.
 */
@Component({
  imports: [OlModal],
  template: `<ol-modal [(isOpen)]="open" title="Tiêu đề" [mobileSheet]="sheet()">
    <p>Nội dung</p>
  </ol-modal>`,
})
class Host {
  readonly open = signal(true);
  readonly sheet = signal(false);
}

describe('OlModal — hiệu ứng và bố cục khung', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;
  const q = (s: string) => document.querySelector<HTMLElement>(s);

  beforeEach(() => {
    TestBed.resetTestingModule();
    f = TestBed.createComponent(Host);
    f.detectChanges();
  });

  it('không còn dùng class của gói tailwindcss-animate (không được cài)', () => {
    expect(document.body.innerHTML).not.toMatch(/animate-in|zoom-in-95/);
    expect(q('.ol-modal-panel')).not.toBeNull();
  });

  it('chỉ thân cuộn: tiêu đề nằm ngoài khối thân, khung có trần cao', () => {
    const body = q('[data-ol-modal-body]')!;
    expect(body.className).toContain('overflow-y-auto');
    expect(body.querySelector('ol-modal-header')).toBeNull();
    expect(body.parentElement!.className).toContain('max-h-[calc(100dvh-2rem)]');
  });

  it('giữ class p-3 ở đầu và thân: onluyenv4 chỉnh lề bằng [&_.p-3.space-y-4]', () => {
    expect(q('ol-modal-header .p-3')).not.toBeNull();
    expect(q('[data-ol-modal-body]')!.matches('.p-3.space-y-4')).toBe(true);
  });

  it('mobileSheet mặc định tắt; bật thì neo đáy ở màn hẹp', async () => {
    const backdrop = () => q('.bg-overlay-backdrop')!;
    expect(backdrop().className).not.toContain('ol-modal-sheet');
    f.componentInstance.sheet.set(true);
    f.detectChanges();
    await f.whenStable();
    expect(backdrop().className).toContain('ol-modal-sheet');
    expect(backdrop().className).toContain('max-sm:items-end');
  });

  it('--ol-modal-body-gap chỉ áp mép trên khi hộp có phần đầu', async () => {
    const body = () => q('[data-ol-modal-body]')!.className;
    expect(body()).toContain('pt-[var(--ol-modal-body-gap,');
    const bare = TestBed.createComponent(OlModal);
    bare.componentRef.setInput('showClose', false);
    bare.componentRef.setInput('isOpen', true);
    await bare.whenStable();
    const cls = (bare.nativeElement as HTMLElement).querySelector(
      '[data-ol-modal-body]',
    )!.className;
    expect(cls).toContain('pt-[var(--ol-overlay-padding,0.75rem)]');
    expect(cls).not.toContain('pt-[var(--ol-modal-body-gap,');
  });

  it('mobileSheet: nút ở chân chia đều bề ngang trên màn hẹp', async () => {
    const footer = () => q('[footer-frame]')!.className;
    expect(footer()).not.toContain('max-sm:');
    f.componentInstance.sheet.set(true);
    await f.whenStable();
    expect(footer()).toContain('max-sm:[&>[footer]>ol-button]:flex-1');
  });
});
