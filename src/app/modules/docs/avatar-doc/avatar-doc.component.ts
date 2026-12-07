import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAvatar, OlAvatarGroup, AvatarSize, AvatarStatus } from '@edmicro/olkit/avatar';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  status: AvatarStatus;
}

@Component({
  selector: 'app-avatar-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlAvatar,
    OlAvatarGroup,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocVariantMatrixComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlIcon,
  ],
  templateUrl: './avatar-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class AvatarDocComponent {
  /**
   * KHÔNG có control `helper`/`showHelper`: chúng chỉ hiện ở bố cục avatar kèm
   * chú thích, mà mẫu playground là avatar đơn. Đo DOM: đổi `helper` mà chữ
   * trong `ol-avatar` không đổi ("NL" trước và sau) — control hứa suông.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'text', type: 'text', value: 'NL', default: '', hint: 'Chữ viết tắt khi không có ảnh' },
    {
      name: 'size',
      type: 'select',
      options: ['2xs', 'xs', 'sm', 'base', 'lg', 'xl', '2xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'shape',
      type: 'select',
      options: ['circle', 'rounded'],
      value: 'circle',
      default: 'circle',
    },
    {
      name: 'status',
      type: 'select',
      options: ['online', 'offline', 'busy', 'away', 'alternative'],
      value: 'online',
      default: '',
    },
    {
      name: 'statusPosition',
      type: 'select',
      options: ['bottom-right', 'top-right'],
      value: 'bottom-right',
      default: 'bottom-right',
    },
    { name: 'bordered', type: 'boolean', value: false, default: false },
    { name: 'initials', type: 'text', value: '', default: '' },
    { name: 'name', type: 'text', value: '', default: '' },
    { name: 'src', type: 'text', value: '', default: '' },
    { name: 'alt', type: 'text', value: '', default: '' },
    { name: 'removable', type: 'boolean', value: false, default: false },
    { name: 'helper', type: 'text', value: '', default: '' },
    { name: 'showHelper', type: 'boolean', value: true, default: true },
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

  /**
   * Bảy giá trị `AvatarSize`, đo trên DOM (cổng 4219): 2xs chưa xuất hiện ở ví
   * dụ nào nên ma trận là chỗ đầu tiên bày nó. Đo đủ bảy hàng:
   * 14 · 18 · 24 · 32 · 44 · 56 · 64 px — **không cái nào trùng nhau**, khác
   * với `BadgeSize` (khai 3, thật 2).
   */
  readonly matrixSizes = ['2xs', 'xs', 'sm', 'base', 'lg', 'xl', '2xl'];

  /** `circle` → bo 9999px, `rounded` → bo 16px (đo DOM). */
  readonly matrixShapes = ['circle', 'rounded'];

  readonly matrixStatuses = ['online', 'offline', 'busy', 'away', 'alternative'];

  readonly sizeHints: Record<string, string> = {
    '2xs': '14px — chưa dùng ở ví dụ nào, ma trận là chỗ đầu tiên bày',
    xs: '18px — trong dòng chữ',
    sm: '24px — danh sách dày',
    base: '32px — mặc định',
    lg: '44px — thẻ hồ sơ',
    xl: '56px — đầu trang cá nhân',
    '2xl': '64px — trang hồ sơ đầy đủ',
  };

  readonly statusHints: Record<string, string> = {
    online: 'Đang hoạt động',
    offline: 'Ngoại tuyến',
    busy: 'Bận, không làm phiền',
    away: 'Tạm vắng',
    alternative: 'Trạng thái tuỳ ngữ cảnh',
  };

  readonly demoImg =
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
  readonly demoImg2 =
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';
  readonly demoImg3 =
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80';
  readonly demoImg4 =
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80';
  readonly demoImg5 =
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80';

  readonly removableMembers = signal<DemoUser[]>([
    {
      id: '1',
      name: 'Jese Leos',
      email: 'jese@onluyen.vn',
      role: 'Giáo viên',
      avatar: this.demoImg,
      status: 'online',
    },
    {
      id: '2',
      name: 'Bonnie Green',
      email: 'bonnie@onluyen.vn',
      role: 'Giáo viên',
      avatar: this.demoImg2,
      status: 'online',
    },
    {
      id: '3',
      name: 'Neil Sims',
      email: 'neil@onluyen.vn',
      role: 'Học sinh',
      avatar: this.demoImg3,
      status: 'offline',
    },
    {
      id: '4',
      name: 'Roberta Casas',
      email: 'roberta@onluyen.vn',
      role: 'Học sinh',
      avatar: this.demoImg4,
      status: 'alternative',
    },
    {
      id: '5',
      name: 'Leslie Livingston',
      email: 'leslie@onluyen.vn',
      role: 'Học sinh',
      avatar: this.demoImg5,
      status: 'online',
    },
  ]);

  removeMember(id: string): void {
    this.removableMembers.update((list) => list.filter((m) => m.id !== id));
  }

  resetMembers(): void {
    this.removableMembers.set([
      {
        id: '1',
        name: 'Jese Leos',
        email: 'jese@onluyen.vn',
        role: 'Giáo viên',
        avatar: this.demoImg,
        status: 'online',
      },
      {
        id: '2',
        name: 'Bonnie Green',
        email: 'bonnie@onluyen.vn',
        role: 'Giáo viên',
        avatar: this.demoImg2,
        status: 'online',
      },
      {
        id: '3',
        name: 'Neil Sims',
        email: 'neil@onluyen.vn',
        role: 'Học sinh',
        avatar: this.demoImg3,
        status: 'offline',
      },
      {
        id: '4',
        name: 'Roberta Casas',
        email: 'roberta@onluyen.vn',
        role: 'Học sinh',
        avatar: this.demoImg4,
        status: 'alternative',
      },
      {
        id: '5',
        name: 'Leslie Livingston',
        email: 'leslie@onluyen.vn',
        role: 'Học sinh',
        avatar: this.demoImg5,
        status: 'online',
      },
    ]);
  }

  // Code snippets
  readonly sizesCode = `<!-- 6 kích thước avatar chuẩn Figma: xs (18px), sm (24px), base (32px), lg (44px), xl (56px), 2xl (64px) -->
<ol-avatar size="xs" src="avatar.jpg" alt="Jese" />
<ol-avatar size="sm" src="avatar.jpg" alt="Jese" />
<ol-avatar size="base" src="avatar.jpg" alt="Jese" />
<ol-avatar size="lg" src="avatar.jpg" alt="Jese" />
<ol-avatar size="xl" src="avatar.jpg" alt="Jese" />
<ol-avatar size="2xl" src="avatar.jpg" alt="Jese" />`;

  readonly shapesCode = `<!-- Hình dạng tròn (mặc định) hoặc bo góc vuông mềm -->
<ol-avatar shape="circle" size="lg" src="avatar.jpg" alt="Circle" />
<ol-avatar shape="rounded" size="lg" src="avatar.jpg" alt="Rounded" />`;

  readonly statusCode = `<!-- Chấm trạng thái hoạt động: online (#007A55), offline (#C70036), alternative (#D1D5DB), busy, away -->
<ol-avatar size="lg" src="avatar.jpg" status="online" />
<ol-avatar size="lg" src="avatar.jpg" status="offline" />
<ol-avatar size="lg" src="avatar.jpg" status="alternative" />
<ol-avatar size="lg" src="avatar.jpg" status="busy" />
<ol-avatar size="lg" src="avatar.jpg" status="away" />`;

  readonly removableCode = `<!-- Avatar kèm nút xoá/gỡ bỏ khỏi danh sách -->
<ol-avatar
  size="base"
  src="avatar.jpg"
  [removable]="true"
  (remove)="onRemoveUser(user.id)"
/>`;

  readonly initialsCode = `<!-- Chữ viết tắt khi không có ảnh (Initials) hoặc Icon Placeholder mặc định -->
<ol-avatar size="lg" text="NH" />
<ol-avatar size="lg" text="BG" />
<ol-avatar size="lg" text="JL" />
<ol-avatar size="lg" /> <!-- Icon Placeholder người dùng mặc định -->`;

  readonly groupCode = `<!-- Nhóm avatar xếp chồng kèm viền và huy hiệu đếm (+N) -->
<ol-avatar-group size="base" counter="+10">
  <ol-avatar size="base" [bordered]="true" src="user1.jpg" />
  <ol-avatar size="base" [bordered]="true" src="user2.jpg" />
  <ol-avatar size="base" [bordered]="true" src="user3.jpg" />
  <ol-avatar size="base" [bordered]="true" text="PH" />
</ol-avatar-group>`;

  readonly labelCode = `<!-- Avatar kèm tên người dùng và thông tin phụ (email/chức danh/lớp) -->
<ol-avatar
  size="lg"
  src="avatar.jpg"
  name="Ngô Hoàng Giang"
  helper="giaovien@onluyen.vn"
/>`;

  readonly commonTs = `import { Component } from '@angular/core';
import { OlAvatar, OlAvatarGroup } from '@edmicro/olkit/avatar';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlAvatar, OlAvatarGroup],
  template: \`<ol-avatar size="lg" src="avatar.jpg" status="online" />\`
})
export class MyAvatarComponent {}`;

  // TypeScript Snippets for HTML Examples
  readonly sizesTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-sizes-demo',
  standalone: true,
  imports: [OlAvatar],
  templateUrl: './avatar-sizes-demo.component.html',
})
export class AvatarSizesDemoComponent {}`;

  readonly shapesTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-shapes-demo',
  standalone: true,
  imports: [OlAvatar],
  templateUrl: './avatar-shapes-demo.component.html',
})
export class AvatarShapesDemoComponent {}`;

  readonly statusTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-status-demo',
  standalone: true,
  imports: [OlAvatar],
  templateUrl: './avatar-status-demo.component.html',
})
export class AvatarStatusDemoComponent {}`;

  readonly removableTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-removable-demo',
  standalone: true,
  imports: [OlAvatar],
  templateUrl: './avatar-removable-demo.component.html',
})
export class AvatarRemovableDemoComponent {
  onRemove(): void {
    console.log('Avatar removed');
  }
}`;

  readonly initialsTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-initials-demo',
  standalone: true,
  imports: [OlAvatar, OlIcon],
  templateUrl: './avatar-initials-demo.component.html',
})
export class AvatarInitialsDemoComponent {
  users = [
    { name: 'Nguyễn Văn An', text: 'AN' },
    { name: 'Trần Thị Bình', text: 'TB' },
  ];
}`;

  readonly groupTs = `import { Component } from '@angular/core';
import { OlAvatar, OlAvatarGroup } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-group-demo',
  standalone: true,
  imports: [OlAvatar, OlAvatarGroup],
  templateUrl: './avatar-group-demo.component.html',
})
export class AvatarGroupDemoComponent {
  users = [
    { name: 'User 1', src: 'avatar1.jpg' },
    { name: 'User 2', src: 'avatar2.jpg' },
    { name: 'User 3', src: 'avatar3.jpg' },
    { name: 'User 4', src: 'avatar4.jpg' },
    { name: 'User 5', src: 'avatar5.jpg' },
  ];
}`;

  readonly labelTs = `import { Component } from '@angular/core';
import { OlAvatar } from '@edmicro/olkit/avatar';

@Component({
  selector: 'app-avatar-label-demo',
  standalone: true,
  imports: [OlAvatar],
  templateUrl: './avatar-label-demo.component.html',
})
export class AvatarLabelDemoComponent {
  user = {
    name: 'Ngô Hoàng Giang',
    email: 'giaovien@onluyen.vn',
    role: 'Giáo viên Toán',
    avatar: 'avatar.jpg'
  };
}`;

  readonly avatarApiProperties: DocApiProperty[] = [
    {
      name: 'src',
      type: 'input<string>',
      default: "''",
      description: 'Đường dẫn URL ảnh đại diện người dùng.',
    },
    {
      name: 'alt',
      type: 'input<string>',
      default: "''",
      description: 'Văn bản thay thế khi không tải được ảnh.',
    },
    {
      name: 'text / initials',
      type: 'input<string>',
      default: "''",
      description: 'Chữ viết tắt hiển thị khi không có ảnh đại diện (Placeholder Avatar).',
    },
    {
      name: 'size',
      type: "'2xs' | 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl'",
      default: "'base'",
      description:
        'Bảy kích cỡ, đo trên DOM: 2xs (14px), xs (18px), sm (24px), base (32px), ' +
        'lg (44px), xl (56px), 2xl (64px).',
    },
    {
      name: 'shape',
      type: "'circle' | 'rounded'",
      default: "'circle'",
      description: 'Hình dạng: circle (tròn hoàn toàn) hoặc rounded (vuông bo mềm 8px).',
    },
    {
      name: 'status',
      type: "'online' | 'offline' | 'busy' | 'away' | 'alternative' | null",
      default: 'null',
      description: 'Chấm màu hiển thị trạng thái hoạt động của người dùng.',
    },
    {
      name: 'statusPosition',
      type: "'bottom-right' | 'top-right'",
      default: "'bottom-right'",
      description: 'Vị trí đặt chấm trạng thái trên avatar.',
    },
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'false',
      description: 'Thêm viền trắng dày 2px (thích hợp khi dùng trong Avatar Group xếp chồng).',
    },
    {
      name: 'removable',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị nút x xóa avatar khỏi nhóm thành viên.',
    },
    {
      name: 'name / helper',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề tên chính và dòng phụ (email/chức danh) bên cạnh avatar.',
    },
    {
      name: 'showHelper',
      type: 'boolean',
      default: 'true',
      description: 'Hiện dòng chữ phụ bên cạnh ảnh đại diện khi có tên và mô tả.',
    },
  ];

  readonly avatarGroupApiProperties: DocApiProperty[] = [
    {
      name: 'size',
      type: "'2xs' | 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl'",
      default: "'base'",
      description: 'Kích thước đồng bộ cho tất cả avatar trong nhóm. Cùng kiểu AvatarSize.',
    },
    {
      name: 'counter',
      type: 'input<string | number | null>',
      default: 'null',
      description: 'Số lượng thành viên còn lại chưa hiển thị (ví dụ: "+10", "+99").',
    },
    {
      name: 'counterAriaLabel',
      type: 'string',
      default: "'Thành viên khác'",
      description: 'Nhãn trợ năng cho ô đếm +N ở cuối nhóm, để trình đọc màn hình gọi đúng tên.',
    },
  ];

  readonly avatarEvents: DocApiEvent[] = [
    {
      name: 'remove',
      type: 'output<MouseEvent>',
      description: 'Phát ra khi người dùng bấm vào nút x xóa thành viên khỏi danh sách.',
    },
  ];
}
