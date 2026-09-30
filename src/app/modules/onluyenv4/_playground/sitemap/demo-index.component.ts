import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlBadge, OlButton, OlCard, OlIcon } from '@edmicro/olkit';

/** Trạng thái dựng của một màn mẫu. */
export type ScreenStatus = 'done' | 'wip' | 'planned';

export interface DemoScreen {
  /** Tên màn, hiện trên thẻ. */
  name: string;
  /** Một dòng tả màn này làm gì. */
  description: string;
  /** Đường dẫn trong khu demo. Để rỗng nếu chưa dựng. */
  path: string;
  status: ScreenStatus;
  /** Tên icon theo `OlIconService`. */
  icon: string;
}

export interface DemoModule {
  /** Tên module, gom các màn cùng nghiệp vụ. */
  name: string;
  description: string;
  screens: DemoScreen[];
}

/**
 * Mục lục các màn mẫu, gom theo module.
 *
 * Danh sách nằm ở MỘT chỗ: thêm màn mới chỉ sửa mảng này, không phải sửa
 * template. Màn chưa dựng vẫn liệt kê với `status: 'planned'` để dev thấy
 * đường đi, và để bản thân danh sách làm khung cho lượt sau.
 */
@Component({
  selector: 'app-demo-index',
  standalone: true,
  imports: [RouterLink, OlCard, OlBadge, OlButton, OlIcon],
  templateUrl: './demo-index.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoIndexComponent {
  readonly modules: DemoModule[] = [
    {
      name: 'Xác thực',
      description: 'Đăng nhập, đăng ký, quên mật khẩu — cổng vào hệ thống.',
      screens: [
        {
          name: 'Đăng nhập SSO',
          description:
            'Cổng xác thực tập trung: chọn loại tài khoản, tên đăng nhập, mật khẩu, và 5 lối đăng nhập ngoài.',
          path: '/onluyenv4/login',
          status: 'done',
          icon: 'login-3',
        },
        {
          name: 'Quên mật khẩu',
          description: 'Nhập số điện thoại hoặc email, nhận mã xác thực, đặt lại mật khẩu.',
          path: '',
          status: 'planned',
          icon: 'lock-password',
        },
      ],
    },
    {
      name: 'Khung giao diện',
      description: 'Thanh điều hướng, thanh trên — bộ khung mọi màn dùng chung.',
      screens: [
        {
          name: 'Trang chủ trong khung app',
          description:
            'Khung ba vùng có router: menu trái, thanh trên, navbar đáy trên di động. Bên trong là trang chủ học sinh với năm khối dữ liệu.',
          path: '/onluyenv4',
          status: 'done',
          icon: 'lucide:layout-dashboard',
        },
        {
          name: 'Menu điều hướng',
          description:
            'Sáu biến thể Figma (3 quyền × 2 trạng thái) dựng bằng một component, dữ liệu truyền từ ngoài.',
          path: '/onluyenv4/_playground/app-nav',
          status: 'done',
          icon: 'lucide:layout-panel-left',
        },
      ],
    },
    {
      name: 'Tự học',
      description: 'Học sinh tự luyện đề, tự kiểm tra ngoài bài giáo viên giao.',
      screens: [
        {
          name: 'Kiểm tra — danh sách đề',
          description:
            'Đề thi sát cấu trúc theo môn: lọc tỉnh, nhóm đề, trạng thái, tìm không dấu; xem dạng lưới hoặc bảng.',
          path: '/onluyenv4/tu-hoc/kiem-tra',
          status: 'done',
          icon: 'solar:clipboard-list-bold-duotone',
        },
        {
          name: 'Kiểm tra — làm bài',
          description:
            'Đồng hồ đếm ngược theo giờ máy chủ, lưới số câu, đánh dấu, báo lỗi; chỉ nộp sau 2/3 thời gian.',
          path: '/onluyenv4/tu-hoc/kiem-tra/lam-bai/TOANTHPT-0',
          status: 'done',
          icon: 'solar:document-text-bold-duotone',
        },
      ],
    },
    {
      name: 'Quản lý trường',
      description: 'Màn nghiệp vụ của giáo viên và nhà trường.',
      screens: [
        {
          name: 'Danh sách lớp',
          description: 'Bảng lớp học có lọc, phân trang, thao tác hàng loạt.',
          path: '',
          status: 'planned',
          icon: 'users-group-rounded',
        },
        {
          name: 'Hồ sơ học sinh',
          description: 'Thông tin cá nhân, lớp đang học, kết quả gần nhất.',
          path: '',
          status: 'planned',
          icon: 'user-id',
        },
      ],
    },
    {
      name: 'Học liệu',
      description: 'Đề thi, bài giảng, ngân hàng câu hỏi.',
      screens: [
        {
          name: 'Danh sách đề thi',
          description: 'Lưới đề thi kèm bộ lọc theo môn, khối, trạng thái.',
          path: '',
          status: 'planned',
          icon: 'document',
        },
      ],
    },
  ];

  /** Đếm để hiện ở đầu trang — suy từ dữ liệu, không viết cứng. */
  readonly stats = computed(() => {
    const all = this.modules.flatMap((m) => m.screens);
    return {
      total: all.length,
      done: all.filter((s) => s.status === 'done').length,
      modules: this.modules.length,
    };
  });

  /** Nhãn tiếng Việt cho từng trạng thái. */
  readonly statusLabel: Record<ScreenStatus, string> = {
    done: 'Đã dựng',
    wip: 'Đang làm',
    planned: 'Dự kiến',
  };

  /**
   * Màu huy hiệu theo trạng thái.
   *
   * `BadgeTheme` nhận `'success' | 'warning' | 'gray'` — dùng tên theme của
   * design system, không ghim mã màu.
   */
  readonly statusTheme: Record<ScreenStatus, 'success' | 'warning' | 'gray'> = {
    done: 'success',
    wip: 'warning',
    planned: 'gray',
  };
}
