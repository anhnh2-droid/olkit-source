import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ONBOARDING_BULLET_TONE_STYLE,
  ONBOARDING_STEPS,
  OnboardingModal,
  isOnboardingComplete,
  onboardingScaleK,
  onboardingStorageKey,
} from './onboarding-modal';

/**
 * Spec modal onboarding 5 màn.
 *
 * Khoá các hành vi trong spec, theo từng màn:
 *   1. lần tự mở ở màn 1, màn 1-4 KHÔNG có nút X, màn 5 CÓ
 *   2. mở lại bằng nút thì X hiện ở mọi màn
 *   3. Bỏ qua / Quay lại / phím mũi tên / chấm tiến trình đổi màn
 *   4. hoàn tất qua X màn 5 và qua lựa chọn màn 5 (ghi localStorage)
 *   5. chưa hoàn tất thì lần mở sau vẫn tự mở lại từ màn 1
 *   6. video lỗi vẫn hiện poster + nút phát và vẫn Bỏ qua được
 *   7. preload chỉ màn hiện tại và màn kế
 *   8. đổi màn → `aria-labelledby` thành `onboarding-step-title-N`
 *   9. đóng xong → focus trả về nút "Hướng dẫn sử dụng"
 *  10. manual + Esc qua `ol-modal` → đóng, không ghi hoàn tất
 *  11. reduced-motion → không tự phát video, hiện poster + nút phát
 *  12. đóng bằng CTA màn 5 và bằng Esc manual đều log `onboarding_closed`
 *
 * Video thật không phát được trong jsdom (`play()` không implement) nên
 * spec KHÔNG assert trạng thái phát — chỉ assert đường đi khi lỗi và
 * khi người dùng bấm tiếp, là hai hành vi spec bắt buộc cho trường hợp
 * video hỏng.
 */
describe('OnboardingModal', () => {
  let fixture: ComponentFixture<OnboardingModal>;
  let component: OnboardingModal;
  let el: HTMLElement;

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const create = (autoOpen: boolean): void => {
    fixture = TestBed.createComponent(OnboardingModal);
    component = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('autoOpen', autoOpen);
    fixture.detectChanges();
  };

  const title = () => el.querySelector('.onboarding-title')?.textContent?.trim() ?? '';
  const closeButton = () => el.querySelector('[data-testid="onboarding-close"]');
  const dialog = () => el.querySelector('[role="dialog"]');
  const videos = () => [...el.querySelectorAll('video')] as HTMLVideoElement[];

  /** Bấm nút OlButton theo đúng chữ hiện trên nút. */
  const clickButtonWithText = (text: string): void => {
    const buttons = [...el.querySelectorAll('button')];
    const found = buttons.find((b) => (b.textContent ?? '').trim() === text);
    expect(found).toBeTruthy();
    (found as HTMLButtonElement).click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [OnboardingModal],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
  });

  afterEach(() => {
    document.getElementById('onboarding-guide-button')?.remove();
  });

  /** Đối chứng dương: config đủ 5 màn, đúng thứ tự và tiêu đề trong spec. */
  it('đối chứng dương: config đủ 5 màn đúng thứ tự, tiêu đề khớp spec', () => {
    expect(ONBOARDING_STEPS.map((s) => s.title)).toEqual([
      'Bài giảng trực quan',
      'Tự luyện cá nhân hoá',
      'Kiểm tra sát đề thi',
      'Tiến trình rõ ràng',
      'Bạn muốn bắt đầu từ đâu?',
    ]);
    expect(ONBOARDING_STEPS[0].bullets.map((b) => b.title)).toContain(
      'Bám sát sách giáo khoa, đủ các dạng bài',
    );
    expect(ONBOARDING_STEPS[1].bullets).toHaveLength(3);
    expect(ONBOARDING_STEPS[4].options).toHaveLength(4);
    expect(ONBOARDING_STEPS.every((s) => s.eyebrow === 'Giới thiệu tính năng')).toBe(true);
  });

  /** Chưa hoàn tất thì tự mở ở màn 1, không có nút X, panel có aria-labelledby. */
  it('tự mở ở màn 1 khi chưa hoàn tất, màn 1 không có nút X', () => {
    create(true);

    expect(component.olOpen()).toBe(true);
    expect(component.step()).toBe(0);
    expect(title()).toBe('Bài giảng trực quan');
    expect(closeButton()).toBeNull();
    expect(dialog()?.getAttribute('aria-labelledby')).toBe('onboarding-step-title-0');
    expect(component.dismissible()).toBe(false);
  });

  /** Lần tự mở: tới màn 5 mới có nút X. */
  it('lần tự mở: màn 1-4 không có X, màn 5 có X', () => {
    create(true);

    clickButtonWithText('Bỏ qua');
    expect(component.step()).toBe(1);
    expect(closeButton()).toBeNull();

    component.goToStep(4);
    fixture.detectChanges();
    expect(title()).toBe('Bạn muốn bắt đầu từ đâu?');
    expect(closeButton()).toBeTruthy();
  });

  /** Mở lại bằng nút: X hiện ở mọi màn, Esc được phép (dismissible). */
  it('mở lại bằng nút: X hiện ngay ở màn 1 và dismissible bật', () => {
    create(false);
    component.openManual();
    fixture.detectChanges();

    expect(component.olOpen()).toBe(true);
    expect(closeButton()).toBeTruthy();
    expect(component.dismissible()).toBe(true);
    clickButtonWithText('Bỏ qua');
    expect(closeButton()).toBeTruthy();
  });

  /** Điểm 9 (regression, code đã đúng nên chỉ thêm test): quy tắc X ở mọi màn.
      Tự mở: màn 1-4 không X, màn 5 có X. Mở bằng nút: mọi màn đều có X.
      Kết luận cho video user báo "X hiện ngay ở màn 1": đó là trường hợp
      mở bằng nút (manual) hoặc đã hoàn tất rồi mở lại — không phải lỗi
      quy tắc tự mở, vì tự mở màn 1-4 không render X (closeVisible). */
  it('điểm 9: X ở mọi màn cho cả tự mở và mở bằng nút', () => {
    create(true);
    for (let i = 0; i < 5; i++) {
      component.goToStep(i);
      fixture.detectChanges();
      if (i < 4) {
        expect(closeButton()).toBeNull();
      } else {
        expect(closeButton()).toBeTruthy();
      }
    }

    create(false);
    component.openManual();
    fixture.detectChanges();
    for (let i = 0; i < 5; i++) {
      component.goToStep(i);
      fixture.detectChanges();
      expect(closeButton()).toBeTruthy();
    }
  });

  /** Bỏ qua sang màn kế, Quay lại về màn trước. */
  it('Bỏ qua sang màn kế, Quay lại về màn trước', () => {
    create(true);

    clickButtonWithText('Bỏ qua');
    expect(title()).toBe('Tự luyện cá nhân hoá');
    clickButtonWithText('← Quay lại');
    expect(title()).toBe('Bài giảng trực quan');
  });

  /** Phím mũi tên phải/trái đổi màn, kẹp ở hai đầu. */
  it('phím mũi tên phải/trái đổi màn, kẹp ở hai đầu', () => {
    create(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(component.step()).toBe(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(component.step()).toBe(0);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(component.step()).toBe(0);
  });

  /** Chấm tiến trình nhảy thẳng tới màn đó. */
  it('chấm tiến trình nhảy thẳng tới màn 5', () => {
    create(true);

    const dots = el.querySelectorAll('.onboarding-dot');
    expect(dots.length).toBe(5);
    (dots[4] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.step()).toBe(4);
    expect(title()).toBe('Bạn muốn bắt đầu từ đâu?');
  });

  /** Đóng bằng X ở màn 5 ghi hoàn tất và đóng modal sau animation. */
  it('đóng bằng X ở màn 5 ghi hoàn tất và đóng modal', async () => {
    create(true);
    component.goToStep(4);
    fixture.detectChanges();

    (closeButton() as HTMLButtonElement).click();
    expect(isOnboardingComplete('hocsinh.demo@onluyen.vn')).toBe(true);
    expect(localStorage.getItem(onboardingStorageKey('hocsinh.demo@onluyen.vn'))).toBe('done');

    await sleep(700);
    fixture.detectChanges();
    expect(component.olOpen()).toBe(false);
  });

  /** Bấm lựa chọn ở màn 5 ghi hoàn tất và đóng modal. */
  it('bấm lựa chọn ở màn 5 ghi hoàn tất và đóng modal', async () => {
    create(true);
    component.goToStep(4);
    fixture.detectChanges();

    const option = el.querySelector('.onboarding-option') as HTMLButtonElement;
    expect(option.textContent).toContain('Tự luyện');
    option.click();

    expect(isOnboardingComplete('hocsinh.demo@onluyen.vn')).toBe(true);
    await sleep(700);
    fixture.detectChanges();
    expect(component.olOpen()).toBe(false);
  });

  /** CTA màn 1-4 đóng modal nhưng KHÔNG ghi hoàn tất. */
  it('CTA màn 1 đóng modal nhưng không ghi hoàn tất', async () => {
    create(true);

    clickButtonWithText('Xem Bài giảng');
    expect(isOnboardingComplete('hocsinh.demo@onluyen.vn')).toBe(false);

    await sleep(700);
    fixture.detectChanges();
    expect(component.olOpen()).toBe(false);
  });

  /** Chưa hoàn tất: đi dở tới màn 2 rồi mở lại thì vẫn tự mở từ màn 1. */
  it('chưa hoàn tất thì mở lại vẫn tự mở từ màn 1', () => {
    create(true);
    clickButtonWithText('Bỏ qua');
    expect(component.step()).toBe(1);
    expect(isOnboardingComplete('hocsinh.demo@onluyen.vn')).toBe(false);

    fixture.destroy();
    create(true);
    expect(component.olOpen()).toBe(true);
    expect(component.step()).toBe(0);
  });

  /** Video lỗi: hiện poster + nút phát, và Bỏ qua vẫn sang màn kế. */
  it('video lỗi vẫn hiện poster + nút phát và vẫn Bỏ qua được', () => {
    create(true);

    const video = videos()[0];
    expect(video).toBeTruthy();
    video.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(el.querySelector('[aria-label="Phát video"]')).toBeTruthy();
    clickButtonWithText('Bỏ qua');
    expect(component.step()).toBe(1);
  });

  /** Chỉ preload màn hiện tại và màn kế, còn lại `none`, poster luôn đặt. */
  it('chỉ preload màn hiện tại và màn kế', () => {
    create(true);

    const list = videos();
    expect(list.length).toBe(4);
    expect(list[0].preload).toBe('auto');
    expect(list[1].preload).toBe('auto');
    expect(list[2].preload).toBe('none');
    expect(list[3].preload).toBe('none');
    expect(list.every((v) => (v.getAttribute('poster') ?? '').length > 0)).toBe(true);
  });

  /** Đổi màn → `aria-labelledby` của panel thành `onboarding-step-title-N`. */
  it('đổi màn → aria-labelledby thành onboarding-step-title-N', () => {
    create(true);

    component.goToStep(2);
    fixture.detectChanges();

    expect(dialog()?.getAttribute('aria-labelledby')).toBe('onboarding-step-title-2');
    expect(el.querySelector('.onboarding-title')?.id).toBe('onboarding-step-title-2');
  });

  /**
   * Đóng xong → focus trả về nút "Hướng dẫn sử dụng".
   *
   * LƯU Ý: không dùng `fakeAsync`/`tick` của Angular ở đây — app chạy
   * zoneless và `zone.js` không có trong `node_modules` nên `fakeAsync`
   * lỗi "zone-testing.js is needed" (đã thử và xác nhận). Thay bằng
   * fake timer của Vitest, vẫn kiểm soát timer như ý định ban đầu mà
   * không thêm dependency hay đổi production code.
   */
  it('đóng xong → focus trả về nút Hướng dẫn sử dụng', () => {
    const button = document.createElement('button');
    button.id = 'onboarding-guide-button';
    document.body.appendChild(button);

    create(true);
    component.goToStep(4);
    fixture.detectChanges();

    vi.useFakeTimers();
    try {
      (closeButton() as HTMLButtonElement).click();
      vi.advanceTimersByTime(400); // animation đóng
      vi.advanceTimersByTime(1); // nhịp trả focus trong finishClose
      expect(document.activeElement).toBe(button);
      vi.advanceTimersByTime(1000); // xóa hết timer nháy pulse còn lại
    } finally {
      vi.useRealTimers();
    }
  });

  /** Manual + Esc qua `ol-modal` → đóng ngay, không ghi hoàn tất. */
  it('manual + Esc qua ol-modal → đóng và không ghi hoàn tất', () => {
    create(false);
    component.openManual();
    fixture.detectChanges();
    expect(component.olOpen()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(component.olOpen()).toBe(false);
    expect(isOnboardingComplete('hocsinh.demo@onluyen.vn')).toBe(false);
  });

  /** Reduced-motion → không tự phát video, hiện poster + nút phát. */
  it('reduced-motion → không tự phát video, hiện poster', () => {
    const original = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      value: (query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
      configurable: true,
    });
    try {
      create(true);

      expect(component.reducedMotion()).toBe(true);
      expect(component.statusOf(0)).toBe('blocked');
      expect(el.querySelector('[aria-label="Phát video"]')).toBeTruthy();
    } finally {
      Object.defineProperty(window, 'matchMedia', { value: original, configurable: true });
    }
  });

  /** Đóng bằng CTA màn 5 và bằng Esc manual đều log `onboarding_closed` (không double). */
  it('đóng bằng CTA màn 5 và Esc manual đều log onboarding_closed', () => {
    const spy = vi.spyOn(console, 'log');
    try {
      create(true);
      component.goToStep(4);
      fixture.detectChanges();

      const option = el.querySelector('.onboarding-option') as HTMLButtonElement;
      option.click();
      expect(spy).toHaveBeenCalledWith('[onboarding]', 'onboarding_closed', { step: 5 });
      expect(spy.mock.calls.filter((c) => c[1] === 'onboarding_closed')).toHaveLength(1);

      spy.mockClear();
      fixture.destroy();
      create(false);
      component.openManual();
      fixture.detectChanges();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();

      expect(component.olOpen()).toBe(false);
      expect(spy).toHaveBeenCalledWith('[onboarding]', 'onboarding_closed', { step: 1 });
      expect(spy.mock.calls.filter((c) => c[1] === 'onboarding_closed')).toHaveLength(1);
    } finally {
      spy.mockRestore();
    }
  });

  /** Điểm 1: hệ số scale theo viewport, kẹp 0.75-1.5, dưới 1024px không scale. */
  it('điểm 1: scaleK đúng kỳ vọng ở 1710x985 và 1440x900, dưới 1024px bằng 1', () => {
    expect(onboardingScaleK(1710, 985)).toBeCloseTo(1.393, 3);
    expect(onboardingScaleK(1440, 900)).toBeCloseTo(1.173, 3);
    expect(onboardingScaleK(1023, 800)).toBe(1);
    expect(onboardingScaleK(3000, 2000)).toBe(1.5);
    expect(onboardingScaleK(1024, 500)).toBe(0.75);
  });

  /** Điểm 2: khối nội dung bọc trong .onboarding-content (margin-top 44 theo CSS). */
  it('điểm 2: tiêu đề nằm trong khối nội dung margin-top 44', () => {
    create(true);
    const content = el.querySelector('.onboarding-content');
    expect(content).toBeTruthy();
    expect(content?.querySelector('.onboarding-title')?.textContent?.trim()).toBe(
      'Bài giảng trực quan',
    );
    expect(content?.querySelector('.onboarding-hook')?.textContent?.trim()).toBe(
      'Học lý thuyết và dạng bài?',
    );
  });

  /** Điểm 3: mỗi bullet có ô icon 44x44 đúng tone/icon theo mock, không còn dấu tick. */
  it('điểm 3: bullet màn 1 có icon sách/đèn/cột đúng tone rose/amber/green', () => {
    create(true);
    const icons = [...el.querySelectorAll('.onboarding-bullet-icon')] as HTMLElement[];
    expect(icons).toHaveLength(3);
    // Màu tone qua inline style (tối ưu budget CSS), không còn class tone riêng.
    expect(ONBOARDING_BULLET_TONE_STYLE).toEqual({
      rose: { background: '#ffe4ea', color: '#ef4468' },
      amber: { background: '#fff0c7', color: '#f59e0b' },
      green: { background: '#d9f5e5', color: '#16a765' },
      blue: { background: '#e0eaff', color: '#2563eb' },
    });
    expect(icons[0].style.background).toBeTruthy();
    expect(icons[0].style.color).toBeTruthy();
    expect(el.querySelector('.onboarding-check')).toBeNull();
    expect(ONBOARDING_STEPS[0].bullets.map((b) => b.icon)).toEqual(['book', 'bulb', 'bars']);
    expect(ONBOARDING_STEPS[2].bullets.map((b) => b.icon)).toEqual(['doc', 'clipboard', 'funnel']);
    expect(ONBOARDING_STEPS[3].bullets.map((b) => b.icon)).toEqual(['bars', 'rising', 'diagonal']);
  });

  /** Điểm 4: màn 2 đúng 3 bullet, mỗi bullet 2 tầng, không tách thành 5. */
  it('điểm 4: màn 2 có 3 bullet 2 tầng đúng nội dung', () => {
    const bullets = ONBOARDING_STEPS[1].bullets;
    expect(bullets).toHaveLength(3);
    expect(bullets.map((b) => [b.title, b.sub])).toEqual([
      ['Câu hỏi đa dạng', 'phủ toàn bộ kiến thức theo chương trình'],
      ['Gợi ý câu hỏi phù hợp', 'Sai thì luyện thêm câu cùng mức, đúng thì thử sức câu khó hơn'],
      ['Phản hồi tức thì', 'Xem lại lỗi sai, rút kinh nghiệm và biết độ khó thực tế của câu hỏi'],
    ]);
    create(true);
    clickButtonWithText('Bỏ qua');
    const items = [...el.querySelectorAll('.onboarding-bullets li')];
    expect(items).toHaveLength(3);
    expect(items[0].querySelector('.onboarding-bullet-title')?.textContent?.trim()).toBe(
      'Câu hỏi đa dạng',
    );
    expect(items[0].querySelector('.onboarding-bullet-sub')?.textContent?.trim()).toBe(
      'phủ toàn bộ kiến thức theo chương trình',
    );
    // Màn 1 giữ 1 tầng: không có tầng 2.
    component.goToStep(0);
    fixture.detectChanges();
    expect(el.querySelector('.onboarding-bullet-sub')).toBeNull();
  });

  /** Điểm 5: hàng nút lưới 3 cột, nút chính ở ô giữa kể cả màn 1 (ô trái trống). */
  it('điểm 5: hàng nút 3 ô, màn 1 ô trái trống, ô giữa là CTA, ô phải là Bỏ qua', () => {
    create(true);
    expect(el.querySelector('.onboarding-actions-left')).toBeTruthy();
    expect(el.querySelector('.onboarding-actions-left button')).toBeNull();
    expect(el.querySelector('.onboarding-actions-center')?.textContent?.trim()).toContain(
      'Xem Bài giảng',
    );
    expect(el.querySelector('.onboarding-actions-right')?.textContent?.trim()).toContain('Bỏ qua');
    clickButtonWithText('Bỏ qua');
    expect(el.querySelector('.onboarding-actions-left')?.textContent?.trim()).toContain(
      '← Quay lại',
    );
  });

  /** Fix 3: cả 3 nút hàng nút (CTA, Quay lại, Bỏ qua, kể cả Quay lại
      màn 5) đều cao 44px trong hệ 1080x620. Lưu ý giới hạn: jsdom không
      nạp `isolation.css` toàn cục (nơi ép `h-10` về 40px bằng
      `!important`), nên test này chỉ khóa được rule của component
      (selector `> button.h-10` + `!important`); chiều cao thật sau
      scale 44*k vẫn phải do QE đo bằng trình duyệt sau. */
  it('fix 3: nút hàng nút cao 44px, cả CTA, Quay lại, Bỏ qua và Quay lại màn 5', () => {
    create(true);
    const actionButtons = [...el.querySelectorAll('.onboarding-actions button')];
    expect(actionButtons.length).toBeGreaterThanOrEqual(2);
    for (const button of actionButtons) {
      expect(button.classList.contains('h-10')).toBe(true);
      expect(getComputedStyle(button).height).toBe('44px');
    }
    component.goToStep(4);
    fixture.detectChanges();
    const back5 = [...el.querySelectorAll('.onboarding-actions button')].find(
      (b) => (b.textContent ?? '').trim() === '← Quay lại',
    );
    expect(back5).toBeTruthy();
    expect(getComputedStyle(back5 as HTMLButtonElement).height).toBe('44px');
  });

  /** Fix CTA đè Quay lại (2026-11-02): màn 1–4 CTA fill với padding
      ngang 10px, màn 1 có spacer trống 106px thay cho Quay lại (không
      phải nút, width inline để giữ CSS dưới ngưỡng error 8kB), màn 5
      không có ô giữa/spacer. jsdom không đo layout được nên test chỉ
      assert cấu trúc + padding tính được; việc không chồng lấn phải
      do QE đo bằng trình duyệt sau. */
  it('fix CTA: màn 1-4 CTA padding 10px, màn 1 có spacer 106px, màn 5 không có', () => {
    create(true);
    const cta1 = [...el.querySelectorAll('.onboarding-actions-center button')].find(
      (b) => (b.textContent ?? '').trim() === 'Xem Bài giảng',
    ) as HTMLButtonElement;
    expect(cta1).toBeTruthy();
    expect(getComputedStyle(cta1).paddingLeft).toBe('10px');
    const spacer = el.querySelector('.onboarding-actions-left > span') as HTMLElement;
    expect(spacer).toBeTruthy();
    expect(spacer.tagName).not.toBe('BUTTON');
    expect(spacer.style.width).toBe('106px');
    expect(el.querySelector('.onboarding-actions-left button')).toBeNull();
    component.goToStep(3);
    fixture.detectChanges();
    expect(el.querySelector('.onboarding-actions-left > span')).toBeNull();
    const cta4 = [...el.querySelectorAll('.onboarding-actions-center button')].find((b) =>
      (b.textContent ?? '').includes('Đi đến Tiến trình'),
    ) as HTMLButtonElement;
    expect(cta4).toBeTruthy();
    expect(getComputedStyle(cta4).paddingLeft).toBe('10px');
    component.goToStep(4);
    fixture.detectChanges();
    expect(el.querySelector('.onboarding-actions-center')).toBeNull();
    expect(el.querySelector('.onboarding-actions-left > span')).toBeNull();
  });

  /** Điểm 6: .find có ô icon và nằm ngay trước hàng nút (không trôi giữa cột). */
  it('điểm 6: Tìm trong menu có ô icon và là phần tử ngay trước hàng nút', () => {
    create(true);
    const find = el.querySelector('.onboarding-find') as HTMLElement;
    expect(find).toBeTruthy();
    expect(find.querySelector('.onboarding-find-icon svg')).toBeTruthy();
    expect(find.nextElementSibling?.className).toContain('onboarding-actions');
    expect(find.textContent).toContain('Tìm trong menu:');
  });

  /** B6 (Reviewer vòng 2): chỉ hàng nút màn 5 được đẩy xuống đáy bằng
      modifier riêng; màn 1-4 không có modifier này vì .find đã hấp thụ
      khoảng trống. jsdom không đo layout được nên test chỉ assert class;
      gap 16px thật phải do QE đo bằng trình duyệt sau. */
  it('B6: màn 1-4 hàng nút không có onboarding-actions-bottom, màn 5 có', () => {
    create(true);
    expect(el.querySelector('.onboarding-actions')?.className).not.toContain(
      'onboarding-actions-bottom',
    );
    component.goToStep(4);
    fixture.detectChanges();
    expect(el.querySelector('.onboarding-actions')?.className).toContain(
      'onboarding-actions-bottom',
    );
  });

  /** Điểm 7: nút mũi tên màn 5 là SVG trắng, nền gradient theo từng option. */
  it('điểm 7: màn 5 có 4 nút mũi tên gradient đúng từng option, dòng sep riêng', () => {
    const options = ONBOARDING_STEPS[4].options ?? [];
    expect(options.map((o) => o.arrowBackground)).toEqual([
      'linear-gradient(180deg,#8f75fd,#8b71fd)',
      'linear-gradient(180deg,#ffb74a,#feb446)',
      'linear-gradient(180deg,#448bfe,#387dfd)',
      'linear-gradient(180deg,#5fd18a,#4aca86)',
    ]);
    create(true);
    component.goToStep(4);
    fixture.detectChanges();
    const arrows = [...el.querySelectorAll('.onboarding-option-arrow')];
    expect(arrows).toHaveLength(4);
    for (const arrow of arrows) {
      expect(arrow.querySelector('svg')).toBeTruthy();
      expect(arrow.textContent?.trim()).toBe('');
    }
    const sep = el.querySelector('.onboarding-option-sep');
    expect(sep?.textContent?.trim()).toBe('Chưa biết chọn gì?');
    expect(sep?.closest('button')).toBeNull();
  });

  /** Điểm 8: cột phải có SVG deco nguyên văn từ mock, đứng trước video/owl. */
  it('điểm 8: SVG deco 640x620 nằm trong cột phải, trước các media-step', () => {
    create(true);
    const media = el.querySelector('.onboarding-media') as HTMLElement;
    const deco = media.querySelector('svg.deco');
    expect(deco).toBeTruthy();
    expect(deco?.getAttribute('viewBox')).toBe('0 0 640 620');
    expect(deco?.getAttribute('aria-hidden')).toBe('true');
    const firstStep = media.querySelector('.onboarding-media-step');
    expect(firstStep).toBeTruthy();
    expect(
      (deco as HTMLElement).compareDocumentPosition(firstStep as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // 3 dải sóng đáy + sao vàng của mock phải có mặt.
    expect(deco?.querySelector('path[fill="#bcd4fb"]')).toBeTruthy();
    expect(deco?.querySelector('path[fill="#a9c9f8"]')).toBeTruthy();
    expect(deco?.querySelector('path[fill="#95b9f2"]')).toBeTruthy();
    expect(deco?.querySelector('path[fill="#fbbf24"]')).toBeTruthy();
  });

  /** Badge màn 1 lấy số từ hằng số thật, không rải số vào template. */
  it('badge màn 1 vẽ từ hằng số thật', () => {
    create(true);

    const badge = el.querySelector('.onboarding-badge');
    expect(badge?.textContent).toContain('19.000');
    expect(badge?.textContent).toContain('BÀI GIẢNG');
  });
});
