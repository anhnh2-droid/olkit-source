import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBottomNav, OlBottomNavItem } from '@edmicro/olkit/bottom-nav';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_chevron_left,
  lucide_chevron_right,
  lucide_clock,
  lucide_list,
  lucide_plus,
  lucide_settings,
  lucide_users,
  lucide_wallet,
} from '@edmicro/olkit-icons/lucide';
import {
  solar_microphone_linear,
  solar_phone_linear,
  solar_shuffle_linear,
} from '@edmicro/olkit-icons/solar';

import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-bottom-nav-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    OlBottomNav,
    OlBottomNavItem,
    DocWhenToUseComponent,
  ],
  templateUrl: './bottom-nav-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_chevron_left,
      lucide_chevron_right,
      lucide_clock,
      lucide_list,
      lucide_plus,
      lucide_settings,
      lucide_users,
      lucide_wallet,
      solar_microphone_linear,
      solar_phone_linear,
      solar_shuffle_linear,
    }),
  ],
})
export class BottomNavDocComponent {
  // ── Nút hành động giữa ───────────────────────────────────────────
  readonly centerActionHtml = `<!-- Chỉ MỘT mục bật cờ: hai nút nổi cạnh nhau thì
     không còn cái nào nổi bật. -->
<ol-bottom-nav>
  <ol-bottom-nav-item icon="home" label="Trang chủ" [active]="true" />
  <ol-bottom-nav-item icon="document" label="Bài tập" />
  <ol-bottom-nav-item icon="add-circle" label="Tạo mới" [isCenterAction]="true" />
  <ol-bottom-nav-item icon="chart-bar" label="Kết quả" />
  <ol-bottom-nav-item icon="user" label="Cá nhân" />
</ol-bottom-nav>`;

  readonly activeDefaultTab = signal<string>('courses');
  readonly activeBorderedTab = signal<string>('courses');
  readonly activeActionTab = signal<string>('home');
  readonly currentMediaPage = signal<number>(1);
  readonly totalMediaPages = 246;
  readonly isSegmentActive = signal<number>(0);
  readonly isMuted = signal<boolean>(false);
  readonly isVideoOff = signal<boolean>(false);
  readonly isPlaying = signal<boolean>(true);

  togglePlay(): void {
    this.isPlaying.update((v) => !v);
  }

  toggleMute(): void {
    this.isMuted.update((v) => !v);
  }

  toggleVideo(): void {
    this.isVideoOff.update((v) => !v);
  }

  prevPage(): void {
    if (this.currentMediaPage() > 1) {
      this.currentMediaPage.update((p) => p - 1);
    }
  }

  nextPage(): void {
    if (this.currentMediaPage() < this.totalMediaPages) {
      this.currentMediaPage.update((p) => p + 1);
    }
  }

  // 1. Mobile Variants HTML Code (Figma #1146:27386)
  readonly mobileVariantsHtmlCode = `<!-- 1. STYLE=DEFAULT (Figma #1146:27392) -->
<div class="max-w-md mx-auto bg-neutral-primary rounded-lg border border-default shadow-sm overflow-hidden flex items-center justify-between">
  <button
    type="button"
    (click)="activeDefaultTab.set('materials')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'materials' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="wallet" size="base"></ol-icon>
    <span class="text-2xs mt-1">Học liệu</span>
  </button>
  <button
    type="button"
    (click)="activeDefaultTab.set('classes')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'classes' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="file-text" size="base"></ol-icon>
    <span class="text-2xs mt-1">Lớp học</span>
  </button>
  <button
    type="button"
    (click)="activeDefaultTab.set('assignments')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'assignments' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="bookmark" size="base"></ol-icon>
    <span class="text-2xs mt-1">Bài tập</span>
  </button>
  <button
    type="button"
    (click)="activeDefaultTab.set('profile')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'profile' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="user-circle" size="base"></ol-icon>
    <span class="text-2xs mt-1">Cá nhân</span>
  </button>
</div>

<!-- 2. STYLE=BORDERED (Figma #1146:27387 - CÓ VIỀN PHÂN CÁCH TỪNG TAB) -->
<div class="max-w-md mx-auto bg-neutral-primary rounded-lg border border-default shadow-sm overflow-hidden flex items-center justify-between">
  <button
    type="button"
    (click)="activeBorderedTab.set('materials')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 border-r border-default cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'materials' ? 'text-fg-brand font-semibold bg-neutral-secondary/50' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="wallet" size="base"></ol-icon>
    <span class="text-2xs mt-1">Học liệu</span>
  </button>
  <button
    type="button"
    (click)="activeBorderedTab.set('classes')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 border-r border-default cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'classes' ? 'text-fg-brand font-semibold bg-neutral-secondary/50' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="file-text" size="base"></ol-icon>
    <span class="text-2xs mt-1">Lớp học</span>
  </button>
  <button
    type="button"
    (click)="activeBorderedTab.set('assignments')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 border-r border-default cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'assignments' ? 'text-fg-brand font-semibold bg-neutral-secondary/50' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="bookmark" size="base"></ol-icon>
    <span class="text-2xs mt-1">Bài tập</span>
  </button>
  <button
    type="button"
    (click)="activeBorderedTab.set('profile')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'profile' ? 'text-fg-brand font-semibold bg-neutral-secondary/50' : 'text-body-subtle hover:text-heading'"
  >
    <ol-icon name="user-circle" size="base"></ol-icon>
    <span class="text-2xs mt-1">Cá nhân</span>
  </button>
</div>

<!-- 3. STYLE=ACTION BUTTON (Figma #1146:27412 - NÚT TRÒN NỔI BẬT, DẠNG PILL) -->
<div class="max-w-md mx-auto bg-neutral-primary rounded-full border border-default shadow-md px-4 py-1 flex items-center justify-between">
  <button
    type="button"
    (click)="activeActionTab.set('home')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'home' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
    title="Trang chủ"
  >
    <ol-icon name="home" size="base"></ol-icon>
  </button>
  <button
    type="button"
    (click)="activeActionTab.set('wallet')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'wallet' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
    title="Học liệu"
  >
    <ol-icon name="wallet" size="base"></ol-icon>
  </button>

  <!-- FAB Center Action Button -->
  <button
    type="button"
    class="w-11 h-11 rounded-full bg-brand text-white flex items-center justify-center shadow-md hover:bg-brand active:scale-95 transition-all cursor-pointer"
    title="Thêm mới"
  >
    <ol-icon name="plus" size="base"></ol-icon>
  </button>

  <button
    type="button"
    (click)="activeActionTab.set('adjust')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'adjust' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
    title="Tuỳ chỉnh"
  >
    <ol-icon name="cog" size="base"></ol-icon>
  </button>
  <button
    type="button"
    (click)="activeActionTab.set('messages')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'messages' ? 'text-fg-brand font-semibold' : 'text-body-subtle hover:text-heading'"
    title="Tin nhắn"
  >
    <ol-icon name="chat-round" size="base"></ol-icon>
  </button>
</div>

<!-- 4. STYLE=PAGINATION (Figma #1146:27397 - PHÂN TRANG TÀI LIỆU & ĐỀ THI) -->
<div class="max-w-md mx-auto bg-neutral-primary rounded-lg border border-default shadow-sm px-4 py-2 flex items-center justify-between">
  <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer" title="Tạo mới">
    <ol-icon name="file" size="base"></ol-icon>
  </button>
  <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer" title="Đánh dấu">
    <ol-icon name="bookmark" size="base"></ol-icon>
  </button>

  <!-- Bộ Phân Trang Trung Tâm -->
  <div class="flex items-center gap-2 px-3 py-1.5 rounded-md bg-neutral-secondary border border-default text-xs font-semibold text-body">
    <button
      type="button"
      (click)="prevPage()"
      [disabled]="currentMediaPage() <= 1"
      class="p-0.5 hover:text-fg-brand disabled:opacity-30 cursor-pointer"
    >
      <ol-icon name="chevron-left" size="xs"></ol-icon>
    </button>
    <span>{{ currentMediaPage() }} of {{ totalMediaPages }}</span>
    <button
      type="button"
      (click)="nextPage()"
      [disabled]="currentMediaPage() >= totalMediaPages"
      class="p-0.5 hover:text-fg-brand disabled:opacity-30 cursor-pointer"
    >
      <ol-icon name="chevron-right" size="xs"></ol-icon>
    </button>
  </div>

  <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer" title="Cài đặt">
    <ol-icon name="cog" size="base"></ol-icon>
  </button>
  <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer" title="Tài khoản">
    <ol-icon name="user-circle" size="base"></ol-icon>
  </button>
</div>

<!-- 5. STYLE=SEGMENT CONTROLS (Figma #1146:27404 - KÈM TOGGLE CHỌN CHẾ ĐỘ) -->
<div class="max-w-md mx-auto bg-neutral-primary rounded-lg border border-default shadow-sm p-3 space-y-3">
  <!-- Segment Tabs Switcher -->
  <div class="flex items-center justify-center p-1 bg-neutral-tertiary rounded-md gap-1">
    <button
      type="button"
      (click)="isSegmentActive.set(0)"
      class="flex-1 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center"
      [class]="isSegmentActive() === 0 ? 'bg-neutral-primary text-heading shadow-xs font-semibold' : 'text-body-subtle hover:text-heading'"
    >
      Bật tắt
    </button>
    <button
      type="button"
      (click)="isSegmentActive.set(1)"
      class="flex-1 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center"
      [class]="isSegmentActive() === 1 ? 'bg-neutral-primary text-heading shadow-xs font-semibold' : 'text-body-subtle hover:text-heading'"
    >
      Chế độ A
    </button>
    <button
      type="button"
      (click)="isSegmentActive.set(2)"
      class="flex-1 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center"
      [class]="isSegmentActive() === 2 ? 'bg-neutral-primary text-heading shadow-xs font-semibold' : 'text-body-subtle hover:text-heading'"
    >
      Chế độ B
    </button>
  </div>

  <!-- Dải Icon Navigation -->
  <div class="flex items-center justify-between pt-1 border-t border-default">
    <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer">
      <ol-icon name="wallet" size="base"></ol-icon>
    </button>
    <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer">
      <ol-icon name="file-text" size="base"></ol-icon>
    </button>
    <button type="button" class="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center shadow-xs hover:bg-brand cursor-pointer">
      <ol-icon name="plus" size="base"></ol-icon>
    </button>
    <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer">
      <ol-icon name="cog" size="base"></ol-icon>
    </button>
    <button type="button" class="p-2 text-body-subtle hover:text-heading cursor-pointer">
      <ol-icon name="user-circle" size="base"></ol-icon>
    </button>
  </div>
</div>`;

  // 1. Mobile Variants TypeScript Code
  readonly mobileVariantsTsCode = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBottomNav } from '@edmicro/olkit/bottom-nav';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-bottom-nav-variants',
  standalone: true,
  imports: [CommonModule, OlBottomNav, OlBottomNavItem, OlIcon],
  templateUrl: './bottom-nav-variants.component.html'
})
export class BottomNavVariantsComponent {
  // 1. Trạng thái active Style=Default (#1146:27392)
  readonly activeDefaultTab = signal<string>('materials');

  // 2. Trạng thái active Style=Bordered (#1146:27387)
  readonly activeBorderedTab = signal<string>('materials');

  // 3. Trạng thái active Style=Action button (#1146:27412)
  readonly activeActionTab = signal<string>('home');

  // 4. Trạng thái phân trang Style=Pagination (#1146:27397)
  readonly currentMediaPage = signal<number>(4);
  readonly totalMediaPages = 246;

  // 5. Trạng thái phân đoạn Style=Segment controls (#1146:27404)
  readonly isSegmentActive = signal<number>(0);

  prevPage(): void {
    if (this.currentMediaPage() > 1) {
      this.currentMediaPage.update((p) => p - 1);
    }
  }

  nextPage(): void {
    if (this.currentMediaPage() < this.totalMediaPages) {
      this.currentMediaPage.update((p) => p + 1);
    }
  }
}`;

  // 2. Online Call Bar HTML Code (Figma #1146:27419 Style=Call)
  readonly callBarCode = `<!-- 2. Thanh Điều Khiển Cuộc Gọi Trực Tuyến (Figma #1146:27419 Style=Call) -->
<div class="w-full bg-neutral-primary rounded-md border border-default shadow-md px-4 sm:px-8 py-3 flex items-center justify-between gap-3 min-w-0">
  <!-- Trái: Thời lượng cuộc gọi -->
  <div class="flex items-center gap-2 text-xs sm:text-sm font-medium text-body shrink-0">
    <ol-icon name="clock" size="sm" class="text-fg-disabled"></ol-icon>
    <span>12:43 AM</span>
  </div>

  <!-- Giữa: Các nút điều khiển cuộc gọi -->
  <div class="flex items-center gap-2 sm:gap-3 shrink-0">
    <button
      type="button"
      (click)="toggleMute()"
      class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-default flex items-center justify-center cursor-pointer transition-colors"
      [class]="isMuted() ? 'bg-danger-soft border-danger-subtle text-fg-danger/40' : 'text-body hover:bg-neutral-tertiary'"
      [title]="isMuted() ? 'Bật Mic' : 'Tắt Mic'"
    >
      <ol-icon name="microphone" size="sm"></ol-icon>
    </button>
    <button
      type="button"
      (click)="toggleVideo()"
      class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-default flex items-center justify-center cursor-pointer transition-colors"
      [class]="isVideoOff() ? 'bg-danger-soft border-danger-subtle text-fg-danger/40' : 'text-body hover:bg-neutral-tertiary'"
      [title]="isVideoOff() ? 'Bật Camera' : 'Tắt Camera'"
    >
      <ol-icon name="video" size="sm"></ol-icon>
    </button>
    <button type="button" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-default text-body flex items-center justify-center hover:bg-neutral-tertiary cursor-pointer" title="Cảm xúc">
      <ol-icon name="file-smile" size="sm"></ol-icon>
    </button>
    <button type="button" class="hidden sm:flex w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-default text-body items-center justify-center hover:bg-neutral-tertiary cursor-pointer" title="Tuỳ chỉnh">
      <ol-icon name="cog" size="sm"></ol-icon>
    </button>

    <!-- Nút Ngắt Kết Nối Màu Đỏ Danger -->
    <button type="button" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-danger text-white flex items-center justify-center shadow-xs hover:bg-danger-strong cursor-pointer" title="Rời phòng học">
      <ol-icon name="phone" size="sm"></ol-icon>
    </button>
  </div>

  <!-- Phải: Thông tin phòng học -->
  <div class="hidden sm:flex items-center gap-3 text-body-subtle shrink-0">
    <div class="flex items-center gap-1 text-xs">
      <ol-icon name="users" size="sm"></ol-icon>
      <span class="font-semibold">32</span>
    </div>
    <ol-icon name="audio" size="sm" class="cursor-pointer hover:text-heading"></ol-icon>
    <ol-icon name="info-circle" size="sm" class="cursor-pointer hover:text-heading"></ol-icon>
  </div>
</div>`;

  // 2. Online Call Bar TypeScript Code
  readonly callBarTsCode = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBottomNav } from '@edmicro/olkit/bottom-nav';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-bottom-call-bar',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './bottom-call-bar.component.html'
})
export class BottomCallBarComponent {
  readonly isMuted = signal<boolean>(false);
  readonly isVideoOff = signal<boolean>(false);

  toggleMute(): void {
    this.isMuted.update((v) => !v);
  }

  toggleVideo(): void {
    this.isVideoOff.update((v) => !v);
  }

  hangup(): void {
    console.log('Rời phòng học trực tuyến');
  }
}`;

  // 3. Media Player Bar HTML Code (Figma #1146:27455 Style=Media Player)
  readonly mediaPlayerBarCode = `<!-- 3. Thanh Điều Khiển Video Bài Giảng (Figma #1146:27455 Style=Media Player) -->
<div class="w-full bg-neutral-primary rounded-md border border-default shadow-md px-4 sm:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
  <!-- Trái: Thumbnail & Tên bài giảng -->
  <div class="flex items-center gap-3 w-full md:w-auto min-w-0">
    <div class="w-10 h-10 rounded-lg bg-brand text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
      ÔL
    </div>
    <div class="truncate">
      <div class="text-xs sm:text-sm font-semibold text-heading truncate">Hướng dẫn nhanh trong 20 phút</div>
      <div class="text-2xs text-body-subtle truncate">Khóa ôn thi THPT Quốc Gia môn Toán</div>
    </div>
  </div>

  <!-- Giữa: Nút điều khiển phát & Tiến trình -->
  <div class="flex flex-col items-center gap-1.5 w-full max-w-md">
    <div class="flex items-center gap-4 sm:gap-6">
      <button type="button" class="text-body-subtle hover:text-body cursor-pointer" title="Trộn">
        <ol-icon name="shuffle" size="sm"></ol-icon>
      </button>
      <button type="button" class="text-body hover:text-fg-brand cursor-pointer" title="Bài trước">
        <ol-icon name="forward" size="sm"></ol-icon>
      </button>
      <button
        type="button"
        (click)="togglePlay()"
        class="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center shadow-xs hover:bg-brand cursor-pointer"
        [title]="isPlaying() ? 'Tạm dừng' : 'Phát'"
      >
        <ol-icon [name]="isPlaying() ? 'lucide:pause' : 'lucide:play'" size="xs"></ol-icon>
      </button>
      <button type="button" class="text-body hover:text-fg-brand cursor-pointer" title="Bài tiếp">
        <ol-icon name="forward" size="sm"></ol-icon>
      </button>
      <button type="button" class="text-body-subtle hover:text-body cursor-pointer" title="Lặp lại">
        <ol-icon name="refresh" size="sm"></ol-icon>
      </button>
    </div>

    <!-- Thanh tiến trình thời lượng bài giảng -->
    <div class="w-full flex items-center gap-2.5 text-2xs text-body-subtle font-medium">
      <span>3:45</span>
      <div class="flex-1 h-1.5 bg-neutral-tertiary rounded-full overflow-hidden">
        <div class="w-3/4 h-full bg-brand rounded-full"></div>
      </div>
      <span>5:00</span>
    </div>
  </div>

  <!-- Phải: Tiện ích bài giảng -->
  <div class="hidden md:flex items-center gap-3 text-body-subtle shrink-0">
    <button type="button" class="hover:text-body cursor-pointer" title="Danh sách phát">
      <ol-icon name="list" size="sm"></ol-icon>
    </button>
    <button type="button" class="hover:text-body cursor-pointer" title="Phụ đề">
      <ol-icon name="document-text" size="sm"></ol-icon>
    </button>
    <button type="button" class="hover:text-body cursor-pointer" title="Phóng to">
      <ol-icon name="maximize" size="sm"></ol-icon>
    </button>
    <button type="button" class="hover:text-body cursor-pointer" title="Âm lượng">
      <ol-icon name="audio" size="sm"></ol-icon>
    </button>
  </div>
</div>`;

  // 3. Media Player Bar TypeScript Code
  readonly mediaPlayerBarTsCode = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBottomNav } from '@edmicro/olkit/bottom-nav';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { solar_microphone_linear, solar_phone_linear, solar_shuffle_linear } from '@edmicro/olkit-icons/solar';
import { lucide_chevron_left, lucide_chevron_right, lucide_clock, lucide_list, lucide_plus, lucide_settings, lucide_users, lucide_wallet } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-bottom-media-player-bar',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './bottom-media-player-bar.component.html'
})
export class BottomMediaPlayerBarComponent {
  readonly isPlaying = signal<boolean>(true);

  togglePlay(): void {
    this.isPlaying.update((v) => !v);
  }
}`;

  readonly bottomNavApiProperties: DocApiProperty[] = [
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị viền phân cách phía trên thanh điều hướng.',
    },
    {
      name: 'shadow',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị đổ bóng mờ nhẹ phía trên thanh điều hướng.',
    },
    {
      name: 'safeArea',
      type: 'input<boolean>',
      default: 'true',
      description:
        'Tự động tính khoảng đệm an toàn dưới đáy cho thiết bị iPhone/iOS (safe area inset).',
    },
    {
      name: 'position',
      type: "input<'fixed' | 'relative'>",
      default: "'fixed'",
      description:
        'Chế độ định vị cố định đáy màn hình (fixed) hoặc tương đối trong khung mockup (relative).',
    },
  ];

  readonly bottomNavItemApiProperties: DocApiProperty[] = [
    {
      name: 'routerLink',
      type: 'input<string | any[]>',
      default: 'null',
      description: 'Đường dẫn liên kết điều hướng Angular router.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description:
        'Tên biểu tượng SVG (Figma: wallet, home, file-lines, bookmark, messages, user-circle, ...).',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn văn bản hiển thị dưới biểu tượng.',
    },
    {
      name: 'badge',
      type: 'input<string | number>',
      default: 'null',
      description: 'Huy hiệu số đếm thông báo trên góc biểu tượng.',
    },
    {
      name: 'badgeColor',
      type: 'input<BadgeTheme>',
      default: "'danger'",
      description: 'Chủ đề màu sắc huy hiệu: brand | danger | success | warning | neutral.',
    },
    {
      name: 'isCenterAction',
      type: 'input<boolean>',
      default: 'false',
      description: 'Chế độ nút hành động trung tâm nhô cao (FAB).',
    },
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái kích hoạt của mục (chuyển sang màu thương hiệu text-fg-brand).',
    },
    {
      name: 'routerLinkActive',
      type: 'string',
      default: "'active'",
      description: 'Lớp CSS gắn khi route đang khớp — truyền thẳng cho RouterLinkActive.',
    },
    {
      name: 'routerLinkActiveOptions',
      type: '{ exact: boolean }',
      default: '{ exact: false }',
      description: 'Điều kiện khớp route; đặt exact: true để chỉ khớp đúng đường dẫn đầy đủ.',
    },
    {
      name: 'href',
      type: 'string | null',
      default: 'null',
      description: 'Liên kết ngoài. Đặt href thì mục render thẻ a thường thay vì routerLink.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'position',
      type: 'select',
      options: ['fixed', 'relative'],
      value: 'relative',
      default: 'fixed',
      hint: 'fixed dính đáy màn hình thật — chọn relative để xem trong khung',
    },
    { name: 'bordered', type: 'boolean', value: true, default: true },
    { name: 'shadow', type: 'boolean', value: true, default: true },
    { name: 'safeArea', type: 'boolean', value: true, default: true },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );
}
