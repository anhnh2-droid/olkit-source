import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../../../../../projects/olkit/src/lib/icon/icon.component';

interface TypeScaleItem {
  name: string;
  className: string;
  size: string;
  lineHeight: string;
  sample: string;
  usage: string;
}

@Component({
  selector: 'app-typography-doc',
  standalone: true,
  imports: [CommonModule, OlIcon, FigmaLinkComponent],
  template: `
    <div class="space-y-8">
      <div>
        <div class="mb-2">
          <app-figma-link nodeId="2701:21012" />
        </div>
        <div class="flex items-center gap-2 mb-2">
          <span class="text-xs font-semibold tracking-wider text-fg-brand uppercase">Nền tảng</span>
          <span class="text-body-subtle">•</span>
          <span class="text-xs text-body-subtle">Figma Token: #3212:21096</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="book-open" size="xl" class="text-fg-brand" />
          <h1 class="text-3xl font-extrabold tracking-tight text-heading">Kiểu chữ (Typography)</h1>
        </div>
        <p class="mt-2 text-sm text-body">
          Hệ thống typographic scale chuẩn Figma Ôn Luyện Design System. Font chính thức:
          <strong>Inter</strong>.
        </p>
      </div>

      <!-- Font Family & Weights -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-4">
        <h2 class="text-lg font-semibold text-heading">Font Family & Font Weights</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <span class="text-xs text-body-subtle block mb-1">Regular (400)</span>
            <p class="font-normal text-heading text-lg">Ôn Luyện DS</p>
          </div>
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <span class="text-xs text-body-subtle block mb-1">Medium (500)</span>
            <p class="font-medium text-heading text-lg">Ôn Luyện DS</p>
          </div>
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <span class="text-xs text-body-subtle block mb-1">Semi Bold (600)</span>
            <p class="font-semibold text-heading text-lg">Ôn Luyện DS</p>
          </div>
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <span class="text-xs text-body-subtle block mb-1">Bold (700)</span>
            <p class="font-bold text-heading text-lg">Ôn Luyện DS</p>
          </div>
          <div class="p-4 bg-neutral-secondary rounded-base border border-default">
            <span class="text-xs text-body-subtle block mb-1">Extra Bold (800)</span>
            <p class="font-extrabold text-heading text-lg">Ôn Luyện DS</p>
          </div>
        </div>
      </div>

      <!-- Type Scale Table -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-4">
        <h2 class="text-lg font-semibold text-heading">Typographic Scale</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr
                class="border-b border-default text-xs uppercase tracking-wider text-body-subtle bg-neutral-secondary"
              >
                <th scope="col" class="p-3">Level / Class</th>
                <th scope="col" class="p-3">Size / Line-height</th>
                <th scope="col" class="p-3">Usage</th>
                <th scope="col" class="p-3">Preview Sample</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              @for (item of typeScales; track item.name) {
                <tr class="hover:bg-neutral-secondary/50">
                  <td class="p-3 font-semibold text-heading whitespace-nowrap">
                    <code>.{{ item.className }}</code>
                  </td>
                  <td class="p-3 text-body whitespace-nowrap">
                    {{ item.size }} / {{ item.lineHeight }}
                  </td>
                  <td class="p-3 text-body-subtle text-xs whitespace-nowrap">
                    {{ item.usage }}
                  </td>
                  <!-- KHÔNG dùng truncate max-w-md ở đây: bảng này tồn tại
                       để trưng bày mẫu chữ, cắt cụt là mất đúng thứ cần xem.
                       max-w-md khoá cứng 28rem cho MỌI bậc nên bậc càng lớn cắt
                       càng sớm — đo ra .text-lg mất 122px. Bảng đã có
                       overflow-x-auto bọc ngoài nên chữ dài không gây tràn.
                       (Không viết dấu backtick trong chú thích: template này là
                       template literal, backtick sẽ cắt đứt chuỗi.) -->
                  <td class="p-3 min-w-md">
                    <p [class]="item.className + ' text-heading font-medium'">
                      {{ item.sample }}
                    </p>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypographyDocComponent {
  readonly typeScales: TypeScaleItem[] = [
    {
      name: 'text-2xs',
      className: 'text-2xs',
      size: '10px (0.625rem)',
      lineHeight: '14px',
      sample: 'Nâng cao chất lượng học tập với hệ thống Ôn Luyện Design System',
      usage: 'Badge nhỏ, tags, label phụ',
    },
    {
      name: 'text-xs',
      className: 'text-xs',
      size: '12px (0.75rem)',
      lineHeight: '16px',
      sample: 'Nâng cao chất lượng học tập với hệ thống Ôn Luyện Design System',
      usage: 'Helper text, caption',
    },
    {
      name: 'text-sm',
      className: 'text-sm',
      size: '14px (0.875rem)',
      lineHeight: '20px',
      sample: 'Nâng cao chất lượng học tập với hệ thống Ôn Luyện Design System',
      usage: 'Form controls, body nhỏ',
    },
    {
      name: 'text-base',
      className: 'text-base',
      size: '16px (1rem)',
      lineHeight: '24px',
      sample: 'Nâng cao chất lượng học tập với hệ thống Ôn Luyện Design System',
      usage: 'Body văn bản chuẩn',
    },
    {
      name: 'text-lg',
      className: 'text-lg',
      size: '18px (1.125rem)',
      lineHeight: '28px',
      sample: 'Nâng cao chất lượng học tập với hệ thống Ôn Luyện Design System',
      usage: 'Card title, Subheading',
    },
    {
      name: 'text-xl',
      className: 'text-xl',
      size: '20px (1.25rem)',
      lineHeight: '28px',
      sample: 'Nâng cao chất lượng học tập với hệ thống Ôn Luyện',
      usage: 'Section title nhỏ, modal header',
    },
    {
      name: 'text-2xl',
      className: 'text-2xl',
      size: '24px (1.5rem)',
      lineHeight: '32px',
      sample: 'Nâng cao chất lượng học tập với Ôn Luyện',
      usage: 'Page sub-header',
    },
    {
      name: 'text-3xl',
      className: 'text-3xl',
      size: '30px (1.875rem)',
      lineHeight: '36px',
      sample: 'Ôn Luyện Design System',
      usage: 'Page heading tiêu đề chính',
    },
    {
      name: 'text-4xl',
      className: 'text-4xl',
      size: '36px (2.25rem)',
      lineHeight: '40px',
      sample: 'Ôn Luyện Design System',
      usage: 'Hero title',
    },
    {
      name: 'text-5xl',
      className: 'text-5xl',
      size: '48px (3rem)',
      lineHeight: '48px',
      sample: 'Ôn Luyện',
      usage: 'Display title',
    },
    {
      name: 'text-6xl',
      className: 'text-6xl',
      size: '60px (3.75rem)',
      lineHeight: '60px',
      sample: 'OLKit',
      usage: 'Display large',
    },
  ];
}
