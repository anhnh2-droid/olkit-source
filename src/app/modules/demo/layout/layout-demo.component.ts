import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  OlAppNav,
  OlAvatar,
  OlBadge,
  OlButton,
  OlCard,
  OlDropdown,
  OlIcon,
  type AppNavItem,
} from '@edmicro/olkit';
import { NAV_MENUS, ROLE_LABELS, type UserRole } from '../app-nav/app-nav-menus';

/** Một dòng thông báo trong dropdown của thanh trên. */
interface DemoNotification {
  id: string;
  icon: string;
  title: string;
  time: string;
  read: boolean;
}

/**
 * Layout app đầy đủ — menu Ôn Luyện + thanh trên + vùng nội dung.
 *
 * Đây là thứ `ol-app-nav` sinh ra để nằm trong: ba vùng ghép lại thành khung
 * mọi màn nghiệp vụ dùng chung.
 *
 * ## Vì sao `--sidebar-width` là biến CSS
 *
 * Thanh trên và vùng nội dung phải dịch theo bề rộng menu khi thu gọn. Làm
 * bằng class Tailwind thì cần hai nhánh `ml-[270px]` / `ml-[70px]` ở MỌI phần
 * tử liên quan, và hiệu ứng trượt không mượt vì class đổi đột ngột.
 *
 * Một biến CSS trên phần tử gốc: đổi một chỗ, cả layout trượt theo cùng nhịp
 * 200ms với chính menu.
 *
 * ## Chỉ mặt hiển thị
 *
 * Không API, không router thật. Bấm mục menu chỉ đổi `activeId` và tiêu đề
 * vùng nội dung.
 */
@Component({
  selector: 'app-layout-demo',
  standalone: true,
  imports: [RouterLink, OlAppNav, OlButton, OlIcon, OlBadge, OlCard, OlDropdown],
  templateUrl: './layout-demo.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutDemoComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly role = signal<UserRole>('student');
  readonly collapsed = signal<boolean>(false);

  /**
   * Dưới 768px menu TỰ thu gọn.
   *
   * Đo ở 500×812 trước khi sửa: menu vẫn 270px nên nội dung chỉ còn 198px,
   * trang có cuộn ngang và 5 phần tử tràn khỏi mép phải. Thanh kéo cũng ẩn
   * dưới ngưỡng này nên người dùng không có cách nào thu gọn.
   *
   * Dùng `matchMedia` chứ không `window.resize`: nó chỉ phát khi VƯỢT ngưỡng,
   * không phát mỗi pixel kéo chuột.
   *
   * Chỉ ép khi VƯỢT ngưỡng, không ép lại mỗi lần render: người dùng mở rộng
   * menu ở màn hẹp là quyền của họ, không giành tay lái.
   */
  private readonly narrowScreen = window.matchMedia('(max-width: 767px)');

  /**
   * Màn hẹp hay không, dưới dạng signal.
   *
   * `narrowScreen.matches` đọc trực tiếp trong `computed()` thì KHÔNG phản
   * ứng — `MediaQueryList` không phải signal, Angular không biết nó đổi. Phải
   * gương nó ra signal và cập nhật trong trình nghe `change`.
   */
  private readonly isNarrow = signal<boolean>(this.narrowScreen.matches);
  readonly activeId = signal<string>('lop-hoc-so');

  /**
   * Thông báo mẫu — nằm TRONG dropdown của thanh trên.
   *
   * Để `signal` chứ không mảng hằng vì "đánh dấu đã đọc" phải đổi được giá
   * trị; mảng hằng thì nút bấm không có gì để làm.
   */
  readonly notifications = signal<ReadonlyArray<DemoNotification>>([
    {
      id: 'n1',
      icon: 'solar:clipboard-list-bold-duotone',
      title: 'Bài tập Toán 9 — hạn nộp còn 2 ngày',
      time: '10 phút trước',
      read: false,
    },
    {
      id: 'n2',
      icon: 'solar:chat-round-dots-bold-duotone',
      title: 'Cô Lan đã trả lời câu hỏi của bạn',
      time: '1 giờ trước',
      read: false,
    },
    {
      id: 'n3',
      icon: 'solar:medal-ribbon-star-bold-duotone',
      title: 'Bạn đạt 9,0 bài kiểm tra Vật lí',
      time: 'Hôm qua',
      read: true,
    },
  ]);

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.read).length);

  readonly roles: ReadonlyArray<{ value: UserRole; label: string }> = (
    Object.keys(ROLE_LABELS) as UserRole[]
  ).map((value) => ({ value, label: ROLE_LABELS[value] }));

  readonly config = computed(() => NAV_MENUS[this.role()]);

  /** Bề rộng menu — thanh trên và nội dung dịch theo giá trị này. */
  readonly navWidth = computed(() => (this.collapsed() ? '70px' : '270px'));

  /**
   * Lề trái của cột phải = bề rộng menu + khe.
   *
   * Khe 3rem từ `md` trở lên (16px lề menu + 32px chỗ nút thu gọn), 2rem dưới
   * `md` vì nút ẩn ở đó — 32px trống không phục vụ gì trong khi cột nội dung
   * ở 375px chỉ còn 241px.
   */
  readonly columnOffset = computed(() =>
    !this.isNarrow() ? 'calc(var(--sidebar-width) + 3rem)' : 'calc(var(--sidebar-width) + 2rem)',
  );

  /** Nhãn quyền đang chọn — dòng đường dẫn trên thanh trên. */
  readonly roleLabel = computed(() => ROLE_LABELS[this.role()]);

  /** Nhãn của mục đang chọn, để làm tiêu đề trang. */
  readonly activeLabel = computed(() => {
    const all = this.config().groups.flatMap((g) => g.items);
    return all.find((i) => i.id === this.activeId())?.label ?? '';
  });

  /** Thẻ số liệu mẫu — nội dung giả để layout có gì đó mà hiện. */
  readonly stats: ReadonlyArray<{ label: string; value: string; delta: string; icon: string }> = [
    {
      label: 'Lớp đang học',
      value: '6',
      delta: '+2 tuần này',
      icon: 'solar:users-group-rounded-bold-duotone',
    },
    {
      label: 'Bài tập chưa nộp',
      value: '3',
      delta: 'hạn gần nhất 2 ngày',
      icon: 'solar:clipboard-list-bold-duotone',
    },
    {
      label: 'Điểm trung bình',
      value: '8,4',
      delta: '+0,3 so với tháng trước',
      icon: 'solar:chart-2-bold-duotone',
    },
    {
      label: 'Giờ tự học',
      value: '24h',
      delta: 'trong 30 ngày',
      icon: 'solar:lightbulb-bold-duotone',
    },
  ];

  /**
   * Chế độ tối.
   *
   * Bật bằng class `.dark` trên `<html>` — đó là cơ chế của olkit
   * (`@custom-variant dark (&:where(.dark, .dark *))`), không phải
   * `prefers-color-scheme`. Đặt ở `<html>` chứ không `<body>`: `color-scheme`
   * và thanh cuộn đọc từ phần tử gốc.
   *
   * Khởi tạo theo class ĐANG CÓ chứ không theo `prefers-color-scheme`: trang
   * docs bao quanh có nút bật riêng, đọc lại trạng thái thật để hai nút không
   * đá nhau.
   */
  readonly darkMode = signal<boolean>(document.documentElement.classList.contains('dark'));

  constructor() {
    if (this.narrowScreen.matches) this.collapsed.set(true);

    const onChange = (e: MediaQueryListEvent) => {
      this.collapsed.set(e.matches);
      this.isNarrow.set(e.matches);
    };
    this.narrowScreen.addEventListener('change', onChange);
    this.destroyRef.onDestroy(() => this.narrowScreen.removeEventListener('change', onChange));
  }

  setRole(role: UserRole): void {
    this.role.set(role);
    const first = NAV_MENUS[role].groups.find((g) => g.section === 'main')?.items[0];
    this.activeId.set(first?.id ?? '');
  }

  onItemClick(item: AppNavItem): void {
    this.activeId.set(item.id);
  }

  markRead(id: string): void {
    this.notifications.update((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  markAllRead(): void {
    this.notifications.update((list) => list.map((n) => ({ ...n, read: true })));
  }

  toggleDark(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    document.documentElement.classList.toggle('dark', next);
  }
}
