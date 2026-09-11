import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-illustrations-doc',
  standalone: true,
  imports: [CommonModule, IconComponent, FigmaLinkComponent],
  template: `
    <div class="space-y-8">
      <div>
        <div class="flex items-center gap-2 mb-2">
          <span
            class="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400"
            >Nền tảng</span
          >
          <span class="text-neutral-400">•</span>
          <span class="text-xs text-body-subtle">Figma Token: #3279:21066</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="paint" size="xl" class="text-brand-700 dark:text-brand-400" />
          <h1 class="text-3xl font-bold tracking-tight text-heading">Minh hoạ (Illustrations)</h1>
          <app-figma-link nodeId="1240:64187" />
        </div>
        <p class="mt-2 text-sm text-body">
          Quy chuẩn các hình ảnh minh hoạ trạng thái giao diện (Empty state, Không tìm thấy dữ liệu,
          Lỗi 404, Thành công).
        </p>
      </div>

      <!-- Illustration Cases -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <!-- Case 1: Empty State -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center mb-4 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-400"
          >
            <ol-icon name="folder-open" [size]="36" />
          </div>
          <h3 class="font-semibold text-heading text-base">Chưa có dữ liệu</h3>
          <p class="text-xs text-body-subtle mt-1">
            Sử dụng khi danh sách bài tập hoặc lịch học trống.
          </p>
        </div>

        <!-- Case 2: Search Not Found -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center mb-4 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400"
          >
            <ol-icon name="minimalistic-magnifer-zoom-out" [size]="36" />
          </div>
          <h3 class="font-semibold text-heading text-base">Không tìm thấy</h3>
          <p class="text-xs text-body-subtle mt-1">Sử dụng khi tìm kiếm không trả về kết quả.</p>
        </div>

        <!-- Case 3: Success Completion -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mb-4 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400"
          >
            <ol-icon name="medal-star" [size]="36" />
          </div>
          <h3 class="font-semibold text-heading text-base">Hoàn thành bài thi</h3>
          <p class="text-xs text-body-subtle mt-1">Sử dụng cho màn hình nộp bài thành công.</p>
        </div>

        <!-- Case 4: Maintenance / 404 -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center mb-4 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400"
          >
            <ol-icon name="tuning-4" [size]="36" />
          </div>
          <h3 class="font-semibold text-heading text-base">Đang bảo trì</h3>
          <p class="text-xs text-body-subtle mt-1">Sử dụng khi tính năng đang nâng cấp.</p>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IllustrationsDocComponent {}
