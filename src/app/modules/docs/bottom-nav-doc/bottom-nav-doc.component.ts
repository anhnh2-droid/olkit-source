import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@edmicro/olkit';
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
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './bottom-nav-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavDocComponent {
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
<div class="max-w-md mx-auto bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden flex items-center justify-between">
  <button
    type="button"
    (click)="activeDefaultTab.set('materials')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'materials' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="wallet" size="md"></ol-icon>
    <span class="text-2xs mt-1">Học liệu</span>
  </button>
  <button
    type="button"
    (click)="activeDefaultTab.set('classes')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'classes' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="file-lines" size="md"></ol-icon>
    <span class="text-2xs mt-1">Lớp học</span>
  </button>
  <button
    type="button"
    (click)="activeDefaultTab.set('assignments')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'assignments' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="bookmark" size="md"></ol-icon>
    <span class="text-2xs mt-1">Bài tập</span>
  </button>
  <button
    type="button"
    (click)="activeDefaultTab.set('profile')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeDefaultTab() === 'profile' ? 'text-brand-700 dark:text-brand-400 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="user-circle" size="md"></ol-icon>
    <span class="text-2xs mt-1">Cá nhân</span>
  </button>
</div>

<!-- 2. STYLE=BORDERED (Figma #1146:27387 - CÓ VIỀN PHÂN CÁCH TỪNG TAB) -->
<div class="max-w-md mx-auto bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden flex items-center justify-between">
  <button
    type="button"
    (click)="activeBorderedTab.set('materials')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 border-r border-gray-200 dark:border-gray-800 cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'materials' ? 'text-brand-700 dark:text-brand-400 font-semibold bg-gray-50/50 dark:bg-gray-800/40' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="wallet" size="md"></ol-icon>
    <span class="text-2xs mt-1">Học liệu</span>
  </button>
  <button
    type="button"
    (click)="activeBorderedTab.set('classes')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 border-r border-gray-200 dark:border-gray-800 cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'classes' ? 'text-brand-700 dark:text-brand-400 font-semibold bg-gray-50/50 dark:bg-gray-800/40' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="file-lines" size="md"></ol-icon>
    <span class="text-2xs mt-1">Lớp học</span>
  </button>
  <button
    type="button"
    (click)="activeBorderedTab.set('assignments')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 border-r border-gray-200 dark:border-gray-800 cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'assignments' ? 'text-brand-700 dark:text-brand-400 font-semibold bg-gray-50/50 dark:bg-gray-800/40' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="bookmark" size="md"></ol-icon>
    <span class="text-2xs mt-1">Bài tập</span>
  </button>
  <button
    type="button"
    (click)="activeBorderedTab.set('profile')"
    class="flex flex-col items-center justify-center flex-1 py-2 px-1 cursor-pointer transition-colors"
    [class]="activeBorderedTab() === 'profile' ? 'text-brand-700 dark:text-brand-400 font-semibold bg-gray-50/50 dark:bg-gray-800/40' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
  >
    <ol-icon name="user-circle" size="md"></ol-icon>
    <span class="text-2xs mt-1">Cá nhân</span>
  </button>
</div>

<!-- 3. STYLE=ACTION BUTTON (Figma #1146:27412 - NÚT TRÒN NỔI BẬT, DẠNG PILL) -->
<div class="max-w-md mx-auto bg-white dark:bg-gray-900 rounded-full border border-gray-200 dark:border-gray-800 shadow-md px-4 py-1 flex items-center justify-between">
  <button
    type="button"
    (click)="activeActionTab.set('home')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'home' ? 'text-brand-700 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
    title="Trang chủ"
  >
    <ol-icon name="home" size="md"></ol-icon>
  </button>
  <button
    type="button"
    (click)="activeActionTab.set('wallet')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'wallet' ? 'text-brand-700 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
    title="Học liệu"
  >
    <ol-icon name="wallet" size="md"></ol-icon>
  </button>

  <!-- FAB Center Action Button -->
  <button
    type="button"
    class="w-11 h-11 rounded-full bg-brand-700 text-white flex items-center justify-center shadow-md hover:bg-brand-700 active:scale-95 transition-all cursor-pointer"
    title="Thêm mới"
  >
    <ol-icon name="plus" size="md"></ol-icon>
  </button>

  <button
    type="button"
    (click)="activeActionTab.set('adjust')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'adjust' ? 'text-brand-700 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
    title="Tuỳ chỉnh"
  >
    <ol-icon name="adjustments-vertical" size="md"></ol-icon>
  </button>
  <button
    type="button"
    (click)="activeActionTab.set('messages')"
    class="p-2 cursor-pointer transition-colors"
    [class]="activeActionTab() === 'messages' ? 'text-brand-700 font-semibold' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'"
    title="Tin nhắn"
  >
    <ol-icon name="messages" size="md"></ol-icon>
  </button>
</div>

<!-- 4. STYLE=PAGINATION (Figma #1146:27397 - PHÂN TRANG TÀI LIỆU & ĐỀ THI) -->
<div class="max-w-md mx-auto bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm px-4 py-2 flex items-center justify-between">
  <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer" title="Tạo mới">
    <ol-icon name="file-circle-plus" size="md"></ol-icon>
  </button>
  <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer" title="Đánh dấu">
    <ol-icon name="bookmark" size="md"></ol-icon>
  </button>

  <!-- Bộ Phân Trang Trung Tâm -->
  <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200">
    <button
      type="button"
      (click)="prevPage()"
      [disabled]="currentMediaPage() <= 1"
      class="p-0.5 hover:text-brand-700 disabled:opacity-30 cursor-pointer"
    >
      <ol-icon name="angle-left" size="xs"></ol-icon>
    </button>
    <span>{{ currentMediaPage() }} of {{ totalMediaPages }}</span>
    <button
      type="button"
      (click)="nextPage()"
      [disabled]="currentMediaPage() >= totalMediaPages"
      class="p-0.5 hover:text-brand-700 disabled:opacity-30 cursor-pointer"
    >
      <ol-icon name="angle-right" size="xs"></ol-icon>
    </button>
  </div>

  <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer" title="Cài đặt">
    <ol-icon name="adjustments-vertical" size="md"></ol-icon>
  </button>
  <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer" title="Tài khoản">
    <ol-icon name="user-circle" size="md"></ol-icon>
  </button>
</div>

<!-- 5. STYLE=SEGMENT CONTROLS (Figma #1146:27404 - KÈM TOGGLE CHỌN CHẾ ĐỘ) -->
<div class="max-w-md mx-auto bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-3 space-y-3">
  <!-- Segment Tabs Switcher -->
  <div class="flex items-center justify-center p-1 bg-gray-100 dark:bg-gray-800 rounded-xl gap-1">
    <button
      type="button"
      (click)="isSegmentActive.set(0)"
      class="flex-1 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center"
      [class]="isSegmentActive() === 0 ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs font-semibold' : 'text-gray-500 hover:text-gray-900'"
    >
      Bật tắt
    </button>
    <button
      type="button"
      (click)="isSegmentActive.set(1)"
      class="flex-1 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center"
      [class]="isSegmentActive() === 1 ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs font-semibold' : 'text-gray-500 hover:text-gray-900'"
    >
      Chế độ A
    </button>
    <button
      type="button"
      (click)="isSegmentActive.set(2)"
      class="flex-1 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer text-center"
      [class]="isSegmentActive() === 2 ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs font-semibold' : 'text-gray-500 hover:text-gray-900'"
    >
      Chế độ B
    </button>
  </div>

  <!-- Dải Icon Navigation -->
  <div class="flex items-center justify-between pt-1 border-t border-gray-100 dark:border-gray-800">
    <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer">
      <ol-icon name="wallet" size="md"></ol-icon>
    </button>
    <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer">
      <ol-icon name="file-lines" size="md"></ol-icon>
    </button>
    <button type="button" class="w-9 h-9 rounded-full bg-brand-700 text-white flex items-center justify-center shadow-xs hover:bg-brand-700 cursor-pointer">
      <ol-icon name="plus" size="md"></ol-icon>
    </button>
    <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer">
      <ol-icon name="adjustments-vertical" size="md"></ol-icon>
    </button>
    <button type="button" class="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 cursor-pointer">
      <ol-icon name="user-circle" size="md"></ol-icon>
    </button>
  </div>
</div>`;

  // 1. Mobile Variants TypeScript Code
  readonly mobileVariantsTsCode = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BottomNavComponent, BottomNavItemComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-bottom-nav-variants',
  standalone: true,
  imports: [CommonModule, BottomNavComponent, BottomNavItemComponent, IconComponent],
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
<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-md px-4 sm:px-8 py-3 flex items-center justify-between gap-3 min-w-0">
  <!-- Trái: Thời lượng cuộc gọi -->
  <div class="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 shrink-0">
    <ol-icon name="clock" size="sm" class="text-gray-400"></ol-icon>
    <span>12:43 AM</span>
  </div>

  <!-- Giữa: Các nút điều khiển cuộc gọi -->
  <div class="flex items-center gap-2 sm:gap-3 shrink-0">
    <button
      type="button"
      (click)="toggleMute()"
      class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer transition-colors"
      [class]="isMuted() ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-950/40' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'"
      [title]="isMuted() ? 'Bật Mic' : 'Tắt Mic'"
    >
      <ol-icon name="microphone" size="sm"></ol-icon>
    </button>
    <button
      type="button"
      (click)="toggleVideo()"
      class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer transition-colors"
      [class]="isVideoOff() ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-950/40' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'"
      [title]="isVideoOff() ? 'Bật Camera' : 'Tắt Camera'"
    >
      <ol-icon name="video-camera" size="sm"></ol-icon>
    </button>
    <button type="button" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Cảm xúc">
      <ol-icon name="face-grin" size="sm"></ol-icon>
    </button>
    <button type="button" class="hidden sm:flex w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" title="Tuỳ chỉnh">
      <ol-icon name="adjustments-horizontal" size="sm"></ol-icon>
    </button>

    <!-- Nút Ngắt Kết Nối Màu Đỏ Danger -->
    <button type="button" class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs hover:bg-red-700 cursor-pointer" title="Rời phòng học">
      <ol-icon name="phone-hangup" size="sm"></ol-icon>
    </button>
  </div>

  <!-- Phải: Thông tin phòng học -->
  <div class="hidden sm:flex items-center gap-3 text-gray-500 dark:text-gray-400 shrink-0">
    <div class="flex items-center gap-1 text-xs">
      <ol-icon name="users" size="sm"></ol-icon>
      <span class="font-semibold">32</span>
    </div>
    <ol-icon name="volume-up" size="sm" class="cursor-pointer hover:text-gray-900 dark:hover:text-white"></ol-icon>
    <ol-icon name="info-circle" size="sm" class="cursor-pointer hover:text-gray-900 dark:hover:text-white"></ol-icon>
  </div>
</div>`;

  // 2. Online Call Bar TypeScript Code
  readonly callBarTsCode = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-bottom-call-bar',
  standalone: true,
  imports: [CommonModule, IconComponent],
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
<div class="w-full bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-md px-4 sm:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
  <!-- Trái: Thumbnail & Tên bài giảng -->
  <div class="flex items-center gap-3 w-full md:w-auto min-w-0">
    <div class="w-10 h-10 rounded-lg bg-brand-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
      ÔL
    </div>
    <div class="truncate">
      <div class="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white truncate">Hướng dẫn nhanh trong 20 phút</div>
      <div class="text-2xs text-gray-400 truncate">Khóa ôn thi THPT Quốc Gia môn Toán</div>
    </div>
  </div>

  <!-- Giữa: Nút điều khiển phát & Tiến trình -->
  <div class="flex flex-col items-center gap-1.5 w-full max-w-md">
    <div class="flex items-center gap-4 sm:gap-6">
      <button type="button" class="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer" title="Trộn">
        <ol-icon name="shuffle" size="sm"></ol-icon>
      </button>
      <button type="button" class="text-gray-600 dark:text-gray-300 hover:text-brand-700 cursor-pointer" title="Bài trước">
        <ol-icon name="backward-step" size="sm"></ol-icon>
      </button>
      <button
        type="button"
        (click)="togglePlay()"
        class="w-8 h-8 rounded-full bg-brand-700 text-white flex items-center justify-center shadow-xs hover:bg-brand-700 cursor-pointer"
        [title]="isPlaying() ? 'Tạm dừng' : 'Phát'"
      >
        <ol-icon [name]="isPlaying() ? 'pause' : 'play'" size="xs"></ol-icon>
      </button>
      <button type="button" class="text-gray-600 dark:text-gray-300 hover:text-brand-700 cursor-pointer" title="Bài tiếp">
        <ol-icon name="forward-step" size="sm"></ol-icon>
      </button>
      <button type="button" class="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer" title="Lặp lại">
        <ol-icon name="arrows-repeat" size="sm"></ol-icon>
      </button>
    </div>

    <!-- Thanh tiến trình thời lượng bài giảng -->
    <div class="w-full flex items-center gap-2.5 text-2xs text-gray-500 font-medium">
      <span>3:45</span>
      <div class="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div class="w-3/4 h-full bg-brand-700 rounded-full"></div>
      </div>
      <span>5:00</span>
    </div>
  </div>

  <!-- Phải: Tiện ích bài giảng -->
  <div class="hidden md:flex items-center gap-3 text-gray-400 shrink-0">
    <button type="button" class="hover:text-gray-700 dark:hover:text-white cursor-pointer" title="Danh sách phát">
      <ol-icon name="list-music" size="sm"></ol-icon>
    </button>
    <button type="button" class="hover:text-gray-700 dark:hover:text-white cursor-pointer" title="Phụ đề">
      <ol-icon name="caption" size="sm"></ol-icon>
    </button>
    <button type="button" class="hover:text-gray-700 dark:hover:text-white cursor-pointer" title="Phóng to">
      <ol-icon name="expand" size="sm"></ol-icon>
    </button>
    <button type="button" class="hover:text-gray-700 dark:hover:text-white cursor-pointer" title="Âm lượng">
      <ol-icon name="volume-up" size="sm"></ol-icon>
    </button>
  </div>
</div>`;

  // 3. Media Player Bar TypeScript Code
  readonly mediaPlayerBarTsCode = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-bottom-media-player-bar',
  standalone: true,
  imports: [CommonModule, IconComponent],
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
      name: 'badgeTheme',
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
      description: 'Trạng thái kích hoạt của mục (chuyển sang màu thương hiệu text-brand-700).',
    },
  ];
}
