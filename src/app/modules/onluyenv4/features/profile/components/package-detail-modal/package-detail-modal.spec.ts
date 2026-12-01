import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { PackageDetailModal } from './package-detail-modal';
import { STUDY_PACKAGES } from '../../../../shared/models/profile-data';

describe('PackageDetailModal', () => {
  let fixture: ComponentFixture<PackageDetailModal>;
  let modal: PackageDetailModal;

  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [PackageDetailModal],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(PackageDetailModal);
    modal = fixture.componentInstance;
    fixture.componentRef.setInput('pkg', STUDY_PACKAGES[0]);
    modal.isOpen.set(true);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  it('đối chứng dương: hiện đúng tên gói + mô tả Figma + nút Đóng', () => {
    expect(dialog()?.textContent).toContain('Thông tin chi tiết gói');
    expect(dialog()?.textContent).toContain('Free School');
    expect(dialog()?.textContent).toContain('Dùng thử 60 ngày đầy đủ tính năng:');
    expect(dialog()?.textContent).toContain('Làm được nhiệm vụ của thầy/cô giao.');
    expect(dialog()?.textContent).toContain('Sử dụng tính năng tự học');
    expect(dialog()?.textContent).toContain('Dạng gói');
  });

  it('bấm "Đóng": modal đóng', async () => {
    const close = [...(dialog()?.querySelectorAll('button') ?? [])].find(
      (b) => b.textContent?.trim() === 'Đóng',
    );
    close?.click();
    await render();
    expect(modal.isOpen()).toBe(false);
  });
});
