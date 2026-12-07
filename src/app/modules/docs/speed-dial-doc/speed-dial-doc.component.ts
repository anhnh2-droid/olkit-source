import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { PlaygroundControl } from '../../../common/doc-playground/doc-playground.component';
import { DocPlaygroundComponent } from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  OlSpeedDial,
  OlSpeedDialItem,
  type SpeedDialDirection,
  type SpeedDialType,
  type SpeedDialTrigger,
  type SpeedDialColor,
  type SpeedDialAction,
} from '@edmicro/olkit/speed-dial';
import { OlToastService } from '@edmicro/olkit/toast';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_printer } from '@edmicro/olkit-icons/lucide';
import { mynaui_share } from '@edmicro/olkit-icons/mynaui';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-speed-dial-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlSpeedDial,
    OlSpeedDialItem,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlIcon,
  ],
  templateUrl: './speed-dial-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_printer, mynaui_share })],
})
export class SpeedDialDocComponent {
  private readonly toast = inject(OlToastService);

  // Playground state
  readonly playgroundDirection = signal<SpeedDialDirection>('top');
  readonly playgroundType = signal<SpeedDialType>('default');
  readonly playgroundTrigger = signal<SpeedDialTrigger>('click');
  readonly playgroundColor = signal<SpeedDialColor>('brand');
  readonly playgroundBackdrop = signal<boolean>(false);
  readonly playgroundDisabled = signal<boolean>(false);
  readonly lastAction = signal<string>('Chưa có hành động');

  // Actions for Standard Floating Speed Dial (Figma #14231:74723)
  readonly standardActions: SpeedDialAction[] = [
    {
      id: 'share',
      label: 'Chia sẻ',
      icon: 'screen-share',
      tooltip: 'Chia sẻ đề thi',
      onClick: () => this.handleAction('Đã chọn: Chia sẻ đề thi'),
    },
    {
      id: 'print',
      label: 'In tài liệu',
      icon: 'printer',
      tooltip: 'In đề thi ra PDF',
      onClick: () => this.handleAction('Đã chọn: In tài liệu'),
    },
    {
      id: 'save',
      label: 'Lưu bài làm',
      icon: 'bookmark',
      tooltip: 'Lưu vào kho đề',
      onClick: () => this.handleAction('Đã chọn: Lưu bài làm'),
    },
    {
      id: 'copy',
      label: 'Sao chép',
      icon: 'file',
      tooltip: 'Sao chép liên kết',
      onClick: () => this.handleAction('Đã chọn: Sao chép liên kết'),
    },
  ];

  // Actions for Dropdown Menu Speed Dial (Icon + Text)
  readonly menuActions: SpeedDialAction[] = [
    {
      id: 'new-article',
      label: 'Bài viết mới',
      icon: 'file-text',
      onClick: () => this.handleAction('Tạo bài viết mới'),
    },
    {
      id: 'new-topic',
      label: 'Chủ đề mới',
      icon: 'add-folder',
      onClick: () => this.handleAction('Tạo chủ đề thảo luận mới'),
    },
    {
      id: 'new-message',
      label: 'Tin nhắn mới',
      icon: 'chat-square',
      onClick: () => this.handleAction('Gửi tin nhắn mới'),
    },
    {
      id: 'archive',
      label: 'Lưu trữ bài',
      icon: 'inbox-archive',
      onClick: () => this.handleAction('Đã lưu trữ bài học'),
    },
  ];

  /**
   * Dùng chung cho ba ví dụ 3-5: cả ba đều gọi `handleAction($event.label)`
   * và đọc `standardActions`, nên tách ba khối gần giống hệt nhau chỉ làm
   * người đọc phải so từng dòng để tìm khác biệt.
   */
  readonly actionHandlerTs = `import { Component, inject, signal } from '@angular/core';
import { OlSpeedDial } from '@edmicro/olkit/speed-dial'
import { OlToastService } from '@edmicro/olkit/toast';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlSpeedDial],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  private readonly toast = inject(OlToastService);
  readonly thaoTacCuoi = signal<string>('');

  readonly danhSachThaoTac: SpeedDialAction[] = [
    { icon: 'screen-share', label: 'Chia sẻ đề thi', onClick: () => this.xuLy('Chia sẻ đề thi') },
    { icon: 'printer', label: 'In tài liệu', onClick: () => this.xuLy('In tài liệu') },
    { icon: 'bookmark', label: 'Lưu bài làm', onClick: () => this.xuLy('Lưu bài làm') },
  ];

  xuLy(thongBao: string): void {
    this.thaoTacCuoi.set(thongBao);
    this.toast.info(thongBao, { title: 'Speed Dial Event', duration: 3000 });
  }
}`;

  handleAction(message: string): void {
    this.lastAction.set(message);
    this.toast.info(message, {
      title: 'Speed Dial Event',
      duration: 3000,
    });
  }

  // Code snippets for Demos
  readonly basicCode = `<ol-speed-dial 
  direction="top"
  type="default"
  [actions]="actions"
  (actionClick)="onAction($event)"
  (onOpen)="lastEvent.set('onOpen')"
  (onClose)="lastEvent.set('onClose')"
></ol-speed-dial>`;

  readonly basicTs = `import { Component, inject, signal } from '@angular/core';
import { OlSpeedDial } from '@edmicro/olkit/speed-dial'
import { OlToastService } from '@edmicro/olkit/toast';

@Component({
  selector: 'app-speed-dial-basic-demo',
  standalone: true,
  imports: [OlSpeedDial],
  templateUrl: './speed-dial-basic-demo.html',
})
export class SpeedDialBasicDemoComponent {
  private readonly toast = inject(OlToastService);

  /** Sự kiện mở/đóng gần nhất (onOpen / onClose). */
  readonly lastEvent = signal('');

  readonly actions: SpeedDialAction[] = [
    { id: 'share', label: 'Chia sẻ', icon: 'screen-share', tooltip: 'Chia sẻ' },
    { id: 'print', label: 'In tài liệu', icon: 'printer', tooltip: 'In' },
    { id: 'save', label: 'Lưu đề thi', icon: 'bookmark', tooltip: 'Lưu' },
    { id: 'copy', label: 'Sao chép', icon: 'file', tooltip: 'Sao chép' },
  ];

  onAction(action: SpeedDialAction): void {
    this.toast.success('Thao tác: ' + action.label);
  }
}`;

  readonly directionsCode = `<!-- Bung lên trên (Top) -->
<ol-speed-dial direction="top" [actions]="actions"></ol-speed-dial>

<!-- Bung xuống dưới (Bottom) -->
<ol-speed-dial direction="bottom" [actions]="actions"></ol-speed-dial>

<!-- Bung sang trái (Left) -->
<ol-speed-dial direction="left" [actions]="actions"></ol-speed-dial>

<!-- Bung sang phải (Right) -->
<ol-speed-dial direction="right" [actions]="actions"></ol-speed-dial>`;

  readonly menuCode = `<ol-speed-dial 
  type="menu" 
  direction="top" 
  color="brand"
  [actions]="menuActions"
></ol-speed-dial>`;

  readonly hoverCode = `<ol-speed-dial 
  trigger="hover" 
  type="rounded" 
  direction="top" 
  [backdrop]="true" 
  [actions]="actions"
></ol-speed-dial>`;

  readonly customTemplateCode = `<ol-speed-dial color="brand" direction="top">
  <ol-speed-dial-item 
    label="Chia sẻ" 
    icon="screen-share" 
    (onClick)="onAction('Chia sẻ')"
  ></ol-speed-dial-item>
  <ol-speed-dial-item 
    label="In tài liệu" 
    icon="printer" 
    (onClick)="onAction('In tài liệu')"
  ></ol-speed-dial-item>
  <ol-speed-dial-item 
    label="Lưu kho đề" 
    icon="bookmark" 
    (onClick)="onAction('Lưu kho đề')"
  ></ol-speed-dial-item>
</ol-speed-dial>`;

  // API Tables
  /**
   * Tên biến phải gợi ra component của bảng — `check:api:days` suy
   * `speedDialProperties` -> `ol-speed-dial`. Tên trần `properties` không suy
   * được nên guard rơi về dò theo TẦN SUẤT selector và gán nhầm `ol-icon`
   * (trang này có icon trang trí), rồi báo `ol-icon.color` thiếu 5 giá trị.
   */
  readonly speedDialProperties: DocApiProperty[] = [
    {
      name: 'direction',
      type: "'top' | 'bottom' | 'left' | 'right'",
      default: "'top'",
      description: 'Hướng bung danh sách các nút hành động con.',
    },
    {
      name: 'type',
      type: "'default' | 'rounded' | 'menu'",
      default: "'default'",
      description:
        'Kiểu hiển thị: default (vuông bo góc 12px), rounded (nút tròn 9999px), menu (danh sách card icon + chữ).',
    },
    {
      name: 'trigger',
      type: "'click' | 'hover'",
      default: "'click'",
      description: 'Cách thức kích hoạt mở menu: khi bấm click hoặc khi di chuột hover.',
    },
    {
      name: 'color',
      type: "'brand' | 'neutral' | 'success' | 'danger' | 'warning'",
      default: "'brand'",
      description: 'Tone màu của nút kích hoạt chính (Floating Action Button).',
    },
    {
      name: 'actions',
      type: 'SpeedDialAction[]',
      default: '[]',
      description: 'Mảng danh sách các mục hành động nhanh.',
    },
    {
      name: 'icon',
      type: 'string',
      default: "'plus'",
      description: 'Icon trên nút kích hoạt chính (tự động xoay 45° khi mở).',
    },
    {
      name: 'isOpen',
      type: 'boolean (model)',
      default: 'false',
      description: 'Trạng thái mở/đóng hai chiều (two-way binding `[(isOpen)]`).',
    },
    {
      name: 'backdrop',
      type: 'boolean',
      default: 'false',
      description: 'Bật lớp nền mờ (backdrop) phía sau khi mở menu.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hóa nút kích hoạt.',
    },
    {
      name: 'closeOnClickOutside',
      type: 'boolean',
      default: 'true',
      description: 'Tự động đóng menu khi bấm chuột ra ngoài.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Tự động đóng menu khi nhấn phím Escape trên bàn phím.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Mở menu hành động'",
      description: 'Nhãn trợ năng cho nút chính — nút chỉ có icon nên bắt buộc phải có.',
    },
    {
      name: 'tooltip',
      type: 'string | undefined',
      default: 'undefined',
      description: 'Gợi ý hiện khi rê chuột lên nút chính.',
    },
    {
      name: 'label',
      type: 'string',
      description: 'BẮT BUỘC. Nhãn của một hành động con (ol-speed-dial-item).',
    },
    {
      name: 'tooltipPosition',
      type: "'top' | 'bottom' | 'left' | 'right'",
      default: "'left'",
      description: 'Phía hiện gợi ý của hành động con so với nút.',
    },
    {
      name: 'class',
      type: 'string',
      description: 'Lớp CSS thêm cho hành động con.',
    },
  ];

  readonly events: DocApiEvent[] = [
    {
      name: 'onOpen',
      type: 'void',
      description: 'Phát ra khi menu Speed Dial bắt đầu mở.',
    },
    {
      name: 'onClose',
      type: 'void',
      description: 'Phát ra khi menu Speed Dial đóng lại.',
    },
    {
      name: 'actionClick',
      type: 'SpeedDialAction',
      description: 'Phát ra khi một mục hành động trong danh sách được nhấn.',
    },
    {
      name: 'onClick',
      type: 'MouseEvent',
      description: 'Phát khi người dùng bấm một hành động con (ol-speed-dial-item).',
    },
  ];

  /**
   * `ol-speed-dial` khai input KHÔNG có `readonly` nên script quét API cũ đếm
   * ra 0 trục — thực tế có tám. Đọc file mới thấy.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'direction',
      type: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      value: 'top',
      default: 'top',
    },
    {
      name: 'type',
      type: 'select',
      options: ['default', 'rounded', 'menu'],
      value: 'default',
      default: 'default',
    },
    {
      name: 'trigger',
      type: 'select',
      options: ['click', 'hover'],
      value: 'click',
      default: 'click',
    },
    {
      name: 'color',
      type: 'select',
      options: ['brand', 'neutral', 'success', 'danger', 'warning'],
      value: 'brand',
      default: 'brand',
    },
    { name: 'icon', type: 'icon', value: 'plus', default: 'plus' },
    { name: 'ariaLabel', type: 'text', value: 'Mở menu hành động', default: 'Mở menu hành động' },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'tooltip', type: 'text', value: '', default: '' },
    { name: 'isOpen', type: 'boolean', value: false, default: false },
    { name: 'backdrop', type: 'boolean', value: false, default: false },
    { name: 'closeOnClickOutside', type: 'boolean', value: true, default: true },
    { name: 'closeOnEscape', type: 'boolean', value: true, default: true },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );
}
