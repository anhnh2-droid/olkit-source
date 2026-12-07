import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PACKAGE_STATUS_LABEL, type StudyPackage } from '../../../../shared/models/profile.types';
import { profileInitials } from '../../../../shared/utils/profile-format';
import { AccountPasswordModal } from '../../../../layouts/main-layout/account-password-modal/account-password-modal';
import { ChangeClassModal } from '../../components/change-class-modal/change-class-modal';
import { PackageDetailModal } from '../../components/package-detail-modal/package-detail-modal';
import { ProfileDetailModal } from '../../components/profile-detail-modal/profile-detail-modal';

/**
 * Trang Hồ sơ cá nhân — `/onluyenv4/profile`. Figma node 840-10173;
 * tài liệu `docs/pages/profile.md`.
 *
 * Banner navy (tên + pill lớp + nút "Đổi lớp học"), hàng "Thanh toán học phí",
 * dãy thẻ "Gói học tập" (cuộn ngang + mũi tên ‹ ›) và hàng "Đổi mật khẩu".
 * Dữ liệu mẫu từ `ProfileStore` (chưa có API).
 *
 * Bấm avatar mở pop-up "Hồ sơ chi tiết" (không còn sang trang riêng).
 * Breadcrumb "Trang chủ › Hồ sơ" hiện lại trên header (gỡ cờ
 * `header.hideBreadcrumbs` 2026-11-30); khối tiêu đề shell vẫn ẩn
 * (`header.hideTitle`), trang bắt đầu thẳng bằng banner, không có h1 riêng.
 *
 * Lưu ý thư viện: `ol-carousel` chỉ trình chiếu 1 slide/lần nên KHÔNG dùng
 * cho dãy 4 thẻ gói (Figma hiện 4 thẻ cùng lúc) — dãy này là hàng cuộn ngang
 * với 2 nút mũi tên tự cuộn (`scrollPackages`), xem `docs/pages/profile.md`.
 * Nút ‹ chỉ hiện khi còn gói phía trước, nút › chỉ khi còn gói phía sau
 * (`packageArrowState` + `updateArrowState` — user chốt 2026-11-30).
 */

/**
 * Trạng thái hiện/ẩn 2 nút mũi tên theo vị trí cuộn của dãy thẻ gói —
 * hàm thuần để unit test được (jsdom không đo `scrollWidth` thật).
 *
 * - `prev`: còn gói phía trước ⇔ đã cuộn sang phải quá ngưỡng làm tròn.
 * - `next`: còn gói phía sau ⇔ còn phần chưa cuộn tới (quá ngưỡng làm tròn).
 * Dãy vừa khung (`scrollWidth == clientWidth`) thì cả hai đều ẩn.
 */
export function packageArrowState(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
  tolerance = 2,
): { prev: boolean; next: boolean } {
  return {
    prev: scrollLeft > tolerance,
    next: scrollLeft + clientWidth < scrollWidth - tolerance,
  };
}
@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    OlButton,
    AccountPasswordModal,
    ChangeClassModal,
    PackageDetailModal,
    ProfileDetailModal,
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage implements AfterViewInit {
  private readonly store = inject(ProfileStore);
  private readonly notify = inject(NotifyService);

  readonly user = this.store.user;
  readonly packages = this.store.packages;
  readonly initials = computed(() => profileInitials(this.user().name));
  readonly statusLabel = PACKAGE_STATUS_LABEL;

  /** Ảnh cú xanh trên thẻ gói — cùng file `guide-mascot.svg` dùng ở modal hướng dẫn. */
  readonly owlSrc = 'assets/images/onluyenv4/guide-mascot.svg';

  /** Nền banner — file user gửi (`Background_pro5.svg`), đã cắt về khung thẻ. */
  readonly bannerBgSrc = 'assets/images/onluyenv4/profile-banner-bg.svg';

  /** Icon giỏ hàng trước tiêu đề "Gói học tập" — file user gửi (`cart.svg`). */
  readonly cartSrc = 'assets/images/onluyenv4/cart.svg';

  readonly classModalOpen = signal(false);
  readonly passwordModalOpen = signal(false);
  readonly packageModalOpen = signal(false);
  readonly detailModalOpen = signal(false);
  readonly selectedPackage = signal<StudyPackage | null>(null);

  /** Nút ‹ / › chỉ hiện khi còn gói để cuộn tới ở hướng đó. */
  readonly canScrollPrev = signal(false);
  readonly canScrollNext = signal(false);

  private readonly packageTrack = viewChild<ElementRef<HTMLElement>>('packageTrack');

  ngAfterViewInit(): void {
    this.updateArrowState();
  }

  /** Cập nhật hiện/ẩn nút mũi tên từ vị trí cuộn thật của dãy thẻ. */
  updateArrowState(): void {
    const track = this.packageTrack()?.nativeElement;
    if (!track) return;
    const state = packageArrowState(track.scrollLeft, track.scrollWidth, track.clientWidth);
    this.canScrollPrev.set(state.prev);
    this.canScrollNext.set(state.next);
  }

  /** Dãy co/giãn theo màn hình — đo lại khi resize. */
  @HostListener('window:resize')
  onResize(): void {
    this.updateArrowState();
  }

  openDetail(): void {
    this.detailModalOpen.set(true);
  }

  openClassModal(): void {
    this.classModalOpen.set(true);
  }

  openPasswordModal(): void {
    this.passwordModalOpen.set(true);
  }

  openPackage(pkg: StudyPackage): void {
    this.selectedPackage.set(pkg);
    this.packageModalOpen.set(true);
  }

  /** Chưa có màn thanh toán học phí trong app — báo đang xây dựng, không bịa route. */
  onTuition(): void {
    this.notify.info('Tính năng đang được xây dựng');
  }

  /** Cuộn dãy thẻ gói sang trái/phải một thẻ (nút ‹ › hai bên dãy). */
  scrollPackages(dir: 1 | -1): void {
    const track = this.packageTrack()?.nativeElement;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(':scope > *');
    const step = (card?.offsetWidth ?? 210) + 16;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  }
}
