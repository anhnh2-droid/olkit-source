import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlModal } from '@edmicro/olkit/modal';
import { AuthService } from '../../../../../core/services/auth.service';

/**
 * Modal onboarding 5 màn cho học sinh (cơ chế A trong mock
 * `reference/mock-onboarding-A.html`).
 *
 * Nội dung 5 màn lấy NGUYÊN VĂN từ mock, đặt trong `ONBOARDING_STEPS` —
 * không inline vào template, không diễn đạt lại. Số liệu trong badge là
 * số thật do user chốt ngày 2026-11-04 (xem `ONBOARDING_BADGE_STATS`).
 *
 * ## Vì sao bọc `ol-modal` mà vẫn cần CSS với `ViewEncapsulation.None`
 *
 * `ol-modal` không có size 1080x620 (xl là 1152px, lg là 896px) và panel
 * của nó nằm trong template của chính nó, nên CSS encapsulation thường
 * của component này không chạm tới panel được. File
 * `onboarding-modal.css` dùng `None` nhưng MỌI selector đều bắt đầu bằng
 * `.onboarding-modal-host` (class đặt trên host của component này) nên
 * không rò ra component khác — trừ `@keyframes`, vốn là global theo tên
 * duy nhất tiền tố `onboarding-`. KHÔNG sửa `projects/olkit/modal`.
 *
 * ## Vì sao không dùng nút X / header mặc định của `ol-modal`
 *
 * `title=""` + `[showClose]="false"` tắt hẳn header mặc định (xem
 * `showDefaultHeader` trong `modal.component.ts`), và footer-frame luôn
 * render nên phải chiếu một `<div footer>` rỗng (CSS ẩn khung đó) để
 * không lọt nút "Đóng" mặc định. Nút X của onboarding tự vẽ trong nội
 * dung, vị trí góc phải trên cột minh hoạ như mock, và chỉ hiện khi
 * được phép đóng (xem `closeVisible`).
 *
 * ## Đóng/mở và animation thu nhỏ về nút "Hướng dẫn sử dụng"
 *
 * `ol-modal` dùng `@if (isOpen)` nên tắt `isOpen` là DOM biến mất ngay
 * — không chạy được animation đóng. Vì vậy component này giữ
 * `olOpen=true` trong suốt 0,4s animation đóng (signal `closing`), rồi
 * mới tắt thật. Khi mở, mount trước rồi chạy animation mở 0,55s qua
 * class `onboarding-opening` trên host. Gốc thu phóng
 * (`--onboarding-origin`) tính từ `getBoundingClientRect()` của nút
 * `#onboarding-guide-button` so với panel, đúng như mock tính từ nút
 * help. `prefers-reduced-motion` thì bỏ hết animation.
 *
 * ## Quy tắc hoàn tất (prototype)
 *
 * "Hoàn tất" = đóng bằng X ở màn 5, hoặc bấm một lựa chọn ở màn 5.
 * CTA ở màn 1-4 chỉ điều hướng và đóng, KHÔNG ghi hoàn tất — lần sau
 * vào Home vẫn tự mở lại. Trạng thái lưu localStorage với key
 * `onboarding_v1:<email>`; KHÔNG dùng `StorageService` vì nó gắn tiền
 * tố `onluyenv4.` vào key, lệch key trong spec. Email lấy từ
 * `AuthService.user().subtitle` làm proxy cho userId: bản thật chưa có
 * userId (chỉ có `DEMO_USERS` name + subtitle), nên đổi thiết bị hay
 * trình duyệt sẽ hiện lại, và bản thật phải lưu phía server.
 */

/** Event tracking của onboarding — prototype, chỉ `console.log`. */
export function trackOnboarding(event: string, payload: Record<string, unknown>): void {
  // Không có analytics service sẵn trong module; không thêm thư viện.
  // Bản thật thay hàm này bằng service analytics mà vẫn giữ nguyên tên
  // event và payload.
  console.log('[onboarding]', event, payload);
}

/**
 * Hệ số scale modal theo viewport (điểm 1, layout gốc 1080x620).
 * Dưới 1024px giữ phương án cũ (1 cột, ẩn minh hoạ) nên không scale.
 * Ví dụ: 1710x985 -> min(1.393, 1.398) = 1.393; 1440x900 -> 1.173.
 */
export function onboardingScaleK(innerWidth: number, innerHeight: number): number {
  if (innerWidth < 1024) return 1;
  const raw = Math.min((innerWidth * 0.88) / 1080, (innerHeight * 0.88) / 620);
  return Math.min(1.5, Math.max(0.75, raw));
}

/** Key localStorage theo spec, với email làm proxy cho userId. */
export function onboardingStorageKey(userEmail: string): string {
  return `onboarding_v1:${userEmail}`;
}

/** Học sinh này đã hoàn tất onboarding chưa (đọc localStorage, lỗi thì coi như chưa). */
export function isOnboardingComplete(userEmail: string): boolean {
  try {
    return localStorage.getItem(onboardingStorageKey(userEmail)) === 'done';
  } catch {
    return false;
  }
}

/** Ghi nhận hoàn tất onboarding cho học sinh này (lỗi localStorage thì bỏ qua). */
export function markOnboardingComplete(userEmail: string): void {
  try {
    localStorage.setItem(onboardingStorageKey(userEmail), 'done');
  } catch {
    // Kho không ghi được — lần sau vào Home sẽ tự mở lại, không vỡ màn.
  }
}

// Số liệu thật do user chốt ngày 2026-11-04 (trước đây là số tạm)
export const ONBOARDING_BADGE_STATS = {
  lessons: '19.000',
  practiceQuestions: '380.000',
  tests: '13.000',
  levels: '5',
} as const;

export interface OnboardingMenuRef {
  /** Nhãn "Tìm trong menu:" — mock vẽ phần này như một dòng riêng. */
  parts: string[];
}

export interface OnboardingStepCta {
  label: string;
  route: string;
  target: string;
}

export interface OnboardingStepOption {
  id: string;
  title: string;
  description: string;
  /** `null` = "Tự khám phá": đóng modal, ở lại Home. */
  route: string | null;
  target: string;
  /** Gradient + shadow của nút mũi tên tròn màn 5, lấy từ mock (điểm 7). */
  arrowBackground: string;
  arrowShadow: string;
}

export type OnboardingBulletTone = 'rose' | 'amber' | 'green' | 'blue';

/** Màu ô icon bullet theo mock (điểm 3); dùng inline style để tiết kiệm budget CSS. */
export const ONBOARDING_BULLET_TONE_STYLE: Record<
  OnboardingBulletTone,
  { background: string; color: string }
> = {
  rose: { background: '#ffe4ea', color: '#ef4468' },
  amber: { background: '#fff0c7', color: '#f59e0b' },
  green: { background: '#d9f5e5', color: '#16a765' },
  blue: { background: '#e0eaff', color: '#2563eb' },
};
export type OnboardingBulletIcon =
  'book' | 'bulb' | 'bars' | 'target' | 'doc' | 'clipboard' | 'funnel' | 'rising' | 'diagonal';

export interface OnboardingBullet {
  /** Dòng chính: bullet 1 tầng = toàn bộ text; bullet 2 tầng = tầng 1 đậm. */
  title: string;
  /** Tầng 2 mảnh nhạt hơn (chỉ màn 2, điểm 4). */
  sub?: string;
  /** Icon copy từ thẻ .ic trong mock, không tự vẽ lại. */
  icon: OnboardingBulletIcon;
  tone: OnboardingBulletTone;
}

export interface OnboardingStep {
  id: string;
  eyebrow: string;
  hook?: string;
  title: string;
  bullets: OnboardingBullet[];
  menu?: OnboardingMenuRef;
  cta?: OnboardingStepCta;
  video?: string;
  poster?: string;
  owl?: string;
  /** Dừng lần phát thứ 2 ở giây này (chỉ màn 4: 6,35s trong mock). */
  stopAtSeconds?: number;
  options?: OnboardingStepOption[];
}

const ASSET = 'assets/images/onluyenv4/onboarding';

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'lessons',
    eyebrow: 'Giới thiệu tính năng',
    hook: 'Học lý thuyết và dạng bài?',
    title: 'Bài giảng trực quan',
    bullets: [
      { title: 'Bám sát sách giáo khoa, đủ các dạng bài', icon: 'book', tone: 'rose' },
      { title: 'Bài tập củng cố gắn ngay sau mỗi bài giảng', icon: 'bulb', tone: 'amber' },
      { title: 'Thầy cô dạy kĩ năng giải bài, không dạy học tủ', icon: 'bars', tone: 'green' },
    ],
    menu: { parts: ['Tự học', 'Bài giảng'] },
    cta: {
      label: 'Xem Bài giảng',
      route: '/onluyenv4/self-study/lessons',
      target: 'lessons',
    },
    video: `${ASSET}/screen1-bai-giang.mp4`,
    poster: `${ASSET}/screen1-final-frame.jpeg`,
    owl: `${ASSET}/o-tablet.svg`,
  },
  {
    id: 'practice',
    eyebrow: 'Giới thiệu tính năng',
    hook: 'Muốn luyện đúng phần mình cần?',
    title: 'Tự luyện cá nhân hoá',
    bullets: [
      {
        title: 'Câu hỏi đa dạng',
        sub: 'phủ toàn bộ kiến thức theo chương trình',
        icon: 'book',
        tone: 'rose',
      },
      {
        title: 'Gợi ý câu hỏi phù hợp',
        sub: 'Sai thì luyện thêm câu cùng mức, đúng thì thử sức câu khó hơn',
        icon: 'target',
        tone: 'amber',
      },
      {
        title: 'Phản hồi tức thì',
        sub: 'Xem lại lỗi sai, rút kinh nghiệm và biết độ khó thực tế của câu hỏi',
        icon: 'bars',
        tone: 'green',
      },
    ],
    menu: { parts: ['Tự học', 'Tự luyện'] },
    cta: {
      label: 'Luyện tập ngay',
      route: '/onluyenv4/self-study/practice',
      target: 'practice',
    },
    video: `${ASSET}/screen2-tu-luyen.mp4`,
    poster: `${ASSET}/screen2-final-frame.jpeg`,
    owl: `${ASSET}/o-check.svg`,
  },
  {
    id: 'tests',
    eyebrow: 'Giới thiệu tính năng',
    hook: 'Sắp thi, muốn thử sức thật?',
    title: 'Kiểm tra sát đề thi',
    bullets: [
      { title: 'Đề bám sát cấu trúc đề thi thật', icon: 'doc', tone: 'blue' },
      { title: 'Chấm điểm và chữa chi tiết', icon: 'clipboard', tone: 'green' },
      { title: 'Chọn đề theo tỉnh, kì thi hoặc chủ đề kiến thức', icon: 'funnel', tone: 'amber' },
    ],
    menu: { parts: ['Tự học', 'Kiểm tra'] },
    cta: {
      label: 'Kiểm tra ngay',
      route: '/onluyenv4/self-study/tests',
      target: 'tests',
    },
    video: `${ASSET}/screen3-kiem-tra.mp4`,
    poster: `${ASSET}/screen3-final-frame.jpeg`,
    owl: `${ASSET}/o-wink.svg`,
  },
  {
    id: 'progress',
    eyebrow: 'Giới thiệu tính năng',
    hook: 'Biết mình tiến bộ đến đâu?',
    title: 'Tiến trình rõ ràng',
    bullets: [
      { title: 'Chi tiết độ thành thạo của từng chủ đề', icon: 'bars', tone: 'green' },
      { title: 'Kết quả được cập nhật liên tục', icon: 'rising', tone: 'blue' },
      {
        title: 'Gợi ý bài luyện dựa trên mức độ thành thạo, bấm vào là đến đúng câu hỏi',
        icon: 'diagonal',
        tone: 'amber',
      },
    ],
    menu: { parts: ['Tiến trình học tập'] },
    cta: {
      label: 'Đi đến Tiến trình',
      route: '/onluyenv4/progress',
      target: 'progress',
    },
    video: `${ASSET}/screen4-tien-trinh.mp4`,
    poster: `${ASSET}/screen4-final-frame.jpeg`,
    owl: `${ASSET}/o-grad.svg`,
    stopAtSeconds: 6.35,
  },
  {
    id: 'start',
    eyebrow: 'Giới thiệu tính năng',
    title: 'Bạn muốn bắt đầu từ đâu?',
    bullets: [],
    owl: `${ASSET}/o-wave.svg`,
    options: [
      {
        id: 'practice',
        title: 'Tự luyện',
        description: 'Luyện tập để củng cố kiến thức',
        route: '/onluyenv4/self-study/practice',
        target: 'practice',
        arrowBackground: 'linear-gradient(180deg,#8f75fd,#8b71fd)',
        arrowShadow: '0 4px 10px rgba(139,113,253,.4)',
      },
      {
        id: 'tests',
        title: 'Kiểm tra',
        description: 'Thử sức và đánh giá kết quả học tập',
        route: '/onluyenv4/self-study/tests',
        target: 'tests',
        arrowBackground: 'linear-gradient(180deg,#ffb74a,#feb446)',
        arrowShadow: '0 4px 10px rgba(254,182,73,.45)',
      },
      {
        id: 'lessons',
        title: 'Bài giảng',
        description: 'Học và hiểu kiến thức mới',
        route: '/onluyenv4/self-study/lessons',
        target: 'lessons',
        arrowBackground: 'linear-gradient(180deg,#448bfe,#387dfd)',
        arrowShadow: '0 4px 10px rgba(59,132,255,.4)',
      },
      {
        id: 'explore',
        title: 'Tự khám phá',
        description: 'Xem trang chủ và khám phá thêm nội dung',
        route: null,
        target: 'explore',
        arrowBackground: 'linear-gradient(180deg,#5fd18a,#4aca86)',
        arrowShadow: '0 4px 10px rgba(74,202,134,.45)',
      },
    ],
  },
];

/**
 * Badge góc trái cột minh hoạ, vẽ từ số thật.
 *
 * Mock vẽ badge thành 3 dòng (HƠN / số / đơn vị, riêng màn 4 là
 * ĐO BẰNG / 5 / MỨC). Màn 5 không có badge.
 */
export function onboardingBadge(step: OnboardingStep): {
  prefix: string;
  value: string;
  suffix: string;
} | null {
  switch (step.id) {
    case 'lessons':
      return { prefix: 'HƠN', value: ONBOARDING_BADGE_STATS.lessons, suffix: 'BÀI GIẢNG' };
    case 'practice':
      return {
        prefix: 'HƠN',
        value: ONBOARDING_BADGE_STATS.practiceQuestions,
        suffix: 'CÂU HỎI TỰ LUYỆN',
      };
    case 'tests':
      return { prefix: 'HƠN', value: ONBOARDING_BADGE_STATS.tests, suffix: 'ĐỀ KIỂM TRA' };
    case 'progress':
      return { prefix: 'ĐO BẰNG', value: ONBOARDING_BADGE_STATS.levels, suffix: 'MỨC' };
    default:
      return null;
  }
}

type VideoStatus = 'idle' | 'playing' | 'done' | 'blocked' | 'error';
type OpenTrigger = 'auto' | 'manual';

@Component({
  selector: 'app-onboarding-modal',
  standalone: true,
  imports: [OlModal, OlButton],
  templateUrl: './onboarding-modal.html',
  styleUrl: './onboarding-modal.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'onboarding-modal-host',
    '[class.onboarding-opening]': 'olOpen() && !closing() && !reducedMotion()',
    '[class.onboarding-closing]': 'closing() && !reducedMotion()',
    '[style.--onboarding-k]': 'scaleKText()',
  },
})
export class OnboardingModal {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  /** Trang chủ có cho tự mở khi vào Home không (HomeStudent truyền `true`). */
  readonly autoOpen = input(false);

  /** Trạng thái `isOpen` của `ol-modal` — chỉ component này được tắt, sau animation đóng. */
  readonly olOpen = model(false);

  /** Đã đóng xong một lần (animation đóng chạy xong + focus đã trả về nút). */
  readonly onboardingClosed = output<void>();

  readonly steps = ONBOARDING_STEPS;
  /** Màu ô icon bullet (điểm 3), template dùng qua inline style. */
  readonly bulletToneStyle = ONBOARDING_BULLET_TONE_STYLE;
  /** Hệ số scale hiện tại (điểm 1); CSS dùng qua var --onboarding-k. */
  readonly scaleK = signal(1);
  readonly scaleKText = computed(() => `${this.scaleK()}`);
  private resizeTimer: ReturnType<typeof setTimeout> | null = null;
  readonly step = signal(0);
  readonly trigger = signal<OpenTrigger>('auto');
  readonly closing = signal(false);
  readonly reducedMotion = signal(false);

  /** Trạng thái video của từng màn 1-4, theo chỉ số màn. */
  readonly videoStatus = signal<Record<number, VideoStatus>>({});

  private readonly videos = viewChildren<ElementRef<HTMLVideoElement>>('stepVideo');
  private loops: number[] = [0, 0, 0, 0];
  private rafIds: (number | null)[] = [null, null, null, null];
  /** Timeout chờ video bắt đầu (stall 5s như mock), theo từng màn. */
  private stallTimers: (ReturnType<typeof setTimeout> | null)[] = [null, null, null, null];
  /** Video màn này đã phát được khung nào chưa (sự kiện `playing`). */
  private videoStarted: boolean[] = [false, false, false, false];
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  /** Chính component này đang tắt `olOpen` ở cuối animation đóng. */
  private internalClose = false;
  /** Đã track `onboarding_closed` cho lần đóng hiện tại chưa (tránh double-track). */
  private closeTracked = false;
  /** Đích điều hướng sau khi animation đóng chạy xong (CTA màn 1-5). */
  private pendingRoute: string | null = null;

  readonly currentStep = computed(() => this.steps[this.step()] ?? this.steps[0]);
  readonly isLastStep = computed(() => this.step() === this.steps.length - 1);

  /**
   * Nút X có hiện không.
   *
   * Lần tự mở: CHỈ màn 5 (đóng là hoàn tất). Mở lại bằng nút: mọi màn.
   * `ol-modal` luôn nhận `showClose=false` nên X này là nút tự vẽ duy
   * nhất, không phải X mặc định.
   */
  readonly closeVisible = computed(() => this.trigger() === 'manual' || this.isLastStep());

  /** `ol-modal` có cho đóng bằng Esc / click nền không: chỉ ở chế độ mở lại bằng nút. */
  readonly dismissible = computed(() => this.trigger() === 'manual');

  readonly titleId = computed(() => `onboarding-step-title-${this.step()}`);

  /** Email proxy cho userId, dùng làm hậu tố key localStorage. */
  readonly userEmail = computed(() => this.auth.user().subtitle);

  constructor() {
    // Khi mở hoặc đổi màn: gắn `aria-labelledby` lên panel của `ol-modal`
    // (nó chỉ có `aria-label`, không có input `aria-labelledby`), tính
    // gốc thu phóng từ nút guide, và phát video của màn hiện tại.
    effect(() => {
      const open = this.olOpen();
      const step = this.step();
      if (!open || this.closing()) return;
      this.syncPanelAttributes();
      if (step < 4) this.startVideo(step);
    });
  }

  ngOnInit(): void {
    if (this.autoOpen() && !isOnboardingComplete(this.userEmail())) {
      this.open('auto');
    }
  }

  ngOnDestroy(): void {
    this.pauseAllVideos();
    this.clearAllStallTimers();
    if (this.closeTimer !== null) clearTimeout(this.closeTimer);
    if (this.resizeTimer !== null) clearTimeout(this.resizeTimer);
  }

  /** Tính k từ viewport hiện tại; nếu modal đang mở thì tính lại gốc thu phóng. */
  updateScale(): void {
    try {
      this.scaleK.set(onboardingScaleK(window.innerWidth, window.innerHeight));
    } catch {
      this.scaleK.set(1);
    }
    if (this.olOpen()) this.syncPanelOrigin();
  }

  /** Mở lại từ màn 1 bằng nút "Hướng dẫn sử dụng" — không ảnh hưởng trạng thái hoàn tất. */
  openManual(): void {
    this.open('manual');
  }

  /** Resize (debounce 100ms): tính lại k và gốc thu phóng theo panel đã scale. */
  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.resizeTimer !== null) clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => {
      this.resizeTimer = null;
      this.updateScale();
    }, 100);
  }

  /** Phím mũi tên — chỉ khi modal đang mở và không trong animation đóng. */
  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.olOpen() || this.closing()) return;
    if (event.key === 'ArrowRight') this.next('next');
    if (event.key === 'ArrowLeft') this.back();
  }

  /** `ol-modal` báo model đổi (Esc / click nền ở chế độ manual, hoặc chính mình tắt). */
  onOlModalChange(open: boolean): void {
    if (open) return;
    if (this.internalClose) {
      this.internalClose = false;
      return;
    }
    // Esc / click nền ở chế độ manual: `ol-modal` dùng `@if (isOpen)` nên
    // DOM đã biến mất ngay khi nó tự `hide()` — không còn animation đóng
    // 0,4s để chạy. Đóng tức thì là hành vi CHẤP NHẬN ĐƯỢC: `ol-modal`
    // hiện tại không có hook before-close, sửa `ol-modal` vượt scope.
    // Gọi thẳng `finishClose()` để pulse/focus chạy ngay, không chờ timer
    // 400ms vô ích; hoàn tất không ghi ở đường này (xem `requestClose`
    // chỉ track `onboarding_closed`, còn `markOnboardingComplete` chỉ có
    // ở X màn 5 và lựa chọn màn 5).
    if (!this.closeTracked) {
      this.closeTracked = true;
      trackOnboarding('onboarding_closed', { step: this.step() + 1 });
    }
    this.finishClose();
  }

  /** Mở modal từ màn 1. */
  private open(trigger: OpenTrigger): void {
    if (this.olOpen() || this.closing()) return;
    this.updateScale();
    this.reducedMotion.set(this.prefersReducedMotion());
    this.trigger.set(trigger);
    this.step.set(0);
    this.videoStatus.set({});
    this.loops = [0, 0, 0, 0];
    this.pendingRoute = null;
    this.closeTracked = false;
    this.olOpen.set(true);
    if (trigger === 'manual') trackOnboarding('onboarding_reopened', { trigger });
    trackOnboarding('onboarding_viewed', { step: 1, trigger });
  }

  /** Sang màn kế (Bỏ qua / CTA "tiếp" / mũi tên phải / chấm tiến trình đi tới). */
  next(source: 'next' | 'skip' = 'next'): void {
    this.goTo(this.step() + 1, source);
  }

  /** Về màn trước (mũi tên trái / nút Quay lại / chấm tiến trình đi lui). */
  back(): void {
    this.goTo(this.step() - 1, 'back');
  }

  /** Bỏ qua màn hiện tại = sang màn kế (chỉ màn 1-4). */
  skip(): void {
    if (!this.isLastStep()) this.goTo(this.step() + 1, 'skip');
  }

  /** Chấm tiến trình: nhảy tới màn đó, track theo hướng đi. */
  goToStep(index: number): void {
    this.goTo(index, index > this.step() ? 'next' : 'back');
  }

  /** Nút X tự vẽ — chỉ màn 5 ở lần tự mở mới ghi hoàn tất. */
  closeByX(): void {
    if (this.closing()) return;
    const complete = this.isLastStep();
    if (complete) markOnboardingComplete(this.userEmail());
    // `onboarding_closed` track trong `requestClose()` (tránh double-track).
    this.requestClose({ complete });
  }

  /** CTA màn 1-4: điều hướng rồi đóng, KHÔNG ghi hoàn tất. */
  stepCta(): void {
    if (this.closing()) return;
    const cta = this.currentStep().cta;
    if (!cta) return;
    trackOnboarding('onboarding_cta_clicked', { target: cta.target });
    this.pendingRoute = cta.route;
    this.requestClose({ complete: false });
  }

  /** Lựa chọn màn 5: điều hướng (trừ Tự khám phá) rồi đóng, và GHI hoàn tất. */
  chooseOption(option: OnboardingStepOption): void {
    if (this.closing()) return;
    trackOnboarding('onboarding_cta_clicked', { target: option.target });
    markOnboardingComplete(this.userEmail());
    this.pendingRoute = option.route;
    this.requestClose({ complete: true });
  }

  /** Phát lại video màn hiện tại từ đầu (nút "↻ Xem lại" khi đã phát xong). */
  replayVideo(index: number): void {
    this.loops[index] = 0;
    this.videoStatus.update((s) => ({ ...s, [index]: 'playing' }));
    this.playVideoElement(index);
  }

  /** Nút phát khi autoplay bị chặn / lỗi tải / reduced-motion: phát bằng cử chỉ người dùng. */
  playVideo(index: number): void {
    this.loops[index] = 0;
    this.videoStatus.update((s) => ({ ...s, [index]: 'playing' }));
    this.playVideoElement(index);
  }

  /** Video bắt đầu phát được: xóa timeout chờ stall. */
  onVideoPlaying(index: number): void {
    this.videoStarted[index] = true;
    this.clearStallTimer(index);
  }

  /** Video màn này kết thúc một lượt: chưa đủ 2 lượt thì phát lại, đủ thì dừng ở khung cuối. */
  onVideoEnded(index: number): void {
    this.clearStallTimer(index);
    this.loops[index] += 1;
    if (this.loops[index] < 2) {
      this.playVideoElement(index);
    } else {
      this.videoStatus.update((s) => ({ ...s, [index]: 'done' }));
    }
  }

  /** Video lỗi tải: vẫn hiện poster + nút phát, và Bỏ qua/CTA luôn đi tiếp được. */
  onVideoError(index: number): void {
    this.clearStallTimer(index);
    this.cancelRaf(index);
    this.videoStatus.update((s) => ({ ...s, [index]: 'error' }));
  }

  /** Trạng thái video của một màn (mặc định: chưa phát). */
  statusOf(index: number): VideoStatus {
    return this.videoStatus()[index] ?? 'idle';
  }

  /** Badge của màn hiện tại (màn 5: null). */
  badgeOf(step: OnboardingStep): ReturnType<typeof onboardingBadge> {
    return onboardingBadge(step);
  }

  /** Preload: chỉ màn hiện tại và màn kế được `auto`, còn lại `none` (poster luôn đặt). */
  preloadOf(index: number): 'auto' | 'none' {
    const current = this.step();
    return index === current || index === current + 1 ? 'auto' : 'none';
  }

  private goTo(index: number, source: 'next' | 'back' | 'skip'): void {
    // Đang trong animation đóng 0,4s thì mọi nút đổi màn đều bị chặn:
    // nếu không, bấm đúp / bấm nút khác sẽ double-track và đổi màn
    // trong lúc modal đang đóng.
    if (this.closing()) return;
    const clamped = Math.max(0, Math.min(this.steps.length - 1, index));
    if (clamped === this.step()) return;
    const from = this.step() + 1;
    this.pauseAllVideos();
    this.step.set(clamped);
    trackOnboarding(
      source === 'skip'
        ? 'onboarding_skip'
        : source === 'back'
          ? 'onboarding_back'
          : 'onboarding_next',
      { step: from },
    );
    trackOnboarding('onboarding_viewed', { step: clamped + 1, trigger: this.trigger() });
  }

  private requestClose(_opts: { complete: boolean }): void {
    if (!this.olOpen() || this.closing()) return;
    // `onboarding_closed` track TẠI ĐÂY cho mọi đường đóng qua
    // `requestClose()` (X, CTA, lựa chọn màn 5), chụp step tại lúc bấm,
    // trước khi `closing` đổi — không track trong `closeByX()` nữa để
    // tránh double-track. Đường Esc/nền của `ol-modal` không qua đây
    // nên tự track trong `onOlModalChange()` với cùng cờ `closeTracked`.
    if (!this.closeTracked) {
      this.closeTracked = true;
      trackOnboarding('onboarding_closed', { step: this.step() + 1 });
    }
    this.pauseAllVideos();
    this.syncPanelOrigin();
    if (this.reducedMotion()) {
      this.finishClose();
      return;
    }
    this.closing.set(true);
    this.closeTimer = setTimeout(() => this.finishClose(), 400);
  }

  private finishClose(): void {
    // Chặn lần gọi thứ hai (ví dụ `isOpenChange` muộn từ `ol-modal` sau
    // khi parent đã tắt): lần đầu đã tắt `olOpen` và phát event rồi.
    if (!this.olOpen()) return;
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.closing.set(false);
    this.internalClose = true;
    this.olOpen.set(false);
    // Xóa cờ rò ngay sau khi tắt: nếu không, lần Esc manual sau sẽ bị
    // `onOlModalChange()` return sớm vì tưởng là đóng nội bộ, mất pulse
    // và mất event `closed`. An toàn cả hai đường vì guard `!olOpen()`
    // trong `requestClose()` chặn mọi lần đóng sau đó, và thay đổi input
    // từ parent không phát lại `isOpenChange`.
    this.internalClose = false;
    this.onboardingClosed.emit();
    const route = this.pendingRoute;
    this.pendingRoute = null;
    // Focus trap của `ol-modal` trả focus về phần tử trước đó trong lúc
    // change detection sau khi tắt — chờ một nhịp rồi mới trả focus về
    // nút guide, nếu không sẽ bị ghi đè. Nút nháy một vòng (CSS ở
    // `explore-grid.css`, tắt dưới `prefers-reduced-motion`).
    setTimeout(() => {
      const button = document.getElementById('onboarding-guide-button');
      button?.focus();
      if (button) {
        button.classList.add('onboarding-guide-pulse');
        setTimeout(() => button.classList.remove('onboarding-guide-pulse'), 1000);
      }
      if (route) void this.router.navigateByUrl(route);
    }, 0);
  }

  private startVideo(index: number): void {
    const step = this.steps[index];
    if (!step?.video) return;
    if (this.reducedMotion()) {
      // Reduced-motion: không tự phát, hiện poster (trạng thái `blocked`
      // dùng chung giao diện poster + nút phát).
      this.videoStatus.update((s) => ({ ...s, [index]: 'blocked' }));
      return;
    }
    this.loops[index] = 0;
    this.videoStatus.update((s) => ({ ...s, [index]: 'playing' }));
    this.playVideoElement(index);
  }

  private playVideoElement(index: number): void {
    const video = this.videos()[index]?.nativeElement;
    if (!video) return;
    this.cancelRaf(index);
    this.videoStarted[index] = false;
    const step = this.steps[index];
    try {
      video.currentTime = 0;
    } catch {
      // Video chưa sẵn metadata — phát tiếp, `error` sẽ xử lý nếu lỗi thật.
    }
    let played: unknown;
    try {
      played = video.play();
    } catch {
      // jsdom / trình duyệt chặn đồng bộ: hiện poster + nút phát.
      this.videoStatus.update((s) => ({ ...s, [index]: 'blocked' }));
      return;
    }
    if (played && typeof (played as Promise<void>).catch === 'function') {
      (played as Promise<void>).catch(() => {
        this.videoStatus.update((s) => ({ ...s, [index]: 'blocked' }));
      });
    }
    // Stall timeout như mock: sau 5s mà video chưa bắt đầu (chưa có sự
    // kiện `playing`, `readyState` thấp hoặc vẫn `paused`) thì coi như
    // lỗi tải — hiện poster + nút phát, người dùng vẫn đi tiếp được.
    this.setStallTimer(index);
    // Màn 4: lần phát thứ 2 dừng ở 6,35s (rAF cho chính xác hơn `timeupdate`).
    if (step?.stopAtSeconds) {
      const tick = (): void => {
        if (video.paused || video.ended) return;
        if (this.loops[index] >= 1 && video.currentTime >= (step.stopAtSeconds as number)) {
          video.pause();
          this.videoStatus.update((s) => ({ ...s, [index]: 'done' }));
          return;
        }
        this.rafIds[index] = requestAnimationFrame(tick);
      };
      this.rafIds[index] = requestAnimationFrame(tick);
    }
  }

  private pauseAllVideos(): void {
    this.videos().forEach((ref: ElementRef<HTMLVideoElement>, i: number) => {
      try {
        ref.nativeElement.pause();
      } catch {
        // Video chưa tải — không có gì để dừng.
      }
      this.cancelRaf(i);
      this.clearStallTimer(i);
    });
  }

  /** Đặt timeout stall 5s cho một màn (xóa timeout cũ trước). */
  private setStallTimer(index: number): void {
    this.clearStallTimer(index);
    this.stallTimers[index] = setTimeout(() => {
      this.stallTimers[index] = null;
      const video = this.videos()[index]?.nativeElement;
      const begun =
        this.videoStarted[index] || (video !== undefined && video.readyState >= 2 && !video.paused);
      if (!begun && this.statusOf(index) === 'playing') {
        this.videoStatus.update((s) => ({ ...s, [index]: 'blocked' }));
      }
    }, 5000);
  }

  private clearStallTimer(index: number): void {
    const timer = this.stallTimers[index];
    if (timer !== null) {
      clearTimeout(timer);
      this.stallTimers[index] = null;
    }
  }

  private clearAllStallTimers(): void {
    this.stallTimers.forEach((_, i) => this.clearStallTimer(i));
  }

  private cancelRaf(index: number): void {
    const id = this.rafIds[index];
    if (id !== null) {
      cancelAnimationFrame(id);
      this.rafIds[index] = null;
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

  /** Gắn `aria-labelledby` lên panel và tính gốc thu phóng (mở + đóng đều dùng). */
  private syncPanelAttributes(): void {
    const dialog = this.hostEl.nativeElement.querySelector('[role="dialog"]');
    if (!dialog) return;
    dialog.setAttribute('aria-labelledby', this.titleId());
    dialog.removeAttribute('aria-label');
    this.syncPanelOrigin(dialog as HTMLElement);
  }

  private syncPanelOrigin(dialog?: HTMLElement): void {
    const panel = dialog ?? this.hostEl.nativeElement.querySelector('[role="dialog"]');
    if (!panel) return;
    const button = document.getElementById('onboarding-guide-button');
    if (!button) {
      this.hostEl.nativeElement.style.setProperty('--onboarding-origin', '50% 50%');
      return;
    }
    const panelRect = (panel as HTMLElement).getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const x = buttonRect.left + buttonRect.width / 2 - panelRect.left;
    const y = buttonRect.top + buttonRect.height / 2 - panelRect.top;
    this.hostEl.nativeElement.style.setProperty('--onboarding-origin', `${x}px ${y}px`);
  }
}
