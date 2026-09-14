import { ChangeDetectionStrategy, Component, signal, DestroyRef, inject } from '@angular/core';
import { IconComponent } from '@edmicro/olkit';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';

interface ColorScale {
  step: string;
  varName: string;
  isDarkText?: boolean;
}

interface ColorPalette {
  name: string;
  description: string;
  scale: ColorScale[];
}

@Component({
  selector: 'app-colors-doc',
  standalone: true,
  imports: [CommonModule, FigmaLinkComponent, IconComponent],
  templateUrl: './colors-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorsDocComponent {
  private destroyRef = inject(DestroyRef);
  private timeoutId?: number;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timeoutId) clearTimeout(this.timeoutId);
    });
  }

  readonly copiedColor = signal<string | null>(null);

  /**
   * Lấy giá trị màu từ CSS variable
   */
  getColorValue(varName: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  }

  /**
   * Định nghĩa color palettes - CHỈ CẦN varName, màu HEX được lấy tự động từ primitives.css
   * Single Source of Truth: src/styles/primitives.css
   */
  readonly palettes: ColorPalette[] = [
    {
      name: 'Brand (Primary)',
      description: 'Màu nhận diện thương hiệu chính của Ôn Luyện Design System',
      scale: [
        { step: '50', varName: '--color-brand-50', isDarkText: true },
        { step: '100', varName: '--color-brand-100', isDarkText: true },
        { step: '200', varName: '--color-brand-200', isDarkText: true },
        { step: '300', varName: '--color-brand-300', isDarkText: true },
        { step: '400', varName: '--color-brand-400', isDarkText: true },
        { step: '500', varName: '--color-brand-500' },
        { step: '600', varName: '--color-brand-600' },
        { step: '700', varName: '--color-brand-700' },
        { step: '800', varName: '--color-brand-800' },
        { step: '850', varName: '--color-brand-850' },
        { step: '900', varName: '--color-brand-900' },
        { step: '950', varName: '--color-brand-950' },
      ],
    },
    {
      name: 'Gray',
      description: 'Dải màu trung tính xám chuẩn',
      scale: [
        { step: '50', varName: '--color-gray-50', isDarkText: true },
        { step: '100', varName: '--color-gray-100', isDarkText: true },
        { step: '200', varName: '--color-gray-200', isDarkText: true },
        { step: '300', varName: '--color-gray-300', isDarkText: true },
        { step: '400', varName: '--color-gray-400', isDarkText: true },
        { step: '500', varName: '--color-gray-500' },
        { step: '600', varName: '--color-gray-600' },
        { step: '700', varName: '--color-gray-700' },
        { step: '800', varName: '--color-gray-800' },
        { step: '900', varName: '--color-gray-900' },
        { step: '950', varName: '--color-gray-950' },
      ],
    },
    {
      name: 'Slate',
      description: 'Dải màu xanh xám mát mẻ',
      scale: [
        { step: '50', varName: '--color-slate-50', isDarkText: true },
        { step: '100', varName: '--color-slate-100', isDarkText: true },
        { step: '200', varName: '--color-slate-200', isDarkText: true },
        { step: '300', varName: '--color-slate-300', isDarkText: true },
        { step: '400', varName: '--color-slate-400', isDarkText: true },
        { step: '500', varName: '--color-slate-500' },
        { step: '600', varName: '--color-slate-600' },
        { step: '700', varName: '--color-slate-700' },
        { step: '800', varName: '--color-slate-800' },
        { step: '900', varName: '--color-slate-900' },
        { step: '950', varName: '--color-slate-950' },
      ],
    },
    {
      name: 'Zinc',
      description: 'Dải màu xám trung tính Zinc',
      scale: [
        { step: '50', varName: '--color-zinc-50', isDarkText: true },
        { step: '100', varName: '--color-zinc-100', isDarkText: true },
        { step: '200', varName: '--color-zinc-200', isDarkText: true },
        { step: '300', varName: '--color-zinc-300', isDarkText: true },
        { step: '400', varName: '--color-zinc-400', isDarkText: true },
        { step: '500', varName: '--color-zinc-500' },
        { step: '600', varName: '--color-zinc-600' },
        { step: '700', varName: '--color-zinc-700' },
        { step: '800', varName: '--color-zinc-800' },
        { step: '900', varName: '--color-zinc-900' },
        { step: '950', varName: '--color-zinc-950' },
      ],
    },
    {
      name: 'Neutral',
      description: 'Dải màu trung tính Neutral',
      scale: [
        { step: '50', varName: '--color-neutral-50', isDarkText: true },
        { step: '100', varName: '--color-neutral-100', isDarkText: true },
        { step: '200', varName: '--color-neutral-200', isDarkText: true },
        { step: '300', varName: '--color-neutral-300', isDarkText: true },
        { step: '400', varName: '--color-neutral-400', isDarkText: true },
        { step: '500', varName: '--color-neutral-500' },
        { step: '600', varName: '--color-neutral-600' },
        { step: '700', varName: '--color-neutral-700' },
        { step: '800', varName: '--color-neutral-800' },
        { step: '900', varName: '--color-neutral-900' },
        { step: '950', varName: '--color-neutral-950' },
      ],
    },
    {
      name: 'Stone',
      description: 'Dải màu xám ấm Stone',
      scale: [
        { step: '50', varName: '--color-stone-50', isDarkText: true },
        { step: '100', varName: '--color-stone-100', isDarkText: true },
        { step: '200', varName: '--color-stone-200', isDarkText: true },
        { step: '300', varName: '--color-stone-300', isDarkText: true },
        { step: '400', varName: '--color-stone-400', isDarkText: true },
        { step: '500', varName: '--color-stone-500' },
        { step: '600', varName: '--color-stone-600' },
        { step: '700', varName: '--color-stone-700' },
        { step: '800', varName: '--color-stone-800' },
        { step: '900', varName: '--color-stone-900' },
        { step: '950', varName: '--color-stone-950' },
      ],
    },
    {
      name: 'Red',
      description: 'Dải màu đỏ - Lỗi / Nguy hiểm',
      scale: [
        { step: '50', varName: '--color-red-50', isDarkText: true },
        { step: '100', varName: '--color-red-100', isDarkText: true },
        { step: '200', varName: '--color-red-200', isDarkText: true },
        { step: '300', varName: '--color-red-300', isDarkText: true },
        { step: '400', varName: '--color-red-400' },
        { step: '500', varName: '--color-red-500' },
        { step: '600', varName: '--color-red-600' },
        { step: '700', varName: '--color-red-700' },
        { step: '800', varName: '--color-red-800' },
        { step: '900', varName: '--color-red-900' },
        { step: '950', varName: '--color-red-950' },
      ],
    },
    {
      name: 'Orange',
      description: 'Dải màu cam - Cảnh báo mức độ cao',
      scale: [
        { step: '50', varName: '--color-orange-50', isDarkText: true },
        { step: '100', varName: '--color-orange-100', isDarkText: true },
        { step: '200', varName: '--color-orange-200', isDarkText: true },
        { step: '300', varName: '--color-orange-300', isDarkText: true },
        { step: '400', varName: '--color-orange-400' },
        { step: '500', varName: '--color-orange-500' },
        { step: '600', varName: '--color-orange-600' },
        { step: '700', varName: '--color-orange-700' },
        { step: '800', varName: '--color-orange-800' },
        { step: '900', varName: '--color-orange-900' },
        { step: '950', varName: '--color-orange-950' },
      ],
    },
    {
      name: 'Amber',
      description: 'Dải màu hổ phách - Cảnh báo / Chú ý',
      scale: [
        { step: '50', varName: '--color-amber-50', isDarkText: true },
        { step: '100', varName: '--color-amber-100', isDarkText: true },
        { step: '200', varName: '--color-amber-200', isDarkText: true },
        { step: '300', varName: '--color-amber-300', isDarkText: true },
        { step: '400', varName: '--color-amber-400', isDarkText: true },
        { step: '500', varName: '--color-amber-500' },
        { step: '600', varName: '--color-amber-600' },
        { step: '700', varName: '--color-amber-700' },
        { step: '800', varName: '--color-amber-800' },
        { step: '900', varName: '--color-amber-900' },
        { step: '950', varName: '--color-amber-950' },
      ],
    },
    {
      name: 'Yellow',
      description: 'Dải màu vàng - Cảnh báo nhẹ',
      scale: [
        { step: '50', varName: '--color-yellow-50', isDarkText: true },
        { step: '100', varName: '--color-yellow-100', isDarkText: true },
        { step: '200', varName: '--color-yellow-200', isDarkText: true },
        { step: '300', varName: '--color-yellow-300', isDarkText: true },
        { step: '400', varName: '--color-yellow-400', isDarkText: true },
        { step: '500', varName: '--color-yellow-500', isDarkText: true },
        { step: '600', varName: '--color-yellow-600' },
        { step: '700', varName: '--color-yellow-700' },
        { step: '800', varName: '--color-yellow-800' },
        { step: '900', varName: '--color-yellow-900' },
        { step: '950', varName: '--color-yellow-950' },
      ],
    },
    {
      name: 'Lime',
      description: 'Dải màu chanh - Tươi mới',
      scale: [
        { step: '50', varName: '--color-lime-50', isDarkText: true },
        { step: '100', varName: '--color-lime-100', isDarkText: true },
        { step: '200', varName: '--color-lime-200', isDarkText: true },
        { step: '300', varName: '--color-lime-300', isDarkText: true },
        { step: '400', varName: '--color-lime-400', isDarkText: true },
        { step: '500', varName: '--color-lime-500', isDarkText: true },
        { step: '600', varName: '--color-lime-600' },
        { step: '700', varName: '--color-lime-700' },
        { step: '800', varName: '--color-lime-800' },
        { step: '900', varName: '--color-lime-900' },
        { step: '950', varName: '--color-lime-950' },
      ],
    },
    {
      name: 'Green',
      description: 'Dải màu xanh lá - Thành công / Khỏe mạnh',
      scale: [
        { step: '50', varName: '--color-green-50', isDarkText: true },
        { step: '100', varName: '--color-green-100', isDarkText: true },
        { step: '200', varName: '--color-green-200', isDarkText: true },
        { step: '300', varName: '--color-green-300', isDarkText: true },
        { step: '400', varName: '--color-green-400', isDarkText: true },
        { step: '500', varName: '--color-green-500' },
        { step: '600', varName: '--color-green-600' },
        { step: '700', varName: '--color-green-700' },
        { step: '800', varName: '--color-green-800' },
        { step: '900', varName: '--color-green-900' },
        { step: '950', varName: '--color-green-950' },
      ],
    },
    {
      name: 'Emerald',
      description: 'Dải màu lục bảo - Thành công đậm',
      scale: [
        { step: '50', varName: '--color-emerald-50', isDarkText: true },
        { step: '100', varName: '--color-emerald-100', isDarkText: true },
        { step: '200', varName: '--color-emerald-200', isDarkText: true },
        { step: '300', varName: '--color-emerald-300', isDarkText: true },
        { step: '400', varName: '--color-emerald-400', isDarkText: true },
        { step: '500', varName: '--color-emerald-500' },
        { step: '600', varName: '--color-emerald-600' },
        { step: '700', varName: '--color-emerald-700' },
        { step: '800', varName: '--color-emerald-800' },
        { step: '900', varName: '--color-emerald-900' },
        { step: '950', varName: '--color-emerald-950' },
      ],
    },
    {
      name: 'Teal',
      description: 'Dải màu xanh mòng két',
      scale: [
        { step: '50', varName: '--color-teal-50', isDarkText: true },
        { step: '100', varName: '--color-teal-100', isDarkText: true },
        { step: '200', varName: '--color-teal-200', isDarkText: true },
        { step: '300', varName: '--color-teal-300', isDarkText: true },
        { step: '400', varName: '--color-teal-400', isDarkText: true },
        { step: '500', varName: '--color-teal-500' },
        { step: '600', varName: '--color-teal-600' },
        { step: '700', varName: '--color-teal-700' },
        { step: '800', varName: '--color-teal-800' },
        { step: '900', varName: '--color-teal-900' },
        { step: '950', varName: '--color-teal-950' },
      ],
    },
    {
      name: 'Cyan',
      description: 'Dải màu xanh lơ - Thông tin',
      scale: [
        { step: '50', varName: '--color-cyan-50', isDarkText: true },
        { step: '100', varName: '--color-cyan-100', isDarkText: true },
        { step: '200', varName: '--color-cyan-200', isDarkText: true },
        { step: '300', varName: '--color-cyan-300', isDarkText: true },
        { step: '400', varName: '--color-cyan-400', isDarkText: true },
        { step: '500', varName: '--color-cyan-500' },
        { step: '600', varName: '--color-cyan-600' },
        { step: '700', varName: '--color-cyan-700' },
        { step: '800', varName: '--color-cyan-800' },
        { step: '900', varName: '--color-cyan-900' },
        { step: '950', varName: '--color-cyan-950' },
      ],
    },
    {
      name: 'Sky',
      description: 'Dải màu xanh trời - Thông tin nhẹ',
      scale: [
        { step: '50', varName: '--color-sky-50', isDarkText: true },
        { step: '100', varName: '--color-sky-100', isDarkText: true },
        { step: '200', varName: '--color-sky-200', isDarkText: true },
        { step: '300', varName: '--color-sky-300', isDarkText: true },
        { step: '400', varName: '--color-sky-400', isDarkText: true },
        { step: '500', varName: '--color-sky-500' },
        { step: '600', varName: '--color-sky-600' },
        { step: '700', varName: '--color-sky-700' },
        { step: '800', varName: '--color-sky-800' },
        { step: '900', varName: '--color-sky-900' },
        { step: '950', varName: '--color-sky-950' },
      ],
    },
    {
      name: 'Indigo',
      description: 'Dải màu chàm',
      scale: [
        { step: '50', varName: '--color-indigo-50', isDarkText: true },
        { step: '100', varName: '--color-indigo-100', isDarkText: true },
        { step: '200', varName: '--color-indigo-200', isDarkText: true },
        { step: '300', varName: '--color-indigo-300', isDarkText: true },
        { step: '400', varName: '--color-indigo-400', isDarkText: true },
        { step: '500', varName: '--color-indigo-500' },
        { step: '600', varName: '--color-indigo-600' },
        { step: '700', varName: '--color-indigo-700' },
        { step: '800', varName: '--color-indigo-800' },
        { step: '900', varName: '--color-indigo-900' },
        { step: '950', varName: '--color-indigo-950' },
      ],
    },
    {
      name: 'Violet',
      description: 'Dải màu tím violet',
      scale: [
        { step: '50', varName: '--color-violet-50', isDarkText: true },
        { step: '100', varName: '--color-violet-100', isDarkText: true },
        { step: '200', varName: '--color-violet-200', isDarkText: true },
        { step: '300', varName: '--color-violet-300', isDarkText: true },
        { step: '400', varName: '--color-violet-400', isDarkText: true },
        { step: '500', varName: '--color-violet-500' },
        { step: '600', varName: '--color-violet-600' },
        { step: '700', varName: '--color-violet-700' },
        { step: '800', varName: '--color-violet-800' },
        { step: '900', varName: '--color-violet-900' },
        { step: '950', varName: '--color-violet-950' },
      ],
    },
    {
      name: 'Purple',
      description: 'Dải màu tím purple',
      scale: [
        { step: '50', varName: '--color-purple-50', isDarkText: true },
        { step: '100', varName: '--color-purple-100', isDarkText: true },
        { step: '200', varName: '--color-purple-200', isDarkText: true },
        { step: '300', varName: '--color-purple-300', isDarkText: true },
        { step: '400', varName: '--color-purple-400', isDarkText: true },
        { step: '500', varName: '--color-purple-500' },
        { step: '600', varName: '--color-purple-600' },
        { step: '700', varName: '--color-purple-700' },
        { step: '800', varName: '--color-purple-800' },
        { step: '900', varName: '--color-purple-900' },
        { step: '950', varName: '--color-purple-950' },
      ],
    },
    {
      name: 'Fuchsia',
      description: 'Dải màu hồng tím fuchsia',
      scale: [
        { step: '50', varName: '--color-fuchsia-50', isDarkText: true },
        { step: '100', varName: '--color-fuchsia-100', isDarkText: true },
        { step: '200', varName: '--color-fuchsia-200', isDarkText: true },
        { step: '300', varName: '--color-fuchsia-300', isDarkText: true },
        { step: '400', varName: '--color-fuchsia-400', isDarkText: true },
        { step: '500', varName: '--color-fuchsia-500' },
        { step: '600', varName: '--color-fuchsia-600' },
        { step: '700', varName: '--color-fuchsia-700' },
        { step: '800', varName: '--color-fuchsia-800' },
        { step: '900', varName: '--color-fuchsia-900' },
        { step: '950', varName: '--color-fuchsia-950' },
      ],
    },
    {
      name: 'Pink',
      description: 'Dải màu hồng pink',
      scale: [
        { step: '50', varName: '--color-pink-50', isDarkText: true },
        { step: '100', varName: '--color-pink-100', isDarkText: true },
        { step: '200', varName: '--color-pink-200', isDarkText: true },
        { step: '300', varName: '--color-pink-300', isDarkText: true },
        { step: '400', varName: '--color-pink-400', isDarkText: true },
        { step: '500', varName: '--color-pink-500' },
        { step: '600', varName: '--color-pink-600' },
        { step: '700', varName: '--color-pink-700' },
        { step: '800', varName: '--color-pink-800' },
        { step: '900', varName: '--color-pink-900' },
        { step: '950', varName: '--color-pink-950' },
      ],
    },
    {
      name: 'Rose',
      description: 'Màu hồng đậm Rose - Nguy hiểm',
      scale: [
        { step: '50', varName: '--color-rose-50', isDarkText: true },
        { step: '100', varName: '--color-rose-100', isDarkText: true },
        { step: '200', varName: '--color-rose-200', isDarkText: true },
        { step: '300', varName: '--color-rose-300', isDarkText: true },
        { step: '400', varName: '--color-rose-400' },
        { step: '500', varName: '--color-rose-500' },
        { step: '600', varName: '--color-rose-600' },
        { step: '700', varName: '--color-rose-700' },
        { step: '800', varName: '--color-rose-800' },
        { step: '900', varName: '--color-rose-900' },
        { step: '950', varName: '--color-rose-950' },
      ],
    },
  ];

  copyColor(hex: string): void {
    navigator.clipboard.writeText(hex).then(() => {
      this.copiedColor.set(hex);
      this.timeoutId = window.setTimeout(() => {
        this.copiedColor.set(null);
      }, 2000);
    });
  }
}
