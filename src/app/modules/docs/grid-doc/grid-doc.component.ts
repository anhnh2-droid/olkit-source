import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-grid-doc',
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
          <span class="text-xs text-body-subtle">Figma Token: #3210:20947</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="widget-2" size="xl" class="text-brand-700 dark:text-brand-400" />
          <h1 class="text-3xl font-bold tracking-tight text-heading">Lưới bố cục (Grid Layout)</h1>
          <app-figma-link nodeId="3210:20952" />
        </div>
        <p class="mt-2 text-sm text-body">
          Hệ thống lưới Responsive 12 cột, Breakpoints và Container specs từ Figma Ôn Luyện Design
          System.
        </p>
      </div>

      <!-- Breakpoint Table -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-4">
        <h2 class="text-lg font-semibold text-heading">Breakpoints & Responsive Grid</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr
                class="border-b border-default text-xs uppercase tracking-wider text-body-subtle bg-neutral-secondary"
              >
                <th class="p-3">Breakpoint</th>
                <th class="p-3">Min Width</th>
                <th class="p-3">Columns</th>
                <th class="p-3">Margin</th>
                <th class="p-3">Gutter</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              @for (b of breakpoints; track b.name) {
                <tr class="hover:bg-neutral-secondary/50">
                  <td class="p-3 font-semibold text-heading whitespace-nowrap">
                    <code>{{ b.name }}</code> ({{ b.label }})
                  </td>
                  <td class="p-3 font-medium text-body whitespace-nowrap">
                    {{ b.minWidth }}
                  </td>
                  <td class="p-3 text-body whitespace-nowrap">
                    {{ b.columns }}
                  </td>
                  <td class="p-3 text-body-subtle whitespace-nowrap">
                    {{ b.margin }}
                  </td>
                  <td class="p-3 text-body-subtle whitespace-nowrap">
                    {{ b.gutter }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- 12-Column Visual Demo -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-4">
        <h2 class="text-lg font-semibold text-heading">12-Column Grid System Demo</h2>
        <div
          class="grid grid-cols-12 gap-2 bg-neutral-secondary p-4 rounded-base border border-default"
        >
          @for (i of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; track i) {
            <div
              class="h-12 bg-brand-100 dark:bg-brand-900/50 border border-brand-300 dark:border-brand-700 rounded-xs flex items-center justify-center text-xs font-semibold text-brand-700 dark:text-brand-300"
            >
              col-1
            </div>
          }
        </div>

        <div
          class="grid grid-cols-12 gap-2 bg-neutral-secondary p-4 rounded-base border border-default"
        >
          <div
            class="col-span-4 h-12 bg-indigo-100 dark:bg-indigo-900/50 border border-indigo-300 dark:border-indigo-700 rounded-xs flex items-center justify-center text-xs font-semibold text-indigo-700 dark:text-indigo-300"
          >
            col-span-4 (Sidebar)
          </div>
          <div
            class="col-span-8 h-12 bg-brand-100 dark:bg-brand-900/50 border border-brand-300 dark:border-brand-700 rounded-xs flex items-center justify-center text-xs font-semibold text-brand-700 dark:text-brand-300"
          >
            col-span-8 (Main Content)
          </div>
        </div>

        <div
          class="grid grid-cols-12 gap-2 bg-neutral-secondary p-4 rounded-base border border-default"
        >
          <div
            class="col-span-6 h-12 bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-300 dark:border-emerald-700 rounded-xs flex items-center justify-center text-xs font-semibold text-emerald-700 dark:text-emerald-300"
          >
            col-span-6 (1/2)
          </div>
          <div
            class="col-span-6 h-12 bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-300 dark:border-emerald-700 rounded-xs flex items-center justify-center text-xs font-semibold text-emerald-700 dark:text-emerald-300"
          >
            col-span-6 (1/2)
          </div>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GridDocComponent {
  readonly breakpoints = [
    {
      name: 'xs',
      label: 'Mobile Portrait',
      minWidth: '< 640px',
      columns: '4 cols',
      margin: '16px',
      gutter: '12px',
    },
    {
      name: 'sm',
      label: 'Mobile Landscape',
      minWidth: '640px',
      columns: '8 cols',
      margin: '24px',
      gutter: '16px',
    },
    {
      name: 'md',
      label: 'Tablet',
      minWidth: '768px',
      columns: '12 cols',
      margin: '32px',
      gutter: '20px',
    },
    {
      name: 'lg',
      label: 'Desktop nhỏ',
      minWidth: '1024px',
      columns: '12 cols',
      margin: '32px',
      gutter: '24px',
    },
    {
      name: 'xl',
      label: 'Desktop chuẩn',
      minWidth: '1280px',
      columns: '12 cols',
      margin: 'Max 1200px',
      gutter: '24px',
    },
    {
      name: '2xl',
      label: 'Màn hình lớn',
      minWidth: '1536px',
      columns: '12 cols',
      margin: 'Max 1440px',
      gutter: '32px',
    },
  ];
}
