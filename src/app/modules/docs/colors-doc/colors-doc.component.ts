import { ChangeDetectionStrategy, Component, signal, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-colors-doc',
  standalone: true,
  imports: [CommonModule],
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

  readonly palettes = [
    {
      name: 'Brand (Primary)',
      description: 'Màu nhận diện thương hiệu chính của Ôn Luyện Design System',
      scale: [
        { step: '50', hex: '#F5F8FF', varName: '--color-brand-50', isDarkText: true },
        { step: '100', hex: '#E3EAFF', varName: '--color-brand-100', isDarkText: true },
        { step: '200', hex: '#D2DCFA', varName: '--color-brand-200', isDarkText: true },
        { step: '300', hex: '#A3BAFF', varName: '--color-brand-300', isDarkText: true },
        { step: '400', hex: '#8C9ED4', varName: '--color-brand-400', isDarkText: true },
        { step: '500', hex: '#6D7FB3', varName: '--color-brand-500' },
        { step: '600', hex: '#5168AC', varName: '--color-brand-600' },
        { step: '700', hex: '#2B4182', varName: '--color-brand-700' },
        { step: '800', hex: '#203165', varName: '--color-brand-800' },
        { step: '900', hex: '#152147', varName: '--color-brand-900' },
        { step: '950', hex: '#0D142B', varName: '--color-brand-950' },
      ],
    },
    {
      name: 'Gray',
      description: 'Dải màu trung tính xám chuẩn',
      scale: [
        { step: '50', hex: '#F9FAFB', varName: '--color-gray-50', isDarkText: true },
        { step: '100', hex: '#F3F4F6', varName: '--color-gray-100', isDarkText: true },
        { step: '200', hex: '#E5E7EB', varName: '--color-gray-200', isDarkText: true },
        { step: '300', hex: '#D1D5DC', varName: '--color-gray-300', isDarkText: true },
        { step: '400', hex: '#99A1AF', varName: '--color-gray-400', isDarkText: true },
        { step: '500', hex: '#6A7282', varName: '--color-gray-500' },
        { step: '600', hex: '#4A5565', varName: '--color-gray-600' },
        { step: '700', hex: '#364153', varName: '--color-gray-700' },
        { step: '800', hex: '#1E2939', varName: '--color-gray-800' },
        { step: '900', hex: '#101828', varName: '--color-gray-900' },
        { step: '950', hex: '#030712', varName: '--color-gray-950' },
      ],
    },
    {
      name: 'Slate',
      description: 'Dải màu xám xanh lạnh Slate',
      scale: [
        { step: '50', hex: '#F8FAFC', varName: '--color-slate-50', isDarkText: true },
        { step: '100', hex: '#F1F5F9', varName: '--color-slate-100', isDarkText: true },
        { step: '200', hex: '#E2E8F0', varName: '--color-slate-200', isDarkText: true },
        { step: '300', hex: '#CAD5E2', varName: '--color-slate-300', isDarkText: true },
        { step: '400', hex: '#90A1B9', varName: '--color-slate-400', isDarkText: true },
        { step: '500', hex: '#62748E', varName: '--color-slate-500' },
        { step: '600', hex: '#45556C', varName: '--color-slate-600' },
        { step: '700', hex: '#314158', varName: '--color-slate-700' },
        { step: '800', hex: '#1D293D', varName: '--color-slate-800' },
        { step: '900', hex: '#0F172B', varName: '--color-slate-900' },
        { step: '950', hex: '#020618', varName: '--color-slate-950' },
      ],
    },
    {
      name: 'Zinc',
      description: 'Dải màu xám công nghệ Zinc (Theme Enterprise)',
      scale: [
        { step: '50', hex: '#FAFAFA', varName: '--color-zinc-50', isDarkText: true },
        { step: '100', hex: '#F4F4F5', varName: '--color-zinc-100', isDarkText: true },
        { step: '200', hex: '#E4E4E7', varName: '--color-zinc-200', isDarkText: true },
        { step: '300', hex: '#D4D4D8', varName: '--color-zinc-300', isDarkText: true },
        { step: '400', hex: '#9F9FA9', varName: '--color-zinc-400', isDarkText: true },
        { step: '500', hex: '#71717B', varName: '--color-zinc-500' },
        { step: '600', hex: '#52525C', varName: '--color-zinc-600' },
        { step: '700', hex: '#3F3F46', varName: '--color-zinc-700' },
        { step: '800', hex: '#27272A', varName: '--color-zinc-800' },
        { step: '900', hex: '#18181B', varName: '--color-zinc-900' },
        { step: '950', hex: '#09090B', varName: '--color-zinc-950' },
      ],
    },
    {
      name: 'Stone',
      description: 'Dải màu ấm Stone (Theme Minimal)',
      scale: [
        { step: '50', hex: '#FAFAF9', varName: '--color-stone-50', isDarkText: true },
        { step: '100', hex: '#F5F5F4', varName: '--color-stone-100', isDarkText: true },
        { step: '200', hex: '#E7E5E4', varName: '--color-stone-200', isDarkText: true },
        { step: '300', hex: '#D6D3D1', varName: '--color-stone-300', isDarkText: true },
        { step: '400', hex: '#A8A29E', varName: '--color-stone-400', isDarkText: true },
        { step: '500', hex: '#78716C', varName: '--color-stone-500' },
        { step: '600', hex: '#57534E', varName: '--color-stone-600' },
        { step: '700', hex: '#44403C', varName: '--color-stone-700' },
        { step: '800', hex: '#292524', varName: '--color-stone-800' },
        { step: '900', hex: '#1C1917', varName: '--color-stone-900' },
        { step: '950', hex: '#0C0A09', varName: '--color-stone-950' },
      ],
    },
    {
      name: 'Red (Danger / Error)',
      description: 'Màu cảnh báo, nguy hiểm và lỗi',
      scale: [
        { step: '50', hex: '#FEF2F2', varName: '--color-red-50', isDarkText: true },
        { step: '100', hex: '#FEE2E2', varName: '--color-red-100', isDarkText: true },
        { step: '200', hex: '#FECACA', varName: '--color-red-200', isDarkText: true },
        { step: '300', hex: '#FCA5A5', varName: '--color-red-300', isDarkText: true },
        { step: '400', hex: '#E7000B', varName: '--color-red-400' },
        { step: '500', hex: '#EF4444', varName: '--color-red-500' },
        { step: '600', hex: '#DC2626', varName: '--color-red-600' },
        { step: '700', hex: '#B91C1C', varName: '--color-red-700' },
        { step: '800', hex: '#991B1B', varName: '--color-red-800' },
        { step: '900', hex: '#771D1D', varName: '--color-red-900' },
        { step: '950', hex: '#460809', varName: '--color-red-950' },
      ],
    },
    {
      name: 'Orange',
      description: 'Màu cam cảnh báo phụ và điểm nhấn',
      scale: [
        { step: '50', hex: '#FFF8F1', varName: '--color-orange-50', isDarkText: true },
        { step: '100', hex: '#FEECDC', varName: '--color-orange-100', isDarkText: true },
        { step: '200', hex: '#FCD9BD', varName: '--color-orange-200', isDarkText: true },
        { step: '300', hex: '#FDBA8C', varName: '--color-orange-300', isDarkText: true },
        { step: '400', hex: '#FF8A4C', varName: '--color-orange-400', isDarkText: true },
        { step: '500', hex: '#FF5A1F', varName: '--color-orange-500' },
        { step: '600', hex: '#D03801', varName: '--color-orange-600' },
        { step: '700', hex: '#B43403', varName: '--color-orange-700' },
        { step: '800', hex: '#7B3306', varName: '--color-orange-800' },
        { step: '900', hex: '#441306', varName: '--color-orange-900' },
        { step: '950', hex: '#2B0E04', varName: '--color-orange-950' },
      ],
    },
    {
      name: 'Yellow (Warning)',
      description: 'Màu vàng cảnh báo Warning',
      scale: [
        { step: '50', hex: '#FEFCE8', varName: '--color-yellow-50', isDarkText: true },
        { step: '100', hex: '#FEF9C3', varName: '--color-yellow-100', isDarkText: true },
        { step: '200', hex: '#FEF08A', varName: '--color-yellow-200', isDarkText: true },
        { step: '300', hex: '#FDE047', varName: '--color-yellow-300', isDarkText: true },
        { step: '400', hex: '#FACC15', varName: '--color-yellow-400', isDarkText: true },
        { step: '500', hex: '#EAB308', varName: '--color-yellow-500', isDarkText: true },
        { step: '600', hex: '#CA8A04', varName: '--color-yellow-600' },
        { step: '700', hex: '#A16207', varName: '--color-yellow-700' },
        { step: '800', hex: '#854D0E', varName: '--color-yellow-800' },
        { step: '900', hex: '#713F12', varName: '--color-yellow-900' },
        { step: '950', hex: '#422006', varName: '--color-yellow-950' },
      ],
    },
    {
      name: 'Green (Success)',
      description: 'Màu xanh lá thành công Success',
      scale: [
        { step: '50', hex: '#F0FDF4', varName: '--color-green-50', isDarkText: true },
        { step: '100', hex: '#DCFCE7', varName: '--color-green-100', isDarkText: true },
        { step: '200', hex: '#BBF7D0', varName: '--color-green-200', isDarkText: true },
        { step: '300', hex: '#86EFAC', varName: '--color-green-300', isDarkText: true },
        { step: '400', hex: '#4ADE80', varName: '--color-green-400', isDarkText: true },
        { step: '500', hex: '#22C55E', varName: '--color-green-500' },
        { step: '600', hex: '#008236', varName: '--color-green-600' },
        { step: '700', hex: '#15803D', varName: '--color-green-700' },
        { step: '800', hex: '#166534', varName: '--color-green-800' },
        { step: '900', hex: '#14532D', varName: '--color-green-900' },
        { step: '950', hex: '#032E15', varName: '--color-green-950' },
      ],
    },
    {
      name: 'Emerald',
      description: 'Xanh ngọc bích Emerald',
      scale: [
        { step: '50', hex: '#ECFDF5', varName: '--color-emerald-50', isDarkText: true },
        { step: '100', hex: '#D0FAE5', varName: '--color-emerald-100', isDarkText: true },
        { step: '200', hex: '#A4F4CF', varName: '--color-emerald-200', isDarkText: true },
        { step: '300', hex: '#5EE9B5', varName: '--color-emerald-300', isDarkText: true },
        { step: '400', hex: '#009966', varName: '--color-emerald-400' },
        { step: '500', hex: '#007A55', varName: '--color-emerald-500' },
        { step: '600', hex: '#006045', varName: '--color-emerald-600' },
        { step: '700', hex: '#004F3B', varName: '--color-emerald-700' },
        { step: '800', hex: '#064E3B', varName: '--color-emerald-800' },
        { step: '900', hex: '#002C22', varName: '--color-emerald-900' },
        { step: '950', hex: '#022C22', varName: '--color-emerald-950' },
      ],
    },
    {
      name: 'Teal',
      description: 'Xanh mòng két Teal',
      scale: [
        { step: '50', hex: '#F0FDFA', varName: '--color-teal-50', isDarkText: true },
        { step: '100', hex: '#CCFBF1', varName: '--color-teal-100', isDarkText: true },
        { step: '200', hex: '#99F6E4', varName: '--color-teal-200', isDarkText: true },
        { step: '300', hex: '#5EEAD4', varName: '--color-teal-300', isDarkText: true },
        { step: '400', hex: '#00BBA7', varName: '--color-teal-400' },
        { step: '500', hex: '#009689', varName: '--color-teal-500' },
        { step: '600', hex: '#00786F', varName: '--color-teal-600' },
        { step: '700', hex: '#0D4E4A', varName: '--color-teal-700' },
        { step: '800', hex: '#115E59', varName: '--color-teal-800' },
        { step: '900', hex: '#134E4A', varName: '--color-teal-900' },
        { step: '950', hex: '#042F2E', varName: '--color-teal-950' },
      ],
    },
    {
      name: 'Cyan',
      description: 'Xanh lơ Cyan',
      scale: [
        { step: '50', hex: '#ECFEFF', varName: '--color-cyan-50', isDarkText: true },
        { step: '100', hex: '#CFFAFE', varName: '--color-cyan-100', isDarkText: true },
        { step: '200', hex: '#A5F3FC', varName: '--color-cyan-200', isDarkText: true },
        { step: '300', hex: '#67E8F9', varName: '--color-cyan-300', isDarkText: true },
        { step: '400', hex: '#00B8DB', varName: '--color-cyan-400' },
        { step: '500', hex: '#06B6D4', varName: '--color-cyan-500' },
        { step: '600', hex: '#0891B2', varName: '--color-cyan-600' },
        { step: '700', hex: '#104E64', varName: '--color-cyan-700' },
        { step: '800', hex: '#155E75', varName: '--color-cyan-800' },
        { step: '900', hex: '#164E63', varName: '--color-cyan-900' },
        { step: '950', hex: '#083344', varName: '--color-cyan-950' },
      ],
    },
    {
      name: 'Purple & Violet (Playful)',
      description: 'Tím hoa cà & Violet Theme Playful',
      scale: [
        { step: '50', hex: '#FAF5FF', varName: '--color-purple-50', isDarkText: true },
        { step: '100', hex: '#F3E8FF', varName: '--color-purple-100', isDarkText: true },
        { step: '200', hex: '#E9D5FF', varName: '--color-purple-200', isDarkText: true },
        { step: '300', hex: '#D8B4FE', varName: '--color-purple-300', isDarkText: true },
        { step: '400', hex: '#AD46FF', varName: '--color-purple-400' },
        { step: '500', hex: '#9810FA', varName: '--color-purple-500' },
        { step: '600', hex: '#8200DB', varName: '--color-purple-600' },
        { step: '700', hex: '#7008E7', varName: '--color-purple-700' },
        { step: '800', hex: '#59168B', varName: '--color-purple-800' },
        { step: '900', hex: '#4D179A', varName: '--color-purple-900' },
        { step: '950', hex: '#3B0764', varName: '--color-purple-950' },
      ],
    },
    {
      name: 'Rose & Pink',
      description: 'Màu hồng Rose và Pink',
      scale: [
        { step: '50', hex: '#FFF1F2', varName: '--color-rose-50', isDarkText: true },
        { step: '100', hex: '#FFE4E6', varName: '--color-rose-100', isDarkText: true },
        { step: '200', hex: '#FFCCD3', varName: '--color-rose-200', isDarkText: true },
        { step: '300', hex: '#FFA1AD', varName: '--color-rose-300', isDarkText: true },
        { step: '400', hex: '#FF2056', varName: '--color-rose-400' },
        { step: '500', hex: '#EC003F', varName: '--color-rose-500' },
        { step: '600', hex: '#C70036', varName: '--color-rose-600' },
        { step: '700', hex: '#A50036', varName: '--color-rose-700' },
        { step: '800', hex: '#8B0836', varName: '--color-rose-800' },
        { step: '900', hex: '#4D0218', varName: '--color-rose-900' },
        { step: '950', hex: '#30010E', varName: '--color-rose-950' },
      ],
    },
  ];

  copyColor(hex: string): void {
    navigator.clipboard.writeText(hex);
    this.copiedColor.set(hex);
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.timeoutId = window.setTimeout(() => {
      this.copiedColor.set(null);
    }, 2000);
  }

}
