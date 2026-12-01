import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ONBOARDING_GUIDE_STEPS,
  OnboardingGuide,
  isOnboardingGuideComplete,
  onboardingGuideStorageKey,
} from './onboarding-guide';

/**
 * Spec pop-up hướng dẫn 4 bước (thay thế modal onboarding 5 màn cũ).
 *
 * Khoá:
 *   1. đủ 4 bước, đúng label/sub/cta/desc/video theo file gốc
 *   2. "Xem tiếp" / "Quay lại" đi đúng bước; bước cuối nút thành "Đóng"
 *   3. CTA điều hướng TRONG APP (không mở app.onluyen.vn)
 *   4. "Đóng" ở bước 4 mới ghi hoàn tất; X / CTA không ghi
 *   5. tự mở lần đầu, không tự mở khi đã hoàn tất
 *   6. desc hiện dưới video, đổi theo bước
 */
describe('OnboardingGuide', () => {
  let fixture: ComponentFixture<OnboardingGuide>;
  let component: OnboardingGuide;
  let el: HTMLElement;

  const storageKey = () => onboardingGuideStorageKey(component.userEmail());

  const labels = () =>
    [...el.querySelectorAll('.og-lbl')].map((n) => (n.textContent ?? '').trim());

  const video = () => el.querySelector('video') as HTMLVideoElement | null;

  const nextButton = () =>
    [...el.querySelectorAll('button')].find((b) =>
      ['Xem tiếp', 'Đóng'].includes((b.textContent ?? '').trim()),
    ) as HTMLButtonElement;

  const backButton = () =>
    [...el.querySelectorAll('button')].find(
      (b) => (b.textContent ?? '').includes('Quay lại'),
    ) as HTMLButtonElement;

  const ctaButton = () =>
    [...el.querySelectorAll('.og-sec')].find((b) => b instanceof HTMLButtonElement) as
      | HTMLButtonElement
      | undefined;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [OnboardingGuide],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(OnboardingGuide);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương: chưa mở thì không có dialog nào trong DOM. */
  it('mặc định đóng (chưa tự mở khi autoOpen=false)', () => {
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('openManual: mở từ bước 1, đủ 4 bước đúng thứ tự file gốc', () => {
    component.openManual();
    fixture.detectChanges();

    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
    expect(el.querySelector('#og-title')?.textContent).toContain(
      'Khám phá 4 bước tự học cùng Ôn Luyện',
    );
    expect(labels()).toEqual(['Xem bài giảng', 'Tự luyện', 'Bài kiểm tra', 'Theo dõi tiến độ']);
    expect(el.querySelector('.og-step.active .og-lbl')?.textContent).toContain('Xem bài giảng');
  });

  it('video + poster + desc của bước 1, đổi theo bước khi bấm "Xem tiếp"', () => {
    component.openManual();
    fixture.detectChanges();

    expect(video()?.getAttribute('src')).toContain('screen1-bai-giang.mp4');
    expect(video()?.getAttribute('poster')).toContain('screen1-final-frame.jpeg');
    expect(el.querySelector('.og-desc')?.textContent).toContain(
      'Học cùng thầy cô giàu kinh nghiệm',
    );

    nextButton().click();
    fixture.detectChanges();

    expect(video()?.getAttribute('src')).toContain('screen2-tu-luyen.mp4');
    expect(el.querySelector('.og-desc')?.textContent).toContain('nhớ lâu hơn');
    expect(component.step()).toBe(1);
  });

  it('"Quay lại" ẩn ở bước 1, hiện ở bước 2 và quay về bước 1', () => {
    component.openManual();
    fixture.detectChanges();

    expect(backButton().style.visibility).toBe('hidden');

    nextButton().click();
    fixture.detectChanges();

    expect(backButton().style.visibility).not.toBe('hidden');
    backButton().click();
    fixture.detectChanges();

    expect(component.step()).toBe(0);
    expect(video()?.getAttribute('src')).toContain('screen1-bai-giang.mp4');
  });

  it('bước cuối: nút thành "Đóng", bấm thì ghi hoàn tất và đóng', () => {
    component.openManual();
    fixture.detectChanges();

    for (let i = 0; i < 3; i++) {
      nextButton().click();
      fixture.detectChanges();
    }

    expect(component.step()).toBe(3);
    expect(nextButton().textContent?.trim()).toBe('Đóng');

    nextButton().click();
    fixture.detectChanges();

    expect(isOnboardingGuideComplete(component.userEmail())).toBe(true);
    expect(localStorage.getItem(storageKey())).toBe('done');
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('CTA điều hướng trong app và đóng, KHÔNG ghi hoàn tất', async () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    component.openManual();
    fixture.detectChanges();

    ctaButton()?.click();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledWith('/onluyenv4/self-study/lessons');
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(isOnboardingGuideComplete(component.userEmail())).toBe(false);
  });

  it('CTA đổi theo bước: bước 3 đi tới danh sách đề', async () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    component.openManual();
    fixture.detectChanges();

    nextButton().click();
    fixture.detectChanges();
    nextButton().click();
    fixture.detectChanges();

    expect(ctaButton()?.textContent?.trim()).toBe('Thử ngay');
    ctaButton()?.click();

    expect(spy).toHaveBeenCalledWith('/onluyenv4/self-study/tests');
  });

  it('nút X đóng nhưng KHÔNG ghi hoàn tất', () => {
    component.openManual();
    fixture.detectChanges();

    (el.querySelector('[data-testid="og-close"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(isOnboardingGuideComplete(component.userEmail())).toBe(false);
  });

  it('tự mở lần đầu (autoOpen=true, chưa hoàn tất)', () => {
    // Fixture mới với autoOpen=true TRƯỚC lần detectChanges đầu để
    // ngOnInit chạy đúng đường tự mở (fixture của beforeEach đã detect
    // một lần với autoOpen=false).
    const fixture2 = TestBed.createComponent(OnboardingGuide);
    const el2 = fixture2.nativeElement as HTMLElement;
    fixture2.componentRef.setInput('autoOpen', true);
    fixture2.detectChanges();

    expect(el2.querySelector('[role="dialog"]')).toBeTruthy();
    expect(el2.querySelector('.og-step.active .og-lbl')?.textContent).toContain('Xem bài giảng');
  });

  it('tự mở: không mở khi đã hoàn tất', () => {
    localStorage.setItem(storageKey(), 'done');
    const fixture2 = TestBed.createComponent(OnboardingGuide);
    const el2 = fixture2.nativeElement as HTMLElement;
    fixture2.componentRef.setInput('autoOpen', true);
    fixture2.detectChanges();

    expect(el2.querySelector('[role="dialog"]')).toBeNull();
  });

  it('video hết: đánh dấu đã xem (vòng "Xem tiếp" hiện), sang bước 2 thì bước 1 thành dấu tick', () => {
    component.openManual();
    fixture.detectChanges();

    expect(nextButton().disabled).toBe(false);
    video()?.dispatchEvent(new Event('ended'));
    fixture.detectChanges();

    expect(component.watched()[0]).toBe(true);
    expect(el.querySelector('.og-ring')).toBeTruthy();
    // Bước đang xem vẫn hiện số — dấu tick xanh chỉ cho bước đã qua
    // (đúng hành vi file gốc: bước active hiện số, bước trước hiện tick).
    expect(el.querySelector('.og-step.done')).toBeNull();
    expect(nextButton().disabled).toBe(false);

    nextButton().click();
    fixture.detectChanges();

    expect(el.querySelector('.og-step.done .og-num svg')).toBeTruthy();
  });

  it('bật/tắt tiếng đổi aria-label', () => {
    component.openManual();
    fixture.detectChanges();

    const snd = el.querySelector('.og-snd') as HTMLButtonElement;
    expect(snd.getAttribute('aria-label')).toBe('Bật tiếng');
    snd.click();
    fixture.detectChanges();

    expect(component.soundOn()).toBe(true);
    expect(snd.getAttribute('aria-label')).toBe('Tắt tiếng');
  });

  it('dữ liệu 4 bước: route trong app, không link app.onluyen.vn', () => {
    for (const s of ONBOARDING_GUIDE_STEPS) {
      expect(s.route.startsWith('/onluyenv4/')).toBe(true);
    }
    expect(ONBOARDING_GUIDE_STEPS.map((s) => s.route)).toEqual([
      '/onluyenv4/self-study/lessons',
      '/onluyenv4/self-study/practice',
      '/onluyenv4/self-study/tests',
      '/onluyenv4/progress',
    ]);
  });
});
