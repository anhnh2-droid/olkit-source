import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import {
  DropdownComponent,
  DropdownItemComponent,
  ButtonComponent,
  IconComponent,
  AvatarComponent,
  BadgeComponent,
  ToggleComponent,
  CheckboxComponent,
  RadioComponent,
  DatepickerComponent,
  SelectComponent,
  SelectOption,
  InputCounterComponent,
} from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiMethod,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-dropdown-doc',
  standalone: true,
  imports: [
    CommonModule,
    DropdownComponent,
    DropdownItemComponent,
    ButtonComponent,
    IconComponent,
    AvatarComponent,
    BadgeComponent,
    ToggleComponent,
    CheckboxComponent,
    RadioComponent,
    DatepickerComponent,
    SelectComponent,
    InputCounterComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
  ],
  templateUrl: './dropdown-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownDocComponent {
  // Demo states
  readonly isDarkMode = signal<boolean>(false);
  readonly selectedRadio = signal<string>('business');
  readonly notifyToggle = signal<boolean>(true);
  readonly auth2FaToggle = signal<boolean>(true);
  readonly rememberDeviceToggle = signal<boolean>(true);
  readonly requirePasswordToggle = signal<boolean>(false);
  readonly newsletterToggle = signal<boolean>(false);

  // Checkbox settings
  readonly rememberLogin = signal<boolean>(true);
  readonly savePassword = signal<boolean>(true);
  readonly emailNotify = signal<boolean>(false);

  // Counter signals for number inputs demo
  readonly adultCount = signal<number>(1);
  readonly childCount = signal<number>(4);
  readonly infantCount = signal<number>(0);

  // User search signal
  readonly selectedUsers = signal<string[]>(['Ngô Hoàng Giang', 'Đỗ Khánh Linh']);

  // Selected language
  readonly selectedLanguage = signal<string>('de');

  // Selected collection
  readonly selectedCollection = signal<string>('advanced');

  // Selected subject
  readonly selectedSubject = signal<string>('van');

  // Date range signals for datepicker
  readonly filterDateFrom = signal<Date | null>(new Date(2026, 10, 1));
  readonly filterDateTo = signal<Date | null>(new Date(2026, 10, 30));

  // Form selects
  readonly selectedLevel = signal<string>('thpt');
  readonly selectedYear = signal<string>('2026-2027');

  readonly levelOptions: SelectOption[] = [
    { label: 'Trung học cơ sở', value: 'thcs' },
    { label: 'Trung học phổ thông', value: 'thpt' },
    { label: 'Đại học & Cao đẳng', value: 'daihoc' },
  ];

  readonly yearOptions: SelectOption[] = [
    { label: '2025 - 2026', value: '2025-2026' },
    { label: '2026 - 2027', value: '2026-2027' },
    { label: '2027 - 2028', value: '2027-2028' },
  ];

  // 1. Default Dropdown
  readonly defaultHtml = `<ol-dropdown label="Menu thao tác">
  <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" href="#profile" />
  <ol-dropdown-item icon="cog" label="Cài đặt tài khoản" href="#settings" />
  <ol-dropdown-item icon="lock" label="Đổi mật khẩu" href="#security" />
  <ol-dropdown-item icon="bell" label="Thông báo" href="#notifications" />
  <ol-dropdown-item icon="question-circle" label="Trung tâm trợ giúp" href="#help" />
  <div class="my-1 border-t border-gray-100 dark:border-gray-800"></div>
  <ol-dropdown-item icon="arrow-right" label="Đăng xuất" [danger]="true" (itemClick)="onLogout()" />
</ol-dropdown>`;

  readonly defaultTs = `import { Component } from '@angular/core';
import { DropdownComponent, DropdownItemComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-default-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, DropdownItemComponent],
  templateUrl: './default-dropdown-demo.component.html'
})
export class DefaultDropdownDemoComponent {
  onLogout(): void {
    console.log('Đăng xuất khỏi hệ thống');
  }
}`;

  // 2. User Profile Dropdown
  readonly userProfileHtml = `<ol-dropdown label="Tài khoản cá nhân" menuClass="w-72">
  <!-- Header Profile Card -->
  <div class="p-3 bg-gray-50 dark:bg-gray-800/80 rounded-xl mb-1 flex items-center justify-between gap-3">
    <div class="flex items-center gap-2.5 min-w-0">
      <ol-avatar text="MA" size="sm" class="shrink-0" />
      <div class="min-w-0">
        <div class="text-sm font-semibold text-gray-900 dark:text-white truncate">Nguyễn Minh Anh</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 truncate">giaovien@onluyen.vn</div>
      </div>
    </div>
    <ol-badge theme="brand" size="sm">Cơ bản</ol-badge>
  </div>

  <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" href="#profile" />
  <ol-dropdown-item icon="cog" label="Cài đặt tài khoản" href="#settings" />
  <ol-dropdown-item icon="lock" label="Bảo mật & Mật khẩu" href="#security" />
  <ol-dropdown-item icon="bell" label="Cài đặt thông báo" href="#notifications" />
  <ol-dropdown-item icon="question-circle" label="Trung tâm trợ giúp" href="#help" />

  <!-- Dark Mode Switch -->
  <div class="flex items-center justify-between px-3 py-2 text-sm text-gray-700 dark:text-gray-200">
    <div class="flex items-center gap-2.5">
      <ol-icon name="moon" size="sm" class="text-gray-500" />
      <span>Nền tối</span>
    </div>
    <ol-toggle [(checked)]="isDarkMode" />
  </div>

  <div class="my-1 border-t border-gray-100 dark:border-gray-800"></div>

  <!-- PRO Upgrade CTA -->
  <ol-dropdown-item icon="rocket" label="Nâng cấp PRO" href="#upgrade" class="text-brand-600 font-semibold" />
  <ol-dropdown-item icon="arrow-right" label="Đăng xuất" [danger]="true" (itemClick)="onLogout()" />
</ol-dropdown>`;

  readonly userProfileTs = `import { Component, signal } from '@angular/core';
import {
  DropdownComponent,
  DropdownItemComponent,
  AvatarComponent,
  BadgeComponent,
  ToggleComponent,
  IconComponent
} from '@edmicro/olkit';

@Component({
  selector: 'app-user-profile-dropdown-demo',
  standalone: true,
  imports: [
    DropdownComponent,
    DropdownItemComponent,
    AvatarComponent,
    BadgeComponent,
    ToggleComponent,
    IconComponent
  ],
  templateUrl: './user-profile-dropdown-demo.component.html'
})
export class UserProfileDropdownDemoComponent {
  readonly isDarkMode = signal<boolean>(false);

  onLogout(): void {
    console.log('Đã đăng xuất');
  }
}`;

  // 3. With Shortcuts & Submenu
  readonly shortcutsHtml = `<ol-dropdown label="Định dạng văn bản" menuClass="w-56">
  <ol-dropdown-item icon="letter-bold" label="Đậm" kbd="⌘B" />
  <ol-dropdown-item icon="letter" label="Nghiêng" kbd="⌘I" />
  <ol-dropdown-item icon="letter" label="Gạch chân" kbd="⌘U" />
  <ol-dropdown-item icon="letter" label="Gạch ngang" kbd="⌘X" />
  <ol-dropdown-item icon="link" label="Tạo liên kết" kbd="⌘K" />

  <div class="my-1 border-t border-gray-100 dark:border-gray-800"></div>

  <ol-dropdown-item icon="list" label="Danh sách số" kbd="⌘8" [selected]="true" />
  <ol-dropdown-item icon="list" label="Danh sách chấm" kbd="⌘7" />

  <div class="my-1 border-t border-gray-100 dark:border-gray-800"></div>

  <ol-dropdown-item icon="document-text" label="Phông chữ" suffixIcon="chevron-right" />
  <ol-dropdown-item icon="document-text" label="Cỡ chữ" suffixIcon="chevron-right" />
  <ol-dropdown-item icon="palette" label="Màu chữ" suffixIcon="chevron-right" />
</ol-dropdown>`;

  readonly shortcutsTs = `import { Component } from '@angular/core';
import { DropdownComponent, DropdownItemComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-shortcuts-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, DropdownItemComponent],
  templateUrl: './shortcuts-dropdown-demo.component.html'
})
export class ShortcutsDropdownDemoComponent {}`;

  // 4. With Radio Input
  readonly radioHtml = `<ol-dropdown label="Loại tổ chức" menuClass="w-56">
  <div class="space-y-0.5">
    <div
      (click)="selectedRadio.set('personal')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ' +
        (selectedRadio() === 'personal' ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'personal'" />
        <span class="text-sm">Cá nhân</span>
      </div>
      <span class="text-xs text-gray-400">(456)</span>
    </div>

    <div
      (click)="selectedRadio.set('school')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ' +
        (selectedRadio() === 'school' ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'school'" />
        <span class="text-sm">Nhà trường</span>
      </div>
      <span class="text-xs text-gray-400">(53)</span>
    </div>

    <div
      (click)="selectedRadio.set('business')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ' +
        (selectedRadio() === 'business' ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'business'" />
        <span class="text-sm">Doanh nghiệp</span>
      </div>
      <span class="text-xs text-brand-600 font-medium">(34)</span>
    </div>

    <div
      (click)="selectedRadio.set('nonprofit')"
      [class]="'flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ' +
        (selectedRadio() === 'nonprofit' ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 font-semibold' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200')"
    >
      <div class="flex items-center gap-2.5">
        <ol-radio [checked]="selectedRadio() === 'nonprofit'" />
        <span class="text-sm">Phi lợi nhuận</span>
      </div>
      <span class="text-xs text-gray-400">(70)</span>
    </div>
  </div>
</ol-dropdown>`;

  readonly radioTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, RadioComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-radio-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, RadioComponent],
  templateUrl: './radio-dropdown-demo.component.html'
})
export class RadioDropdownDemoComponent {
  readonly selectedRadio = signal<string>('business');
}`;

  // 5. With Toggle Inputs
  readonly toggleHtml = `<ol-dropdown label="Cấu hình & Quyền riêng tư" menuClass="w-80">
  <div class="space-y-3 p-2">
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Bật thông báo</div>
        <div class="text-xs text-gray-500">Không bỏ lỡ sự kiện, buổi học và hội thảo quan trọng.</div>
      </div>
      <ol-toggle [(checked)]="notifyToggle" />
    </div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Bật xác thực 2 lớp</div>
        <div class="text-xs text-gray-500">Thêm một lớp bảo mật cho tài khoản của bạn.</div>
      </div>
      <ol-toggle [(checked)]="auth2FaToggle" />
    </div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Ghi nhớ trên thiết bị này</div>
        <div class="text-xs text-gray-500">Giữ đăng nhập mà không cần nhập lại mật khẩu.</div>
      </div>
      <ol-toggle [(checked)]="rememberDeviceToggle" />
    </div>

    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Yêu cầu mật khẩu mỗi lần</div>
        <div class="text-xs text-gray-500">Luôn yêu cầu xác nhận mật khẩu để bảo mật tối đa.</div>
      </div>
      <ol-toggle [(checked)]="requirePasswordToggle" />
    </div>
  </div>
</ol-dropdown>`;

  readonly toggleTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, ToggleComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-toggle-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, ToggleComponent],
  templateUrl: './toggle-dropdown-demo.component.html'
})
export class ToggleDropdownDemoComponent {
  readonly notifyToggle = signal<boolean>(true);
  readonly auth2FaToggle = signal<boolean>(true);
  readonly rememberDeviceToggle = signal<boolean>(true);
  readonly requirePasswordToggle = signal<boolean>(false);
}`;

  // 6. Checkbox Dropdown
  readonly checkboxHtml = `<ol-dropdown label="Cài đặt đăng nhập" menuClass="w-72">
  <div class="space-y-3 p-2">
    <div class="flex items-start gap-2.5">
      <ol-checkbox [(checked)]="rememberLogin" class="mt-0.5" />
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Ghi nhớ đăng nhập</div>
        <div class="text-xs text-gray-500">Tự động đăng nhập vào các lần truy cập tiếp theo.</div>
      </div>
    </div>

    <div class="flex items-start gap-2.5">
      <ol-checkbox [(checked)]="savePassword" class="mt-0.5" />
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Lưu mật khẩu an toàn</div>
        <div class="text-xs text-gray-500">Mã hóa mật khẩu trên trình duyệt hiện tại.</div>
      </div>
    </div>

    <div class="flex items-start gap-2.5">
      <ol-checkbox [(checked)]="emailNotify" class="mt-0.5" />
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Thông báo qua Email</div>
        <div class="text-xs text-gray-500">Gửi cảnh báo bảo mật khi có đăng nhập lạ.</div>
      </div>
    </div>
  </div>
</ol-dropdown>`;

  readonly checkboxTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, CheckboxComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-checkbox-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, CheckboxComponent],
  templateUrl: './checkbox-dropdown-demo.component.html'
})
export class CheckboxDropdownDemoComponent {
  readonly rememberLogin = signal<boolean>(true);
  readonly savePassword = signal<boolean>(true);
  readonly emailNotify = signal<boolean>(false);
}`;

  // 7. Users Multi-Select Dropdown with Search
  readonly usersMultiSelectHtml = `<ol-dropdown label="Chọn thành viên" menuClass="w-64 p-0">
  <!-- Search Header -->
  <div class="p-2.5 border-b border-gray-100 dark:border-gray-800">
    <div class="relative">
      <ol-icon name="search" size="xs" class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        placeholder="Tìm người dùng..."
        class="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-white"
      />
    </div>
  </div>

  <!-- User List -->
  <div class="p-1.5 max-h-60 overflow-y-auto space-y-0.5">
    <div class="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2">
        <ol-avatar text="TB" size="xs" />
        <span class="text-xs font-medium text-gray-800 dark:text-gray-200">Trần Gia Bảo</span>
      </div>
      <ol-checkbox />
    </div>

    <div class="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2">
        <ol-avatar text="TH" size="xs" />
        <span class="text-xs font-medium text-gray-800 dark:text-gray-200">Phạm Thu Hà</span>
      </div>
      <ol-checkbox />
    </div>

    <div class="flex items-center justify-between px-2.5 py-2 rounded-lg bg-brand-50/70 dark:bg-brand-950/40 cursor-pointer">
      <div class="flex items-center gap-2">
        <ol-avatar text="NG" size="xs" />
        <span class="text-xs font-semibold text-brand-700 dark:text-brand-300">Ngô Hoàng Giang</span>
      </div>
      <ol-checkbox [checked]="true" />
    </div>

    <div class="flex items-center justify-between px-2.5 py-2 rounded-lg bg-brand-50/70 dark:bg-brand-950/40 cursor-pointer">
      <div class="flex items-center gap-2">
        <ol-avatar text="DL" size="xs" />
        <span class="text-xs font-semibold text-brand-700 dark:text-brand-300">Đỗ Khánh Linh</span>
      </div>
      <ol-checkbox [checked]="true" />
    </div>
  </div>

  <!-- Sticky Footer Action -->
  <div class="p-2 border-t border-gray-100 dark:border-gray-800">
    <button class="w-full py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/60 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
      <ol-icon name="trash" size="xs" />
      <span>Xoá người dùng đã chọn</span>
    </button>
  </div>
</ol-dropdown>`;

  readonly usersMultiSelectTs = `import { Component } from '@angular/core';
import { DropdownComponent, AvatarComponent, CheckboxComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-users-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, AvatarComponent, CheckboxComponent, IconComponent],
  templateUrl: './users-dropdown-demo.component.html'
})
export class UsersDropdownDemoComponent {}`;

  // 8. With Scroll Dropdown
  readonly withScrollHtml = `<ol-dropdown label="Danh sách cuộn (Scrollable)" menuClass="w-64 p-0">
  <!-- Sticky Header -->
  <div class="p-2.5 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
    <input
      type="text"
      placeholder="Tìm người dùng..."
      class="w-full px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-white"
    />
  </div>

  <!-- Scroll Area -->
  <div class="p-1.5 max-h-52 overflow-y-auto space-y-0.5">
    <div class="flex items-center justify-between px-2.5 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer">
      <span class="font-medium text-gray-800 dark:text-gray-200">1. Nguyễn Minh Anh</span>
      <ol-checkbox />
    </div>
    <div class="flex items-center justify-between px-2.5 py-1.5 text-xs bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold rounded-lg cursor-pointer">
      <span>2. Phạm Thu Hà</span>
      <ol-checkbox [checked]="true" />
    </div>
    <div class="flex items-center justify-between px-2.5 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer">
      <span class="font-medium text-gray-800 dark:text-gray-200">3. Đỗ Khánh Linh</span>
      <ol-checkbox />
    </div>
    <div class="flex items-center justify-between px-2.5 py-1.5 text-xs bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold rounded-lg cursor-pointer">
      <span>4. Ngô Hoàng Giang</span>
      <ol-checkbox [checked]="true" />
    </div>
  </div>

  <!-- Sticky Footer -->
  <div class="p-2 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 bg-white dark:bg-gray-900">
    <ol-button size="sm" color="brand" class="w-full justify-center">
      <ol-icon name="plus" size="xs" class="mr-1" />
      <span>Thêm người dùng</span>
    </ol-button>
  </div>
</ol-dropdown>`;

  readonly withScrollTs = `import { Component } from '@angular/core';
import { DropdownComponent, ButtonComponent, CheckboxComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-scroll-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, ButtonComponent, CheckboxComponent, IconComponent],
  templateUrl: './scroll-dropdown-demo.component.html'
})
export class ScrollDropdownDemoComponent {}`;

  // 9. Heading & Button Dropdown
  readonly headingButtonHtml = `<ol-dropdown label="Bộ sưu tập bài giảng" menuClass="w-64">
  <!-- Group Heading -->
  <div class="px-3 pt-2 pb-1 text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
    Lưu vào bộ sưu tập
  </div>

  <div class="space-y-0.5">
    <ol-dropdown-item icon="folder" label="Bài giảng điện tử" />
    <ol-dropdown-item icon="folder" label="Bộ đề nổi bật" />
    <ol-dropdown-item icon="folder" label="Học liệu nâng cao" [selected]="true" />
    <ol-dropdown-item icon="folder" label="Kho đề thi chọn lọc" />
    <ol-dropdown-item icon="folder" label="Bài giảng tương tác" />
  </div>

  <div class="p-2 border-t border-gray-100 dark:border-gray-800 mt-1">
    ="true" class="w-full justify-center">
      <ol-icon name="plus" size="xs" class="mr-1" />
      <span>Tạo bộ sưu tập mới</span>
    </ol-button>
  </div>
</ol-dropdown>`;

  readonly headingButtonTs = `import { Component } from '@angular/core';
import { DropdownComponent, DropdownItemComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-heading-button-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, DropdownItemComponent, ButtonComponent, IconComponent],
  templateUrl: './heading-button-dropdown-demo.component.html'
})
export class HeadingButtonDropdownDemoComponent {}`;

  // 10. User Activity Selection Dropdown
  readonly userSelectionHtml = `<ol-dropdown label="Trạng thái hoạt động" menuClass="w-72">
  <div class="space-y-1 p-1">
    <div class="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="NG" size="sm" />
        <div>
          <div class="text-xs font-semibold text-gray-900 dark:text-white">Ngô Hoàng Giang</div>
          <div class="text-[11px] text-gray-400">Hoạt động 3 giờ trước</div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="NL" size="sm" />
        <div>
          <div class="text-xs font-semibold text-gray-900 dark:text-white">Nguyễn Thị Lan</div>
          <div class="text-[11px] text-gray-400">Hoạt động tuần trước</div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between p-2 rounded-xl bg-brand-50 dark:bg-brand-950/40 cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="DT" size="sm" />
        <div>
          <div class="text-xs font-bold text-brand-700 dark:text-brand-300">Đặng Văn Toàn</div>
          <div class="text-[11px] text-brand-600 dark:text-brand-400">Hoạt động 1 phút trước</div>
        </div>
      </div>
      <ol-badge theme="brand" size="sm">Online</ol-badge>
    </div>

    <div class="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2.5">
        <ol-avatar text="LT" size="sm" />
        <div>
          <div class="text-xs font-semibold text-gray-900 dark:text-white">Lê Phương Trang</div>
          <div class="text-[11px] text-gray-400">Hoạt động 1 tháng trước</div>
        </div>
      </div>
    </div>
  </div>
</ol-dropdown>`;

  readonly userSelectionTs = `import { Component } from '@angular/core';
import { DropdownComponent, AvatarComponent, BadgeComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-user-selection-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, AvatarComponent, BadgeComponent],
  templateUrl: './user-selection-dropdown-demo.component.html'
})
export class UserSelectionDropdownDemoComponent {}`;

  // 11. Number Stepper Counter Dropdown
  readonly counterHtml = `<ol-dropdown label="Số lượng người tham gia" menuClass="w-72 p-3">
  <div class="space-y-3">
    <!-- Người lớn -->
    <div class="flex items-center justify-between">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Người lớn</div>
        <div class="text-xs text-gray-400">Từ 13 tuổi trở lên</div>
      </div>
      <ol-input-counter [(value)]="adultCount" [min]="0" [max]="20" size="sm" />
    </div>

    <!-- Trẻ em -->
    <div class="flex items-center justify-between">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Trẻ em</div>
        <div class="text-xs text-gray-400">2 - 12 tuổi</div>
      </div>
      <ol-input-counter [(value)]="childCount" [min]="0" [max]="20" size="sm" />
    </div>

    <!-- Nhỏ tuổi -->
    <div class="flex items-center justify-between">
      <div>
        <div class="text-sm font-semibold text-gray-900 dark:text-white">Nhỏ tuổi</div>
        <div class="text-xs text-gray-400">Dưới 2 tuổi</div>
      </div>
      <ol-input-counter [(value)]="infantCount" [min]="0" [max]="10" size="sm" />
    </div>
  </div>
</ol-dropdown>`;

  readonly counterTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, InputCounterComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-counter-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, InputCounterComponent],
  templateUrl: './counter-dropdown-demo.component.html'
})
export class CounterDropdownDemoComponent {
  readonly adultCount = signal<number>(1);
  readonly childCount = signal<number>(4);
  readonly infantCount = signal<number>(0);
}`;

  // 12. With Forms (Date Range Filter using OL-Datepicker)
  readonly withFormsHtml = `<ol-dropdown label="Lọc theo khoảng ngày" menuClass="w-80 p-4">
  <div class="space-y-3">
    <div class="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
      Chọn thời gian
    </div>

    <div>
      <ol-datepicker
        label="Từ ngày"
        [(value)]="filterDateFrom"
        placeholder="Chọn ngày bắt đầu"
        size="sm"
      />
    </div>

    <div>
      <ol-datepicker
        label="Đến ngày"
        [(value)]="filterDateTo"
        placeholder="Chọn ngày kết thúc"
        size="sm"
      />
    </div>

    <div class="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
      ="true">Đặt lại</ol-button>
      <ol-button size="sm" color="brand">Áp dụng</ol-button>
    </div>
  </div>
</ol-dropdown>`;

  readonly withFormsTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, ButtonComponent, DatepickerComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-with-forms-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, ButtonComponent, DatepickerComponent],
  templateUrl: './with-forms-dropdown-demo.component.html'
})
export class WithFormsDropdownDemoComponent {
  readonly filterDateFrom = signal<Date | null>(new Date(2026, 10, 1));
  readonly filterDateTo = signal<Date | null>(new Date(2026, 10, 30));
}`;

  // 13. Text & Illustration (Empty Notification Dropdown)
  readonly illustrationHtml = `<ol-dropdown label="Thông báo hệ thống" menuClass="w-80 p-6 text-center">
  <div class="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center mx-auto mb-3 text-brand-600 dark:text-brand-400">
    <ol-icon name="bell" size="xl" />
  </div>
  <h4 class="text-sm font-bold text-gray-900 dark:text-white mb-1">Chưa có thông báo</h4>
  <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed px-2">
    Bạn đã xem hết tất cả thông báo! Hãy quay lại sau để nhận các cập nhật mới nhất.
  </p>
</ol-dropdown>`;

  readonly illustrationTs = `import { Component } from '@angular/core';
import { DropdownComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-illustration-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, IconComponent],
  templateUrl: './illustration-dropdown-demo.component.html'
})
export class IllustrationDropdownDemoComponent {}`;

  // 14. Grid App Launcher Dropdown
  readonly gridHtml = `<ol-dropdown label="Ứng dụng & Dịch vụ" menuClass="w-72 p-2">
  <div class="grid grid-cols-3 gap-1.5">
    <a href="#account" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="user" size="lg" />
      <span class="text-[11px] font-medium">Tài khoản</span>
    </a>

    <a href="#settings" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="cog" size="lg" />
      <span class="text-[11px] font-medium">Cài đặt</span>
    </a>

    <a href="#inbox" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="mail" size="lg" />
      <span class="text-[11px] font-medium">Hộp thư</span>
    </a>

    <a href="#calendar" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="calendar" size="lg" />
      <span class="text-[11px] font-medium">Lịch thi</span>
    </a>

    <a href="#chat" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 font-semibold transition-colors text-center">
      <ol-icon name="chat-round" size="lg" color="brand" />
      <span class="text-[11px]">Trò chuyện</span>
    </a>

    <a href="#revenue" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="credit-card" size="lg" />
      <span class="text-[11px] font-medium">Doanh thu</span>
    </a>

    <a href="#assignments" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="book-open" size="lg" />
      <span class="text-[11px] font-medium">Bài tập</span>
    </a>

    <a href="#reports" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="chart-pie" size="lg" />
      <span class="text-[11px] font-medium">Báo cáo</span>
    </a>

    <a href="#support" class="p-2.5 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 hover:text-brand-600 transition-colors text-center">
      <ol-icon name="headphones" size="lg" />
      <span class="text-[11px] font-medium">Hỗ trợ</span>
    </a>
  </div>
</ol-dropdown>`;

  readonly gridTs = `import { Component } from '@angular/core';
import { DropdownComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-grid-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, IconComponent],
  templateUrl: './grid-dropdown-demo.component.html'
})
export class GridDropdownDemoComponent {}`;

  // 15. Language Select Dropdown
  readonly languageHtml = `<ol-dropdown label="Ngôn ngữ" menuClass="w-52">
  <ol-dropdown-item icon="globe" label="Tiếng Việt" [selected]="selectedLanguage() === 'vi'" (itemClick)="selectedLanguage.set('vi')" />
  <ol-dropdown-item icon="globe" label="Tiếng Pháp" [selected]="selectedLanguage() === 'fr'" (itemClick)="selectedLanguage.set('fr')" />
  <ol-dropdown-item icon="globe" label="Tiếng Tây Ban Nha" [selected]="selectedLanguage() === 'es'" (itemClick)="selectedLanguage.set('es')" />
  <ol-dropdown-item icon="globe" label="Tiếng Đức" [selected]="selectedLanguage() === 'de'" (itemClick)="selectedLanguage.set('de')" />
  <ol-dropdown-item icon="globe" label="Tiếng Ý" [selected]="selectedLanguage() === 'it'" (itemClick)="selectedLanguage.set('it')" />
  <ol-dropdown-item icon="globe" label="中文 (繁體)" [selected]="selectedLanguage() === 'zh'" (itemClick)="selectedLanguage.set('zh')" />
</ol-dropdown>`;

  readonly languageTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, DropdownItemComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-language-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, DropdownItemComponent],
  templateUrl: './language-dropdown-demo.component.html'
})
export class LanguageDropdownDemoComponent {
  readonly selectedLanguage = signal<string>('de');
}`;

  // 16. Menu with Promo Banner (Rich CTA Dropdown)
  readonly menuPromoHtml = `<ol-dropdown label="Khóa học & Môn học" menuClass="w-80 p-2.5">
  <!-- Promo CTA Top Card -->
  <div class="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40 flex items-center justify-between gap-2.5 mb-2">
    <div class="min-w-0">
      <div class="text-sm font-bold text-gray-900 dark:text-white leading-snug">
        Mở khoá toàn bộ tính năng
      </div>
      <button class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-2xs hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-colors">
        <ol-icon name="rocket" size="xs" />
        <span>Nâng cấp ngay</span>
      </button>
    </div>

    <div class="px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-center shadow-2xs flex flex-col items-center justify-center shrink-0">
      <span class="text-base font-extrabold text-gray-900 dark:text-white leading-tight">$19</span>
      <span class="text-2xs text-gray-500 dark:text-gray-400 mt-0.5">mỗi tháng</span>
    </div>
  </div>

  <!-- Subject List with 3 Action Icon Badges -->
  <div class="space-y-0.5">
    <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2">
        <span class="text-gray-400 font-bold text-xs">#</span>
        <span class="text-xs font-medium text-gray-800 dark:text-gray-200">Toán học</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800"><ol-icon name="eye" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800"><ol-icon name="file-text" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800"><ol-icon name="globe" size="xs" /></button>
      </div>
    </div>

    <div class="border-t border-gray-100 dark:border-gray-800/80"></div>

    <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2">
        <span class="text-gray-900 dark:text-white font-bold text-xs">#</span>
        <span class="text-xs font-bold text-gray-900 dark:text-white">Ngữ văn</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="w-6 h-6 rounded-full bg-white dark:bg-gray-700 shadow-2xs flex items-center justify-center text-gray-700"><ol-icon name="eye" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-white dark:bg-gray-700 shadow-2xs flex items-center justify-center text-gray-700"><ol-icon name="file-text" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-white dark:bg-gray-700 shadow-2xs flex items-center justify-center text-gray-700"><ol-icon name="globe" size="xs" /></button>
      </div>
    </div>

    <div class="border-t border-gray-100 dark:border-gray-800/80"></div>

    <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
      <div class="flex items-center gap-2">
        <span class="text-gray-400 font-bold text-xs">#</span>
        <span class="text-xs font-medium text-gray-800 dark:text-gray-200">Tiếng Anh</span>
      </div>
      <div class="flex items-center gap-1">
        <button class="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800"><ol-icon name="eye" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800"><ol-icon name="file-text" size="xs" /></button>
        <button class="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800"><ol-icon name="globe" size="xs" /></button>
      </div>
    </div>
  </div>

  <button class="w-full mt-2 py-2 px-3 bg-gray-50/80 dark:bg-gray-800/80 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
    <ol-icon name="eye" size="xs" />
    <span>Xem tất cả</span>
  </button>
</ol-dropdown>`;

  readonly menuPromoTs = `import { Component } from '@angular/core';
import { DropdownComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-menu-promo-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, IconComponent],
  templateUrl: './menu-promo-dropdown-demo.component.html'
})
export class MenuPromoDropdownDemoComponent {}`;

  // 17. Form Selects Dropdown using OL-Select
  readonly formSelectsHtml = `<ol-dropdown label="Cấu hình bộ lọc đề thi" menuClass="w-80 p-4">
  <div class="space-y-3">
    <ol-select
      label="Cấp học"
      [options]="levelOptions"
      [(value)]="selectedLevel"
      size="sm"
    />

    <ol-select
      label="Niên khoá"
      [options]="yearOptions"
      [(value)]="selectedYear"
      size="sm"
    />

    <div class="pt-2 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
      ="true">Đặt lại</ol-button>
      <ol-button size="sm" color="brand">Lọc kết quả</ol-button>
    </div>
  </div>
</ol-dropdown>`;

  readonly formSelectsTs = `import { Component, signal } from '@angular/core';
import { DropdownComponent, ButtonComponent, SelectComponent, SelectOption } from '@edmicro/olkit';

@Component({
  selector: 'app-form-selects-dropdown-demo',
  standalone: true,
  imports: [DropdownComponent, ButtonComponent, SelectComponent],
  templateUrl: './form-selects-dropdown-demo.component.html'
})
export class FormSelectsDropdownDemoComponent {
  readonly selectedLevel = signal<string>('thpt');
  readonly selectedYear = signal<string>('2026-2027');

  readonly levelOptions: SelectOption[] = [
    { label: 'Trung học cơ sở', value: 'thcs' },
    { label: 'Trung học phổ thông', value: 'thpt' },
    { label: 'Đại học & Cao đẳng', value: 'daihoc' },
  ];

  readonly yearOptions: SelectOption[] = [
    { label: '2025 - 2026', value: '2025-2026' },
    { label: '2026 - 2027', value: '2026-2027' },
    { label: '2027 - 2028', value: '2027-2028' },
  ];
}`;

  // 18. Ready-to-use Trigger Variants
  readonly triggersHtml = `<div class="flex flex-wrap items-center gap-4 py-2">
  <!-- 1. Solid Button Trigger -->
  <ol-dropdown label="Menu thả">
    <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" />
    <ol-dropdown-item icon="settings" label="Cài đặt tài khoản" />
  </ol-dropdown>

  <!-- 2. Ghost Button (3 Dots) Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="w-10 h-10 inline-flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors cursor-pointer"
    >
      <ol-icon name="dots-vertical" size="sm" />
    </button>
    <ol-dropdown-item icon="pencil" label="Chỉnh sửa" />
    <ol-dropdown-item icon="x" label="Xóa thao tác" [danger]="true" />
  </ol-dropdown>

  <!-- 3. Icon Only Outlined Button Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 shadow-2xs transition-colors cursor-pointer"
    >
      <ol-icon name="menu-dots" size="sm" />
    </button>
    <ol-dropdown-item icon="arrow-right" label="Chia sẻ link" />
    <ol-dropdown-item icon="download" label="Tải xuống tài liệu" />
  </ol-dropdown>

  <!-- 4. User Avatar Only Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/30 rounded-full transition-all"
    >
      <ol-avatar text="MA" size="sm" />
    </button>
    <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" />
    <ol-dropdown-item icon="settings" label="Cài đặt tài khoản" />
    <ol-dropdown-item icon="logout" label="Đăng xuất" [danger]="true" />
  </ol-dropdown>

  <!-- 5. User Avatar & Name Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-xs font-semibold text-gray-900 dark:text-white shadow-2xs transition-colors cursor-pointer"
    >
      <ol-avatar text="MA" size="xs" />
      <span>Nguyễn Minh Anh</span>
      <ol-icon name="chevron-down" size="xs" class="text-gray-400" />
    </button>
    <ol-dropdown-item icon="user" label="Hồ sơ cá nhân" />
    <ol-dropdown-item icon="settings" label="Cài đặt" />
    <ol-dropdown-item icon="logout" label="Đăng xuất" [danger]="true" />
  </ol-dropdown>

  <!-- 6. Date Range Link Trigger -->
  <ol-dropdown>
    <button
      slot="trigger"
      type="button"
      class="inline-flex items-center gap-1.5 text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 text-sm font-semibold hover:underline cursor-pointer"
    >
      <span>31 Th11 - 31 Th12</span>
      <ol-icon name="chevron-down" size="xs" />
    </button>
    <ol-dropdown-item label="Hôm nay" />
    <ol-dropdown-item label="7 ngày qua" />
    <ol-dropdown-item label="30 ngày qua" />
    <ol-dropdown-item label="Tháng này" [selected]="true" />
  </ol-dropdown>
</div>`;

  readonly triggersTs = `import { Component } from '@angular/core';
import {
  DropdownComponent,
  DropdownItemComponent,
  IconComponent,
  AvatarComponent
} from '@edmicro/olkit';

@Component({
  selector: 'app-triggers-dropdown-demo',
  standalone: true,
  imports: [
    DropdownComponent,
    DropdownItemComponent,
    IconComponent,
    AvatarComponent
  ],
  templateUrl: './triggers-dropdown-demo.component.html'
})
export class TriggersDropdownDemoComponent {}`;

  // 19. 4 System States (Ready to use)
  readonly systemStatesHtml = `<div class="grid grid-cols-1 md:grid-cols-4 gap-4 py-2">
  <!-- 1. Có dữ liệu -->
  <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
    <div class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">1 · Có dữ liệu</div>
    <div class="space-y-1">
      <div class="px-3 py-1.5 text-xs rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-gray-800 dark:text-gray-200">Tất cả lớp</div>
      <div class="px-3 py-1.5 text-xs rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-gray-800 dark:text-gray-200">Lớp 12A1</div>
      <div class="px-3 py-1.5 text-xs rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold cursor-pointer">Lớp 11B1</div>
      <div class="px-3 py-1.5 text-xs rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-gray-800 dark:text-gray-200">Lớp 10C3</div>
    </div>
  </div>

  <!-- 2. Đang tải -->
  <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
    <div class="text-xs font-bold text-brand-600 uppercase tracking-wider mb-2">2 · Đang tải (Skeleton)</div>
    <div class="space-y-2.5 animate-pulse py-2">
      <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-3/4"></div>
      <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-full"></div>
      <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-5/6"></div>
      <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-2/3"></div>
    </div>
  </div>

  <!-- 3. Rỗng -->
  <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-center">
    <div class="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">3 · Rỗng (Empty)</div>
    <div class="py-4">
      <ol-icon name="folder" size="lg" class="text-gray-300 mx-auto mb-1" />
      <div class="text-xs font-semibold text-gray-700 dark:text-gray-200">Chưa có dữ liệu</div>
      <div class="text-[11px] text-gray-400">Danh sách hiện đang trống</div>
    </div>
  </div>

  <!-- 4. Không có kết quả -->
  <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-center">
    <div class="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">4 · Không có kết quả</div>
    <div class="py-4">
      <ol-icon name="search" size="lg" class="text-gray-300 mx-auto mb-1" />
      <div class="text-xs font-semibold text-gray-700 dark:text-gray-200">Không tìm thấy kết quả</div>
      <div class="text-[11px] text-gray-400">Thử tìm kiếm với từ khoá khác</div>
    </div>
  </div>
</div>`;

  readonly systemStatesTs = `import { Component } from '@angular/core';
import { IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-system-states-demo',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './system-states-demo.component.html'
})
export class SystemStatesDemoComponent {}`;

  // API Tables
  readonly contextHtml = `<ol-dropdown trigger="context" menuClass="w-56">
  <div trigger class="h-32 border border-dashed rounded-md">Bấm chuột phải vào đây</div>

  <ol-dropdown-item icon="pen" label="Sửa bài tập" />
  <ol-dropdown-item icon="trash" label="Xoá" [danger]="true" />
</ol-dropdown>`;

  readonly dropdownProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'string | null',
      default: 'null',
      description: 'Nhãn văn bản hiển thị trên nút kích hoạt mặc định.',
    },
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description: 'Two-way model điều khiển trạng thái mở hoặc đóng của menu.',
    },
    {
      name: 'placement',
      type: 'DropdownPlacement',
      default: "'bottom-start'",
      description:
        'Vị trí thả menu: "bottom", "top", "left", "right", "bottom-start", "bottom-end", "top-start", "top-end".',
    },
    {
      name: 'trigger',
      type: "'click' | 'hover' | 'context'",
      default: "'click'",
      description:
        'Cách mở menu: click, hover, hoặc context (chuột phải). Kiểu context neo menu vào con trỏ chứ không vào nút, và chuột trái không mở nó.',
    },
    {
      name: 'autoClose',
      type: "boolean | 'inside' | 'outside'",
      default: 'true',
      description: 'Tự động đóng khi nhấn bên ngoài hoặc nhấn vào các item bên trong.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hoá thao tác mở menu thả.',
    },
    {
      name: 'triggerClass',
      type: 'string',
      default: "''",
      description: 'Lớp CSS tuỳ biến cho nút kích hoạt.',
    },
    {
      name: 'menuClass',
      type: 'string',
      default: "''",
      description: 'Lớp CSS tuỳ biến cho khung popup menu (e.g. w-64, w-80, p-0, p-4).',
    },
  ];

  readonly dropdownEvents: DocApiEvent[] = [
    {
      name: 'opened',
      type: 'void',
      description: 'Phát ra khi menu dropdown được mở.',
    },
    {
      name: 'closed',
      type: 'void',
      description: 'Phát ra khi menu dropdown được đóng.',
    },
  ];

  readonly dropdownMethods: DocApiMethod[] = [
    {
      name: 'open()',
      parameters: 'void',
      returnType: 'void',
      description: 'Mở menu thả xuống theo chương trình.',
    },
    {
      name: 'close()',
      parameters: 'void',
      returnType: 'void',
      description: 'Đóng menu thả xuống theo chương trình.',
    },
    {
      name: 'toggle()',
      parameters: 'void',
      returnType: 'void',
      description: 'Chuyển đổi trạng thái đóng/mở của menu.',
    },
  ];

  readonly itemProperties: DocApiProperty[] = [
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Văn bản tiêu đề hiển thị chính của mục menu.',
    },
    {
      name: 'icon',
      type: 'string | null',
      default: 'null',
      description: 'Tên biểu tượng vector hiển thị bên trái.',
    },
    {
      name: 'kbd',
      type: 'string | null',
      default: 'null',
      description: 'Phím tắt bàn phím hiển thị dạng huy hiệu (e.g. ⌘B, ⌘I, ⌘K).',
    },
    {
      name: 'suffixIcon',
      type: 'string | null',
      default: 'null',
      description: 'Tên biểu tượng hiển thị bên phải (e.g. chevron-right cho submenu).',
    },
    {
      name: 'secondaryText',
      type: 'string | null',
      default: 'null',
      description: 'Văn bản phụ hoặc số đếm hiển thị bên phải (e.g. (456)).',
    },
    {
      name: 'selected',
      type: 'boolean',
      default: 'false',
      description: 'Trạng thái mục đang được chọn (highlight màu brand).',
    },
    {
      name: 'danger',
      type: 'boolean',
      default: 'false',
      description: 'Định dạng màu đỏ cảnh báo cho các tác vụ nguy hiểm (Đăng xuất, Xóa).',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hoá thao tác click của mục.',
    },
    {
      name: 'href',
      type: 'string | null',
      default: 'null',
      description: 'Đường dẫn liên kết (chuyển sang thẻ <a> thay vì <button>).',
    },
  ];

  readonly itemEvents: DocApiEvent[] = [
    {
      name: 'itemClick',
      type: 'MouseEvent',
      description: 'Phát ra khi người dùng nhấp vào mục menu.',
    },
  ];
}
