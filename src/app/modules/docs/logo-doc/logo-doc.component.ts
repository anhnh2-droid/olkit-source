import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-logo-doc',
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
          <ol-icon name="onluyen-logo" size="xl" />
          <h1 class="text-3xl font-bold tracking-tight text-heading">
            Biểu trưng & Logo (Brand Identity)
          </h1>
          <app-figma-link nodeId="3279:21066" />
        </div>
        <p class="mt-2 text-sm text-body">
          Quy chuẩn hiển thị logo thương hiệu Ôn Luyện, tỉ lệ kích thước và các biến thể màu sắc.
        </p>
      </div>

      <!-- Logo Variants -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Variant 1: Primary Brand Logo (Light BG) -->
        <div
          class="p-6 bg-white rounded-base border border-gray-200 shadow-2xs flex flex-col items-center justify-center min-h-48 text-center"
        >
          <div class="flex items-center gap-3 mb-4">
            <div
              class="w-10 h-10 rounded-base bg-brand-700 flex items-center justify-center text-white font-bold text-xl shadow-sm"
            >
              OL
            </div>
            <span class="text-2xl font-bold tracking-tight text-gray-900">Ôn Luyện</span>
          </div>
          <span class="text-xs font-semibold text-gray-600">Primary Logo (Nền sáng)</span>
        </div>

        <!-- Variant 2: Inverted Logo (Dark BG) -->
        <div
          class="p-6 bg-gray-900 rounded-base border border-gray-800 shadow-2xs flex flex-col items-center justify-center min-h-48 text-center"
        >
          <div class="flex items-center gap-3 mb-4">
            <div
              class="w-10 h-10 rounded-base bg-brand-500 flex items-center justify-center text-white font-bold text-xl shadow-sm"
            >
              OL
            </div>
            <span class="text-2xl font-bold tracking-tight text-white">Ôn Luyện</span>
          </div>
          <span class="text-xs font-semibold text-gray-400">Inverted Logo (Nền tối)</span>
        </div>

        <!-- Variant 3: Monochrome Logo -->
        <div
          class="p-6 bg-neutral-secondary rounded-base border border-default shadow-2xs flex flex-col items-center justify-center min-h-48 text-center"
        >
          <div class="flex items-center gap-3 mb-4">
            <div
              class="w-10 h-10 rounded-base bg-black dark:bg-white flex items-center justify-center text-white dark:text-black font-bold text-xl shadow-sm"
            >
              OL
            </div>
            <span class="text-2xl font-bold tracking-tight text-heading">Ôn Luyện</span>
          </div>
          <span class="text-xs font-semibold text-body-subtle">Monochrome (Đơn sắc)</span>
        </div>
      </div>

      <!-- Safe Space & Minimum Size Rules -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-4">
        <h2 class="text-lg font-semibold text-heading">
          Quy định Vùng an toàn & Kích thước tối thiểu
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-body">
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <h4 class="font-semibold text-heading mb-1 flex items-center gap-2">
              <ol-icon name="ruler" size="sm" class="text-brand-700" />
              <span>Vùng an toàn (Clear Space)</span>
            </h4>
            <p class="text-xs text-body-subtle">
              Khoảng cách tối thiểu từ mép logo đến bất kỳ đối tượng đồ họa hay văn bản nào khác
              luôn tối thiểu bằng chiều rộng ký tự "O" (16px).
            </p>
          </div>
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <h4 class="font-semibold text-heading mb-1 flex items-center gap-2">
              <ol-icon name="widget" size="sm" class="text-brand-700" />
              <span>Kích thước tối thiểu</span>
            </h4>
            <p class="text-xs text-body-subtle">
              Trên môi trường kỹ thuật số, chiều cao tối thiểu của logo có kèm chữ là 28px, đối với
              biểu tượng Icon độc lập là 20px.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoDocComponent {}
