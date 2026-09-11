import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-spacing-doc',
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
          <span class="text-xs text-body-subtle">Figma Token: #3201:20979</span>
        </div>
        <div class="flex items-center gap-3">
          <ol-icon name="ruler" size="xl" class="text-brand-700 dark:text-brand-400" />
          <h1 class="text-3xl font-bold tracking-tight text-heading">Khoảng cách (Spacing)</h1>
          <app-figma-link nodeId="3212:21096" />
        </div>
        <p class="mt-2 text-sm text-body">
          Hệ thống Spacing scale chuẩn 4px Base Grid từ Figma Ôn Luyện Design System.
        </p>
      </div>

      <!-- Spacing Scale Table -->
      <div class="p-6 bg-neutral-primary rounded-base border border-default shadow-2xs space-y-4">
        <h2 class="text-lg font-semibold text-heading">4px Base Grid Spacing Scale</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr
                class="border-b border-default text-xs uppercase tracking-wider text-body-subtle bg-neutral-secondary"
              >
                <th class="p-3">Token Name</th>
                <th class="p-3">CSS Variable</th>
                <th class="p-3">Pixel / Rem</th>
                <th class="p-3">Visual Preview</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              @for (item of spacingList; track item.name) {
                <tr class="hover:bg-neutral-secondary/50">
                  <td class="p-3 font-semibold text-heading whitespace-nowrap">
                    <code>{{ item.name }}</code>
                  </td>
                  <td class="p-3 text-body-subtle font-mono text-xs whitespace-nowrap">
                    <code>{{ item.variable }}</code>
                  </td>
                  <td class="p-3 text-body whitespace-nowrap font-medium">
                    {{ item.px }} ({{ item.rem }})
                  </td>
                  <td class="p-3">
                    <div class="flex items-center gap-2">
                      <div
                        class="bg-brand-700 h-4 rounded-xs shrink-0"
                        [style.width]="item.px"
                      ></div>
                      <span class="text-xs text-body-subtle">{{ item.desc }}</span>
                    </div>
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
export class SpacingDocComponent {
  readonly spacingList = [
    {
      name: 'space-0.5',
      variable: '--spacing-0_5',
      px: '2px',
      rem: '0.125rem',
      desc: 'Micro gap, divider offset',
    },
    {
      name: 'space-1',
      variable: '--spacing-1',
      px: '4px',
      rem: '0.25rem',
      desc: 'Badge compact padding',
    },
    {
      name: 'space-1.5',
      variable: '--spacing-1_5',
      px: '6px',
      rem: '0.375rem',
      desc: 'Button icon gap',
    },
    {
      name: 'space-2',
      variable: '--spacing-2',
      px: '8px',
      rem: '0.5rem',
      desc: 'Small padding / Form compact',
    },
    {
      name: 'space-2.5',
      variable: '--spacing-2_5',
      px: '10px',
      rem: '0.625rem',
      desc: 'Standard input padding y',
    },
    {
      name: 'space-3',
      variable: '--spacing-3',
      px: '12px',
      rem: '0.75rem',
      desc: 'Moderate padding',
    },
    {
      name: 'space-4',
      variable: '--spacing-4',
      px: '16px',
      rem: '1rem',
      desc: 'Standard container / Card inner',
    },
    { name: 'space-5', variable: '--spacing-5', px: '20px', rem: '1.25rem', desc: 'Card padding' },
    {
      name: 'space-6',
      variable: '--spacing-6',
      px: '24px',
      rem: '1.5rem',
      desc: 'Section padding',
    },
    {
      name: 'space-8',
      variable: '--spacing-8',
      px: '32px',
      rem: '2rem',
      desc: 'Large section gap',
    },
    {
      name: 'space-10',
      variable: '--spacing-10',
      px: '40px',
      rem: '2.5rem',
      desc: 'Section separation',
    },
    {
      name: 'space-12',
      variable: '--spacing-12',
      px: '48px',
      rem: '3rem',
      desc: 'Page section gap',
    },
    {
      name: 'space-16',
      variable: '--spacing-16',
      px: '64px',
      rem: '4rem',
      desc: 'Hero banner padding',
    },
  ];
}
