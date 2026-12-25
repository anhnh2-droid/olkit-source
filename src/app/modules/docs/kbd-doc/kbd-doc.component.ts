import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import { OlKbd } from '@edmicro/olkit/kbd';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-kbd-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlButton,
    OlKbd,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './kbd-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class KbdDocComponent {
  readonly commonTs = `import { Component } from '@angular/core';
import { OlKbd } from '@edmicro/olkit/kbd';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlKbd],
  template: \`<ol-kbd>Ctrl</ol-kbd> + <ol-kbd>K</ol-kbd>\`
})
export class MyKbdComponent {}`;

  readonly kbdCode = `<!-- 1. Tổ hợp phím tắt -->
<div class="flex items-center gap-2">
  <ol-kbd>Ctrl</ol-kbd>
  <span class="text-body-subtle font-bold">+</span>
  <ol-kbd>Shift</ol-kbd>
  <span class="text-body-subtle font-bold">+</span>
  <ol-kbd>K</ol-kbd>
</div>`;

  readonly inTextCode = `<!-- 2. Phím tắt nhúng trong câu văn hướng dẫn -->
<p class="text-sm text-body">
  Nhấn <ol-kbd>Esc</ol-kbd> để hủy bỏ hoặc nhấn <ol-kbd>Ctrl</ol-kbd> + <ol-kbd>Enter</ol-kbd> để gửi tin nhắn nhanh.
</p>`;

  readonly examShortcutsCode = `<!-- 3. Bảng phím tắt thao tác nhanh trong phòng thi Ôn Luyện -->
<div class="overflow-x-auto">
  <table class="w-full text-xs text-left border border-default rounded-md">
    <thead class="bg-neutral-secondary text-body font-semibold">
      <tr>
        <th scope="col" class="p-3 border-b border-default">Hành động</th>
        <th scope="col" class="p-3 border-b border-default">Phím tắt</th>
        <th scope="col" class="p-3 border-b border-default">Mô tả</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-default">
      <tr>
        <td class="p-3 font-medium text-heading">Câu kế tiếp</td>
        <td class="p-3"><ol-kbd>→</ol-kbd> hoặc <ol-kbd>J</ol-kbd></td>
        <td class="p-3 text-body-subtle">Chuyển nhanh sang câu hỏi tiếp theo trong đề</td>
      </tr>
      <tr>
        <td class="p-3 font-medium text-heading">Câu trước đó</td>
        <td class="p-3"><ol-kbd>←</ol-kbd> hoặc <ol-kbd>K</ol-kbd></td>
        <td class="p-3 text-body-subtle">Quay lại câu hỏi vừa làm</td>
      </tr>
      <tr>
        <td class="p-3 font-medium text-heading">Cắm cờ câu hỏi</td>
        <td class="p-3"><ol-kbd>F</ol-kbd></td>
        <td class="p-3 text-body-subtle">Đánh dấu câu hỏi cần xem lại trước khi nộp</td>
      </tr>
      <tr>
        <td class="p-3 font-medium text-heading">Nộp bài thi</td>
        <td class="p-3"><ol-kbd>Ctrl</ol-kbd> + <ol-kbd>Shift</ol-kbd> + <ol-kbd>S</ol-kbd></td>
        <td class="p-3 text-body-subtle">Mở hộp thoại xác nhận nộp bài</td>
      </tr>
    </tbody>
  </table>
</div>`;

  readonly toneCode = `<ol-kbd size="sm" tone="default">/</ol-kbd>

<!-- Trên nút màu đậm: chữ theo nút, nền trắng mờ -->
<ol-button color="brand" size="sm">
  Tạo mới
  <ol-kbd rightIcon size="sm" tone="inherit" aria-hidden="true">N</ol-kbd>
</ol-button>`;

  readonly kbdApiProperties: DocApiProperty[] = [
    {
      name: 'tone',
      type: "'default' | 'inherit'",
      default: "'default'",
      description:
        'inherit: phím nằm trên nền màu đậm như nút chính, chữ theo màu nút trên nền trắng mờ.',
    },
    {
      name: 'size',
      type: "'sm' | 'base'",
      default: "'base'",
      description: 'Cỡ phím. sm cao 20px, không viền, đặt vừa trong nút, tooltip và ô tìm.',
    },
    {
      name: 'ng-content',
      type: 'Template / string',
      default: "''",
      description: 'Nội dung ký tự phím bấm (ví dụ: Ctrl, Shift, Enter, Esc, v.v.).',
    },
  ];
}
