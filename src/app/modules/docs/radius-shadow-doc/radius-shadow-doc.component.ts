import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-radius-shadow-doc',
  standalone: true,
  imports: [CommonModule, OlIcon, FigmaLinkComponent],
  template: `
    <div class="space-y-8">
      <div>
        <div class="mb-2">
          <app-figma-link nodeId="3201:20979" />
        </div>
        <div class="flex items-center gap-2 mb-2">
          <span class="text-xs font-semibold tracking-wider text-fg-brand uppercase">Nền tảng</span>
          <span class="text-body-subtle">•</span>
          <span class="text-xs text-body-subtle">Figma Token: #3210:20952</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="widget-2" size="xl" class="text-fg-brand" />
          <h1 class="text-3xl font-extrabold tracking-tight text-heading">
            Bo góc & Đổ bóng (Border Radius & Shadow)
          </h1>
        </div>
        <p class="mt-2 text-sm text-body">
          Quy chuẩn các mức độ bo góc và đổ bóng (Elevation) chuẩn Figma Ôn Luyện Design System.
        </p>
      </div>

      <!-- Border Radius -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-6">
        <div>
          <h2 class="text-lg font-semibold text-heading">Bo góc (Border Radius)</h2>
          <p class="text-xs text-body-subtle mt-1">Các mức độ bo góc từ 0px đến Full circle.</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
          @for (r of radiusList; track r.name) {
            <div
              class="flex flex-col items-center text-center p-3 bg-neutral-secondary border border-default rounded-base"
            >
              <div
                class="w-16 h-16 bg-brand flex items-center justify-center text-white text-xs font-bold mb-3 shadow-sm"
                [style.borderRadius]="r.value"
              >
                {{ r.value }}
              </div>
              <span class="font-semibold text-xs text-heading">{{ r.name }}</span>
              <span class="text-[11px] text-body-subtle">{{ r.usage }}</span>
            </div>
          }
        </div>
      </div>

      <!-- Border Width -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-6">
        <div>
          <h2 class="text-lg font-semibold text-heading">Độ dày viền (Border Width)</h2>
          <p class="text-xs text-body-subtle mt-1">Quy chuẩn độ dày nét viền.</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          @for (b of borderList; track b.name) {
            <div
              class="flex flex-col items-center text-center p-4 bg-neutral-secondary border border-default rounded-base"
            >
              <div
                class="w-20 h-20 bg-neutral-primary border-brand flex items-center justify-center text-body text-xs font-bold mb-3 rounded-base"
                [style.borderWidth]="b.value"
              >
                {{ b.value }}
              </div>
              <span class="font-semibold text-xs text-heading">{{ b.name }}</span>
              <span class="text-[11px] text-body-subtle">{{ b.desc }}</span>
            </div>
          }
        </div>
      </div>

      <!-- Box Shadows / Elevation -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-6">
        <div>
          <h2 class="text-lg font-semibold text-heading">Đổ bóng (Elevation & Box Shadow)</h2>
          <p class="text-xs text-body-subtle mt-1">Hệ thống bóng mờ phân tầng độ nổi giao diện.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          @for (s of shadowList; track s.name) {
            <div
              class="p-5 bg-neutral-primary rounded-base border border-default flex flex-col items-center text-center justify-center min-h-32"
              [style.boxShadow]="s.boxShadow"
            >
              <span class="font-semibold text-sm text-heading">{{ s.name }}</span>
              <span class="text-xs text-body-subtle mt-1 font-mono">{{ s.desc }}</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadiusShadowDocComponent {
  /**
   * Thang bo góc — **đủ 12 bậc**, khớp collection `Themes` của Figma.
   *
   * Bản cũ liệt kê 8 bậc và bỏ sót `.rounded-md`, đúng bậc thư viện dùng
   * **nhiều nhất (692 lượt)**. Người đọc bảng này sẽ tưởng `.rounded-base` mới
   * là bậc 12px chuẩn, trong khi mã hầu như chỉ dùng `.rounded-md`.
   *
   * Hai cặp trùng giá trị (`base`/`md` = 12px, `xl`/`2xl` = 24px) là **do
   * Figma**, không phải lỗi code: cả hai cặp cùng alias về một biến Primitives.
   *
   * Lưu ý thang này **đổi nghĩa tên chuẩn của Tailwind** — `rounded-md` ở đây
   * là 12px, Tailwind gốc là 6px. Đúng chủ đích (bám Figma), nhưng phải biết.
   */
  readonly radiusList = [
    { name: '.rounded-none', value: '0px', usage: 'Bỏ bo góc' },
    { name: '.rounded-xxs', value: '2px', usage: 'Tag siêu nhỏ' },
    { name: '.rounded-xs', value: '4px', usage: 'Badge, Chip' },
    { name: '.rounded-sm', value: '6px', usage: 'Button nhỏ' },
    { name: '.rounded', value: '8px', usage: 'Default input' },
    { name: '.rounded-base', value: '12px', usage: 'Bí danh của .rounded-md' },
    { name: '.rounded-md', value: '12px', usage: 'Bo chuẩn — dùng nhiều nhất' },
    { name: '.rounded-lg', value: '16px', usage: 'Modal, Dialog' },
    { name: '.rounded-xl', value: '24px', usage: 'Feature Box' },
    { name: '.rounded-2xl', value: '24px', usage: 'Bí danh của .rounded-xl' },
    { name: '.rounded-3xl', value: '32px', usage: 'Khung trang trí lớn' },
    { name: '.rounded-full', value: '9999px', usage: 'Pill / Avatar' },
  ];

  readonly borderList = [
    { name: '.border', value: '1px', desc: 'Viền mặc định' },
    { name: '.border-md', value: '2px', desc: 'Viền trung bình / Active' },
    { name: '.border-lg', value: '4px', desc: 'Viền dày / Focus ring' },
    { name: '.border-xl', value: '8px', desc: 'Viền siêu dày' },
  ];

  readonly shadowList = [
    {
      name: 'shadow-2xs',
      desc: '0 1px 2px rgba(0,0,0,0.05)',
      boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
    },
    {
      name: 'shadow-xs',
      desc: 'Subtle elevation 1',
      boxShadow: '0px 1px 0.5px 0.05px rgba(29, 41, 61, 0.02)',
    },
    { name: 'shadow-sm', desc: 'Cards hover', boxShadow: '0px 1px 2px 0px rgba(29, 41, 61, 0.05)' },
    {
      name: 'shadow-md',
      desc: 'Dropdown / Popover',
      boxShadow: '0px 4px 6px -1px rgba(29, 41, 61, 0.1), 0px 2px 4px -2px rgba(29, 41, 61, 0.1)',
    },
    {
      name: 'shadow-lg',
      desc: 'Dialog / Modal',
      boxShadow: '0px 10px 15px -3px rgba(29, 41, 61, 0.1), 0px 4px 6px -4px rgba(29, 41, 61, 0.1)',
    },
    {
      name: 'shadow-xl',
      desc: 'Float Action Drawer',
      boxShadow:
        '0px 20px 25px -5px rgba(29, 41, 61, 0.1), 0px 8px 10px -6px rgba(29, 41, 61, 0.1)',
    },
    {
      name: 'shadow-2xl',
      desc: 'Lightbox / Overlay',
      boxShadow: '0px 25px 50px -12px rgba(29, 41, 61, 0.25)',
    },
    {
      name: 'shadow-inner',
      desc: 'Inset depressed effect',
      boxShadow: 'inset 0px 2px 4px 0px rgba(0, 0, 0, 0.05)',
    },
  ];
}
