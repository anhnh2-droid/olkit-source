import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OlMenubar, type OlMenubarMenu } from '@edmicro/olkit/menubar';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiTableComponent,
  DocApiProperty,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';

@Component({
  selector: 'app-menubar-doc',
  standalone: true,
  imports: [OlMenubar, DocExampleComponent, DocApiTableComponent, DocWhenToUseComponent],
  templateUrl: './menubar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenubarDocComponent {
  /** Mục vừa chọn — hiện ngay dưới mẫu để người đọc thấy sự kiện có bắn. */
  readonly lastPicked = signal<string>('');

  readonly basicMenus: OlMenubarMenu[] = [
    {
      id: 'de-thi',
      label: 'Đề thi',
      items: [
        { id: 'moi', label: 'Đề mới', shortcut: '⌘N' },
        { id: 'mo', label: 'Mở đề có sẵn', shortcut: '⌘O' },
        { id: 'luu', label: 'Lưu', shortcut: '⌘S' },
        { id: 'xuat', label: 'Xuất PDF', separatorBefore: true },
      ],
    },
    {
      id: 'sua',
      label: 'Sửa',
      items: [
        { id: 'hoan-tac', label: 'Hoàn tác', shortcut: '⌘Z' },
        { id: 'lam-lai', label: 'Làm lại', shortcut: '⇧⌘Z' },
        { id: 'tim', label: 'Tìm trong đề', shortcut: '⌘F', separatorBefore: true },
      ],
    },
    {
      id: 'xem',
      label: 'Xem',
      items: [
        { id: 'toan-man', label: 'Toàn màn hình', shortcut: 'F11' },
        { id: 'thu-nho', label: 'Thu nhỏ bản xem trước' },
      ],
    },
  ];

  /** Mẫu riêng cho ca vô hiệu — không dùng chung `basicMenus` để hai mẫu độc lập. */
  readonly disabledMenus: OlMenubarMenu[] = [
    {
      id: 'bai-lam',
      label: 'Bài làm',
      items: [
        { id: 'nop', label: 'Nộp bài', shortcut: '⌘↵' },
        { id: 'luu-nhap', label: 'Lưu nháp' },
        { id: 'huy', label: 'Huỷ bài làm', separatorBefore: true, disabled: true },
      ],
    },
    {
      id: 'cham',
      label: 'Chấm điểm',
      items: [{ id: 'cham-tay', label: 'Chấm tay' }],
      disabled: true,
    },
    {
      id: 'tro-giup',
      label: 'Trợ giúp',
      items: [{ id: 've', label: 'Về olkit' }],
    },
  ];

  readonly basicHtml = `<ol-menubar [menus]="menus" (itemSelect)="chon($event)" />`;

  readonly basicTs = `readonly menus: OlMenubarMenu[] = [
  {
    id: 'de-thi',
    label: 'Đề thi',
    items: [
      { id: 'moi', label: 'Đề mới', shortcut: '⌘N' },
      { id: 'mo', label: 'Mở đề có sẵn', shortcut: '⌘O' },
      { id: 'luu', label: 'Lưu', shortcut: '⌘S' },
      // separatorBefore vẽ kẻ ngăn NGAY TRƯỚC mục này
      { id: 'xuat', label: 'Xuất PDF', separatorBefore: true },
    ],
  },
  { id: 'sua', label: 'Sửa', items: [/* ... */] },
];

// itemSelect trả CẢ menu và item — không phải chỉ id mục, vì hai menu
// khác nhau có thể có mục cùng id ('luu' trong Đề thi và trong Bài làm).
chon(e: { menu: OlMenubarMenu; item: OlMenubarItem }): void {
  console.log(e.menu.id, e.item.id);
}`;

  readonly disabledTs = `// disabled ở CẤP MENU: nhãn mờ, bấm không mở, và mũi tên trái/phải
// BỎ QUA nó. Không bỏ qua thì tiêu điểm rơi ra khỏi thanh — nút gốc có
// thuộc tính disabled nên .focus() trên nó không có tác dụng gì.
{ id: 'cham', label: 'Chấm điểm', items: [...], disabled: true }

// disabled ở CẤP MỤC: mục mờ, bấm không phát itemSelect, menu KHÔNG đóng.
{ id: 'huy', label: 'Huỷ bài làm', separatorBefore: true, disabled: true }`;

  readonly keyboardTs = `// Tab tới thanh menu rồi:
//   → ←     đi giữa các menu, vòng kín, bỏ qua menu disabled
//   Home    menu đầu còn dùng được
//   End     menu cuối còn dùng được
//   ↓ ↵ ␣   mở menu đang có tiêu điểm
//   Tab     đi vào các mục trong panel đang mở (panel nằm trong cây DOM,
//           không treo ra <body>, nên thứ tự Tab tự nhiên)
//   Esc     đóng panel — qua ngăn xếp OlOverlayContainer nên menubar đặt
//           trong modal KHÔNG kéo modal đóng theo
//
// ĐANG mở một menu thì → ← đổi luôn panel, không chỉ đổi tiêu điểm —
// giống rê chuột. Đây là điểm khác mấy ol-dropdown xếp cạnh nhau.`;

  readonly hoverTs = `// Rê chuột sang menu kế CHỈ mở khi đã có menu đang mở.
// Mở vô điều kiện thì chỉ lướt chuột ngang thanh là bung ra một panel
// người dùng không định mở.`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'menus',
      type: 'input<OlMenubarMenu[]>',
      default: '[]',
      description:
        'Danh sách menu trên thanh. Rỗng thì component không vẽ gì — không vẽ thanh trống.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Thanh menu ứng dụng'",
      description: 'Nhãn trợ năng của chính thanh (role="menubar").',
    },
    {
      name: 'itemSelect',
      type: 'output<{ menu: OlMenubarMenu; item: OlMenubarItem }>',
      default: '—',
      description:
        'Bắn khi bấm một mục còn dùng được, kèm cả menu chứa nó rồi đóng panel. Mục disabled không bắn và không đóng. Muốn BIẾT menu nào đang mở thì lấy qua biến tham chiếu template: `#bar` rồi `bar.openMenuId()` — signal chỉ đọc, rỗng nghĩa là không menu nào mở.',
    },
  ];

  readonly menubarMenuProperties: DocApiProperty[] = [
    { name: 'id', type: 'string', default: '—', description: 'Khoá phân biệt menu.' },
    { name: 'label', type: 'string', default: '—', description: 'Nhãn hiện trên thanh.' },
    {
      name: 'items',
      type: 'OlMenubarItem[]',
      default: '—',
      description: 'Các mục trong panel thả xuống.',
    },
    {
      name: 'disabled',
      type: 'boolean?',
      default: 'false',
      description: 'Vô hiệu cả menu: không mở được, và mũi tên trái/phải bỏ qua.',
    },
  ];

  readonly menubarItemProperties: DocApiProperty[] = [
    { name: 'id', type: 'string', default: '—', description: 'Khoá phân biệt mục.' },
    { name: 'label', type: 'string', default: '—', description: 'Nhãn mục.' },
    {
      name: 'shortcut',
      type: 'string?',
      default: '—',
      description: 'Chữ phụ căn phải, thường là phím tắt. Chỉ để HIỂN THỊ — không tự gắn phím.',
    },
    {
      name: 'disabled',
      type: 'boolean?',
      default: 'false',
      description: 'Mục mờ, bấm không phát sự kiện và panel không đóng.',
    },
    {
      name: 'separatorBefore',
      type: 'boolean?',
      default: 'false',
      description:
        'Kẻ ngăn NGAY TRƯỚC mục này, là phần tử role="separator" riêng chứ không phải viền trên của mục.',
    },
  ];

  protected pick(e: { menu: OlMenubarMenu; item: { id: string; label: string } }): void {
    this.lastPicked.set(`${e.menu.label} › ${e.item.label}`);
  }
}
