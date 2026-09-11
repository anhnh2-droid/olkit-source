import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-patterns-doc',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="space-y-8">
      <div>
        <div class="flex items-center gap-2 mb-2">
          <span
            class="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400"
            >Nền tảng</span
          >
          <span class="text-neutral-400">•</span>
          <span class="text-xs text-body-subtle">Figma Token: #1240:64187</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="widget" size="xl" class="text-brand-700 dark:text-brand-400" />
          <h1 class="text-3xl font-bold tracking-tight text-heading">Hoạ tiết (Patterns)</h1>
        </div>
        <p class="mt-2 text-sm text-body">
          Quy chuẩn hoạ tiết hình học và hiệu ứng bề mặt dùng cho Card, Banner và Background của Ôn
          Luyện.
        </p>
      </div>

      <!-- Patterns Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Pattern 1: Dot Matrix Grid -->
        <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-3">
          <div
            class="h-40 rounded-base bg-brand-900 relative overflow-hidden flex items-center justify-center border border-brand-800"
            style="background-image: radial-gradient(rgba(255, 255, 255, 0.25) 1.5px, transparent 1.5px); background-size: 16px 16px;"
          >
            <div class="relative z-10 text-center text-white">
              <span class="text-lg font-bold">Dot Grid Pattern</span>
              <p class="text-xs text-brand-200">Radial 1.5px / 16px step</p>
            </div>
          </div>
          <div>
            <h3 class="font-semibold text-heading text-sm">Lưới chấm (Dot Grid)</h3>
            <p class="text-xs text-body-subtle mt-0.5">
              Dùng cho background card khóa học, section công nghệ, banner khoa học.
            </p>
          </div>
        </div>

        <!-- Pattern 2: Subtle Waves Grid -->
        <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-3">
          <div
            class="h-40 rounded-base bg-linear-to-r from-brand-700 via-indigo-700 to-purple-800 relative overflow-hidden flex items-center justify-center border border-brand-700"
          >
            <div
              class="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl"
            ></div>
            <div
              class="absolute -top-10 -left-10 w-48 h-48 bg-brand-400/20 rounded-full blur-2xl"
            ></div>
            <div class="relative z-10 text-center text-white">
              <span class="text-lg font-bold">Aurora Gradient Glow</span>
              <p class="text-xs text-purple-200">Mesh blur overlays</p>
            </div>
          </div>
          <div>
            <h3 class="font-semibold text-heading text-sm">Dải phát sáng Aurora (Glow Pattern)</h3>
            <p class="text-xs text-body-subtle mt-0.5">
              Dùng cho Hero banner trang chủ, CTA nổi bật và Premium badge.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatternsDocComponent {}
