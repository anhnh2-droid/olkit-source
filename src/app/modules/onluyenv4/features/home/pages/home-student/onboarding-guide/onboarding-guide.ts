import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { OlModal } from '@edmicro/olkit/modal';
import { AuthService } from '../../../../../core/services/auth.service';

/**
 * Pop-up hướng dẫn 4 bước "Khám phá 4 bước tự học cùng Ôn Luyện".
 *
 * Dựng lại từ file user gửi (`onboarding-popup.html`, 2026-11-30), thay thế
 * HOÀN TOÀN modal onboarding 5 màn cũ (`onboarding-modal/`, đã xóa):
 * pop-up này là pop-up onboarding DUY NHẤT — vừa tự mở lần đầu vào trang
 * chủ, vừa mở lại bằng tay từ nút "Xem hướng dẫn" ở hàng "Gợi ý khám phá".
 *
 * ## Bọc `ol-modal` như modal cũ
 *
 * `title=""` + `[showClose]="false"` tắt header mặc định; `<div footer>`
 * rỗng chặn nút "Đóng" mặc định (khung footer bị ẩn bằng CSS). Nút X tự vẽ
 * trong nội dung theo CSS `.close` của file gốc. `ol-modal` lo backdrop,
 * Esc và focus trap — file gốc không có nút đóng nên đây là phần bổ sung
 * (xem báo cáo Dev).
 *
 * Panel của `ol-modal` nằm trong template của chính nó nên CSS dùng
 * `ViewEncapsulation.None`, nhưng MỌI selector đều bắt đầu bằng
 * `.og-host` (class đặt trên host) hoặc dùng class duy nhất
 * tiền tố `og-` nên không rò ra component khác — trừ `@keyframes`,
 * vốn là global theo tên duy nhất tiền tố `og-`. KHÔNG sửa
 * `projects/olkit/modal`. Chiều rộng panel lấy theo công thức của file gốc
 * (`min(1060px, 100%, (100vh - 330px) * 1.78 + 296px)`).
 *
 * ## Hoàn tất (giữ quy tắc của modal cũ)
 *
 * "Hoàn tất" = bấm "Đóng" ở bước 4 (nút "Xem tiếp" đổi thành "Đóng").
 * CTA từng bước chỉ điều hướng rồi đóng, KHÔNG ghi hoàn tất — lần sau vào
 * Home vẫn tự mở lại. Đóng bằng X / backdrop / Esc cũng không ghi hoàn
 * tất. Trạng thái lưu localStorage với cùng key cũ `onboarding_v1:<email>`
 * để học sinh đã hoàn tất modal cũ không bị mở lại; email lấy từ
 * `AuthService.user().subtitle` làm proxy cho userId (như modal cũ).
 *
 * ## Lệch khỏi file gốc (đều ghi trong báo cáo Dev)
 *
 * - `.desc`: file định nghĩa `desc` cho từng bước + CSS `.desc` nhưng
 *   KHÔNG có phần tử nào render nó. Hiển thị desc dưới stage video.
 *   File có HAI quy tắc `.desc` mâu thuẫn nhau (quy tắc đầu mang
 *   `!important`, quy tắc sau đặt giữa stage và actions); dùng quy tắc
 *   sau (chú thích giữa video, căn giữa, Baloo 2 700 20px) vì đó là vị
 *   trí phần tử thật sự đứng.
 * - Connector trên mobile: file đặt `.link i{height:100%!important}` ở
 *   media ≤760px, tức mọi connector luôn đầy — CSS này thắng cả style
 *   inline mà JS đặt, nên tiến độ video không hiện được. Dùng biến
 *   `--p` (phần trăm) + CSS theo hướng: dọc thì đầy theo chiều cao,
 *   ngang thì đầy theo chiều rộng.
 * - Stepper mobile của file tràn ở ≤~500px (bước 4 bị cắt ở 390px, đã
 *   đo từ bản render gốc): dưới 480px cho connector co lại và vòng số
 *   nhỏ xuống 36px để vừa khung.
 * - Nút "Xem tiếp" trong file luôn bấm được (JS gỡ `disabled` ngay lần
 *   render đầu); giữ vậy, chỉ thêm vòng vàng nhấp nháy khi đã xem hết
 *   video của bước hiện tại.
 */

/** Key localStorage theo spec cũ, với email làm proxy cho userId. */
export function onboardingGuideStorageKey(userEmail: string): string {
  return `onboarding_v1:${userEmail}`;
}

/** Học sinh này đã hoàn tất onboarding chưa (đọc localStorage, lỗi thì coi như chưa). */
export function isOnboardingGuideComplete(userEmail: string): boolean {
  try {
    return localStorage.getItem(onboardingGuideStorageKey(userEmail)) === 'done';
  } catch {
    return false;
  }
}

/** Ghi nhận hoàn tất onboarding cho học sinh này (lỗi localStorage thì bỏ qua). */
export function markOnboardingGuideComplete(userEmail: string): void {
  try {
    localStorage.setItem(onboardingGuideStorageKey(userEmail), 'done');
  } catch {
    // Kho không ghi được — lần sau vào Home sẽ tự mở lại, không vỡ màn.
  }
}

export interface OnboardingGuideStep {
  id: string;
  label: string;
  sub: string;
  cta: string;
  video: string;
  poster: string;
  desc: string;
  /** Route trong app (điều hướng nội bộ, không mở app.onluyen.vn). */
  route: string;
}

const ASSET = 'assets/images/onluyenv4/onboarding';

/**
 * 4 bước, nội dung lấy từ file gốc (label/sub/cta/desc nguyên văn).
 * Video dùng asset sẵn có trong repo; route trong app lấy từ modal cũ
 * (cả 4 đích đều có route: lessons/practice/tests/progress).
 */
export const ONBOARDING_GUIDE_STEPS: OnboardingGuideStep[] = [
  {
    id: 'lessons',
    label: 'Xem bài giảng',
    sub: 'Học kiến thức mới qua video bài giảng',
    cta: 'Học ngay',
    video: `${ASSET}/screen1-bai-giang.mp4`,
    poster: `${ASSET}/screen1-final-frame.jpeg`,
    desc: 'Học cùng thầy cô giàu kinh nghiệm, đủ mọi kiến thức và dạng bài.',
    route: '/onluyenv4/self-study/lessons',
  },
  {
    id: 'practice',
    label: 'Tự luyện',
    sub: 'Luyện tập chuyên sâu từng dạng bài',
    cta: 'Luyện ngay',
    video: `${ASSET}/screen2-tu-luyen.mp4`,
    poster: `${ASSET}/screen2-final-frame.jpeg`,
    desc: 'Luyện tập ngay sau khi học để nhớ lâu hơn.',
    route: '/onluyenv4/self-study/practice',
  },
  {
    id: 'tests',
    label: 'Bài kiểm tra',
    sub: 'Thử sức với đề thi thật',
    cta: 'Thử ngay',
    video: `${ASSET}/screen3-kiem-tra.mp4`,
    poster: `${ASSET}/screen3-final-frame.jpeg`,
    desc: 'Làm bài kiểm tra để biết mình đã nắm chắc đến đâu.',
    route: '/onluyenv4/self-study/tests',
  },
  {
    id: 'progress',
    label: 'Theo dõi tiến độ',
    sub: 'Theo sát kết quả, học đúng chỗ cần',
    cta: 'Xem tiến độ',
    video: `${ASSET}/screen4-tien-trinh.mp4`,
    poster: `${ASSET}/screen4-final-frame.jpeg`,
    desc: 'Nắm chắc kết quả, biết cần học gì tiếp theo.',
    route: '/onluyenv4/progress',
  },
];

@Component({
  selector: 'app-onboarding-guide',
  standalone: true,
  imports: [OlModal],
  templateUrl: './onboarding-guide.html',
  styleUrl: './onboarding-guide.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'og-host' },
})
export class OnboardingGuide {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  /** Trang chủ có cho tự mở khi vào Home không (HomeStudent truyền `true`). */
  readonly autoOpen = input(false);

  /** Trạng thái `isOpen` của `ol-modal`. */
  readonly isOpen = signal(false);

  readonly steps = ONBOARDING_GUIDE_STEPS;
  readonly step = signal(0);
  /** Đã xem hết video của từng bước chưa (đánh dấu khi video `ended`). */
  readonly watched = signal<boolean[]>([false, false, false, false]);
  /** Tiến độ video của bước hiện tại, 0–100 (đổ đầy connector). */
  readonly progress = signal(0);
  /** Có tiếng không (mặc định tắt tiếng, không bất ngờ ở nơi công cộng). */
  readonly soundOn = signal(false);
  /** Hiện nút phát giữa video (tạm dừng / đã xem hết / autoplay bị chặn / lỗi). */
  readonly showPlay = signal(true);

  readonly currentStep = computed(() => this.steps[this.step()] ?? this.steps[0]);
  readonly isLastStep = computed(() => this.step() === this.steps.length - 1);

  /** Email proxy cho userId, dùng làm hậu tố key localStorage. */
  readonly userEmail = computed(() => this.auth.user().subtitle);

  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('guideVideo');

  constructor() {
    // Khi mở hoặc đổi bước: gắn `aria-labelledby` lên panel của `ol-modal`
    // (nó chỉ có `aria-label`), rồi phát video của bước hiện tại.
    effect(() => {
      if (!this.isOpen()) return;
      const step = this.step();
      this.syncPanelLabel();
      this.loadVideo(step);
    });
  }

  ngOnInit(): void {
    if (this.autoOpen() && !isOnboardingGuideComplete(this.userEmail())) {
      this.open();
    }
  }

  ngOnDestroy(): void {
    this.pauseVideo();
  }

  /** Mở lại từ bước 1 bằng nút "Xem hướng dẫn" — không ảnh hưởng trạng thái hoàn tất. */
  openManual(): void {
    this.open();
  }

  /** Sang bước kế ("Xem tiếp"); bước cuối thì "Đóng" = ghi hoàn tất. */
  next(): void {
    if (this.isLastStep()) {
      markOnboardingGuideComplete(this.userEmail());
      this.close();
      return;
    }
    this.step.update((s) => Math.min(this.steps.length - 1, s + 1));
  }

  /** Về bước trước (nút "← Quay lại"). */
  back(): void {
    this.step.update((s) => Math.max(0, s - 1));
  }

  /** CTA từng bước: điều hướng trong app rồi đóng, KHÔNG ghi hoàn tất. */
  stepCta(): void {
    const route = this.currentStep().route;
    this.close();
    void this.router.navigateByUrl(route);
  }

  /** Nút X tự vẽ — đóng, không ghi hoàn tất. */
  closeByX(): void {
    this.close();
  }

  /** `ol-modal` báo model đổi (Esc / click nền, hoặc chính mình tắt). */
  onOlModalChange(open: boolean): void {
    if (open) return;
    this.pauseVideo();
    this.isOpen.set(false);
  }

  /** Phần trăm đầy của connector sau bước `index` (0–100). */
  linkFill(index: number): number {
    if (index < this.step()) return 100;
    if (index === this.step()) return this.progress();
    return 0;
  }

  /** Bấm vào video / nút phát: phát lại từ đầu nếu đã hết, không thì phát/tạm dừng. */
  togglePlay(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video) return;
    if (video.ended) video.currentTime = 0;
    if (video.paused) {
      this.playVideoElement(video);
    } else {
      video.pause();
    }
  }

  /** Bật/tắt tiếng (ghi nhớ qua các bước trong cùng lần mở). */
  toggleSound(): void {
    const video = this.videoRef()?.nativeElement;
    const on = !this.soundOn();
    this.soundOn.set(on);
    if (video) video.muted = !on;
    if (video && on && video.paused && !video.ended) this.playVideoElement(video);
  }

  /** Video đang phát: cập nhật tiến độ cho connector. */
  onTimeUpdate(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video || !video.duration) return;
    this.progress.set((video.currentTime / video.duration) * 100);
  }

  /** Video phát xong một lượt: đánh dấu đã xem + hiện nút phát lại. */
  onVideoEnded(): void {
    this.progress.set(100);
    this.watched.update((w) => w.map((v, i) => (i === this.step() ? true : v)));
    this.showPlay.set(true);
  }

  /** Video bắt đầu phát: ẩn nút phát. */
  onVideoPlay(): void {
    this.showPlay.set(false);
  }

  /** Video tạm dừng (bấm video / hết / lỗi): hiện nút phát. */
  onVideoPause(): void {
    this.showPlay.set(true);
  }

  /** Video lỗi tải: vẫn hiện poster + nút phát, "Xem tiếp" luôn đi tiếp được. */
  onVideoError(): void {
    this.showPlay.set(true);
  }

  private open(): void {
    if (this.isOpen()) return;
    this.step.set(0);
    this.watched.set([false, false, false, false]);
    this.progress.set(0);
    this.soundOn.set(false);
    this.showPlay.set(true);
    this.isOpen.set(true);
  }

  private close(): void {
    this.pauseVideo();
    this.isOpen.set(false);
  }

  private loadVideo(index: number): void {
    const video = this.videoRef()?.nativeElement;
    if (!video) return;
    this.progress.set(0);
    this.showPlay.set(true);
    try {
      video.src = this.steps[index].video;
      video.currentTime = 0;
    } catch {
      // Video chưa sẵn — phát tiếp, `error` sẽ xử lý nếu lỗi thật.
    }
    if (this.prefersReducedMotion()) return;
    this.playVideoElement(video);
  }

  private playVideoElement(video: HTMLVideoElement): void {
    video.muted = !this.soundOn();
    let played: unknown;
    try {
      played = video.play();
    } catch {
      // jsdom / trình duyệt chặn đồng bộ: hiện poster + nút phát.
      this.showPlay.set(true);
      return;
    }
    if (played && typeof (played as Promise<void>).catch === 'function') {
      (played as Promise<void>).catch(() => this.showPlay.set(true));
    }
  }

  private pauseVideo(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video) return;
    try {
      video.pause();
    } catch {
      // Video chưa tải — không có gì để dừng.
    }
  }

  private prefersReducedMotion(): boolean {
    try {
      return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      return false;
    }
  }

  /** Gắn `aria-labelledby` lên panel của `ol-modal` (nó chỉ có `aria-label`). */
  private syncPanelLabel(): void {
    const dialog = this.hostEl.nativeElement.querySelector('[role="dialog"]');
    if (!dialog) return;
    dialog.setAttribute('aria-labelledby', 'og-title');
    dialog.removeAttribute('aria-label');
  }
}
