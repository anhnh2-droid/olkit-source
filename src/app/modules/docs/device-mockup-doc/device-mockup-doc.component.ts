import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import {
  DeviceMockupComponent,
  IconComponent,
  ButtonComponent,
  BadgeComponent,
} from '@edmicro/olkit';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-device-mockup-doc',
  standalone: true,
  imports: [
    CommonModule,
    DeviceMockupComponent,
    IconComponent,
    ButtonComponent,
    BadgeComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './device-mockup-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceMockupDocComponent {
  // API Properties Table
  readonly deviceApiProperties: DocApiProperty[] = [
    {
      name: 'device',
      type: "'browser' | 'iphone' | 'tablet'",
      default: "'browser'",
      description:
        'Loại khung thiết bị mô phỏng. Hỗ trợ: Trình duyệt Desktop (browser), iPhone (iphone), Máy tính bảng iPad (tablet).',
    },
    {
      name: 'url',
      type: 'input<string>',
      default: "'https://app.onluyen.vn'",
      description:
        'Đường dẫn URL hiển thị trên thanh địa chỉ của trình duyệt (chỉ áp dụng cho device="browser").',
    },
  ];

  // Code examples
  readonly browserHtmlCode = `<div class="max-w-2xl">
  <ol-device-mockup device="browser" url="https://app.onluyen.vn/exam/math-12">
    <div class="p-8 bg-gray-50 dark:bg-slate-950 min-h-64 flex flex-col items-center justify-center text-center">
      <ol-icon name="square-academic-cap" size="xl" class="text-brand-600 mb-3"></ol-icon>
      <h4 class="font-bold text-base text-gray-900 dark:text-white">Giao Diện Phòng Thi Trực Tuyến</h4>
      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
        Tự động chống gian lận, đảo câu hỏi thông minh và đồng bộ bài làm thời gian thực.
      </p>
      <div class="mt-4 flex items-center gap-2">
        <ol-button color="brand" size="xs">Bắt đầu thi</ol-button>
        <ol-button color="secondary" size="xs">Xem hướng dẫn</ol-button>
      </div>
    </div>
  </ol-device-mockup>
</div>`;

  readonly browserTsCode = `import { Component } from '@angular/core';
import { DeviceMockupComponent, IconComponent, ButtonComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-browser-mockup-demo',
  standalone: true,
  imports: [DeviceMockupComponent, IconComponent, ButtonComponent],
  templateUrl: './browser-mockup-demo.component.html'
})
export class BrowserMockupDemoComponent {}`;

  readonly iphoneHtmlCode = `<div class="flex justify-center">
  <ol-device-mockup device="iphone">
    <div class="space-y-3 p-4 text-center">
      <div class="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold mx-auto">
        ÔL
      </div>
      <h5 class="text-xs font-bold text-gray-900 dark:text-white">Ôn Luyện Mobile App</h5>
      <p class="text-2xs text-gray-400">Luyện đề mọi lúc mọi nơi trên điện thoại</p>
      <div class="grid grid-cols-2 gap-2 mt-2">
        <div class="p-2 rounded-lg bg-brand-50 dark:bg-brand-950/50">
          <div class="text-sm font-bold text-brand-700 dark:text-brand-400">1,247</div>
          <div class="text-2xs text-gray-400">Câu đã làm</div>
        </div>
        <div class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50">
          <div class="text-sm font-bold text-emerald-600 dark:text-emerald-400">8.6</div>
          <div class="text-2xs text-gray-400">Điểm TB</div>
        </div>
      </div>
    </div>
  </ol-device-mockup>
</div>`;

  readonly iphoneTsCode = `import { Component } from '@angular/core';
import { DeviceMockupComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-iphone-mockup-demo',
  standalone: true,
  imports: [DeviceMockupComponent],
  templateUrl: './iphone-mockup-demo.component.html'
})
export class IPhoneMockupDemoComponent {}`;

  readonly tabletHtmlCode = `<div class="max-w-2xl">
  <ol-device-mockup device="tablet">
    <div class="p-6 space-y-3">
      <div class="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
        <div>
          <h4 class="text-sm font-bold text-gray-900 dark:text-white">Bảng Điều Khiển Giáo Viên</h4>
          <p class="text-2xs text-gray-400">Lớp 12A1 - Môn Toán</p>
        </div>
        <ol-badge theme="green" size="xs">45 học sinh</ol-badge>
      </div>
      <div class="grid grid-cols-3 gap-2 text-center text-xs">
        <div class="p-2 rounded-lg bg-brand-50 dark:bg-brand-950/30">
          <div class="font-bold text-brand-700 dark:text-brand-400">245</div>
          <div class="text-2xs text-gray-400">Bài đã giao</div>
        </div>
        <div class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
          <div class="font-bold text-emerald-600 dark:text-emerald-400">92%</div>
          <div class="text-2xs text-gray-400">Tỷ lệ xong</div>
        </div>
        <div class="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
          <div class="font-bold text-amber-600 dark:text-amber-400">8.4</div>
          <div class="text-2xs text-gray-400">Điểm TB lớp</div>
        </div>
      </div>
    </div>
  </ol-device-mockup>
</div>`;

  readonly tabletTsCode = `import { Component } from '@angular/core';
import { DeviceMockupComponent, BadgeComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-tablet-mockup-demo',
  standalone: true,
  imports: [DeviceMockupComponent, BadgeComponent],
  templateUrl: './tablet-mockup-demo.component.html'
})
export class TabletMockupDemoComponent {}`;

  readonly emptyStateHtml = `<div class="max-w-md mx-auto flex flex-col items-center justify-center p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm">
  <div class="w-14 h-14 mb-3 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
    <ol-icon name="monitor" size="md" class="text-gray-400 dark:text-slate-500" />
  </div>
  <h3 class="text-base font-bold text-gray-900 dark:text-white mb-1">Chưa có bản xem trước</h3>
  <p class="text-xs text-gray-500 dark:text-gray-400 mb-4">
    Khung thiết bị mô phỏng sẽ hiển thị khi bạn chọn nền tảng.
  </p>
  <ol-button color="brand" size="sm">Chọn thiết bị</ol-button>
</div>`;

  readonly skeletonStateHtml = `<div class="w-full max-w-2xl h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse"></div>`;
}
