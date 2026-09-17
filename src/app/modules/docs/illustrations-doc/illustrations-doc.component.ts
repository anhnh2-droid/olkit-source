import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-illustrations-doc',
  standalone: true,
  imports: [CommonModule, OlIcon, FigmaLinkComponent],
  template: `
    <div class="space-y-8">
      <div>
        <div class="mb-2">
          <app-figma-link nodeId="1240:64187" />
        </div>
        <div class="flex items-center gap-2 mb-2">
          <span class="text-xs font-semibold tracking-wider text-fg-brand uppercase">Nền tảng</span>
          <span class="text-body-subtle">•</span>
          <span class="text-xs text-body-subtle">Figma Token: #3279:21066</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="paint" size="xl" class="text-fg-brand" />
          <h1 class="text-3xl font-extrabold tracking-tight text-heading">
            Minh hoạ (Illustrations)
          </h1>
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
            class="w-20 h-20 rounded-full bg-brand-softer flex items-center justify-center mb-4 border border-brand-subtle text-fg-brand"
          >
            <ol-icon name="folder-open" [size]="36" />
          </div>
          <h2 class="font-semibold text-heading text-base">Chưa có dữ liệu</h2>
          <p class="text-xs text-body-subtle mt-1">
            Sử dụng khi danh sách bài tập hoặc lịch học trống.
          </p>
        </div>

        <!-- Case 2: Search Not Found -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-warning-soft/30 flex items-center justify-center mb-4 border border-warning-subtle text-fg-warning"
          >
            <ol-icon name="minimalistic-magnifer-zoom-out" [size]="36" />
          </div>
          <h2 class="font-semibold text-heading text-base">Không tìm thấy</h2>
          <p class="text-xs text-body-subtle mt-1">Sử dụng khi tìm kiếm không trả về kết quả.</p>
        </div>

        <!-- Case 3: Success Completion -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-success-soft/30 flex items-center justify-center mb-4 border border-success-subtle text-fg-success"
          >
            <ol-icon name="medal-star" [size]="36" />
          </div>
          <h2 class="font-semibold text-heading text-base">Hoàn thành bài thi</h2>
          <p class="text-xs text-body-subtle mt-1">Sử dụng cho màn hình nộp bài thành công.</p>
        </div>

        <!-- Case 4: Maintenance / 404 -->
        <div
          class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs flex flex-col items-center text-center"
        >
          <div
            class="w-20 h-20 rounded-full bg-purple-50/30 flex items-center justify-center mb-4 border border-purple-line text-fg-purple"
          >
            <ol-icon name="tuning-4" [size]="36" />
          </div>
          <h2 class="font-semibold text-heading text-base">Đang bảo trì</h2>
          <p class="text-xs text-body-subtle mt-1">Sử dụng khi tính năng đang nâng cấp.</p>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IllustrationsDocComponent {}
