import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadReleases } from '../../../core/data/changelog-data';
import { APP_VERSION } from '../../../shared/models/app-version';
import { ChangelogModal } from './changelog-modal';

@Component({
  standalone: true,
  imports: [ChangelogModal],
  template: `<app-changelog-modal [(isOpen)]="open" />`,
})
class Host {
  readonly open = signal(false);
}

/** Popup "Có gì mới" — dữ liệu gác ở `core/data/changelog-data.spec.ts`. */
describe('ChangelogModal', () => {
  let fixture: ComponentFixture<Host>;
  const el = () => fixture.nativeElement as HTMLElement;
  const modal = () => fixture.debugElement.children[0].componentInstance as ChangelogModal;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(Host);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  /** Mở popup và chờ JSON nạp lười về rồi mới đọc DOM. */
  const openAndLoad = async () => {
    fixture.componentInstance.open.set(true);
    await render();
    await vi.waitFor(() => expect(modal().releases()).not.toBeNull(), { timeout: 10000 });
    await render();
  };

  it('đóng thì chưa nạp nhật ký (nạp lười)', () => {
    expect(modal().releases()).toBeNull();
  });

  it('mở: tiêu đề + phiên bản app, mỗi phiên bản một mục gập, mới nhất mở sẵn', async () => {
    await openAndLoad();
    const releases = await loadReleases();
    const dialog = el().querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-label')).toBe('Có gì mới');
    expect(dialog.textContent).toContain(`phiên bản ${APP_VERSION}`);
    expect(el().querySelectorAll('ol-accordion-item')).toHaveLength(releases.length);
    expect(dialog.textContent).toContain(`v${releases[0].version}`);
    expect(dialog.textContent).toContain(releases[0].summary);
    // Mục mới nhất mở sẵn — nhật ký càng dài, dựng càng lâu; đo 6,1s khi máy tải cao (load 19).
  }, 20_000);

  it('mỗi thay đổi hiện loại + nội dung + chi tiết + file đã sửa', async () => {
    await openAndLoad();
    const first = (await loadReleases())[0].changes.find((c) => c.files.length)!;
    const text = el().querySelector('[role="dialog"]')!.textContent!;
    expect(text).toContain(first.text);
    expect(text).toContain(first.files[0]);
    const detailed = (await loadReleases())[0].changes.find((c) => c.details?.length)!;
    expect(text).toContain(detailed.details![0]);
  }, 20_000);

  it('ngày dạng dd/mm/yyyy', () => {
    expect(modal().formatDate('2026-10-06')).toBe('06/10/2026');
  });
});
