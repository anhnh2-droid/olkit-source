/**
 * Dữ liệu mẫu của trang Hồ sơ cá nhân — Figma node 840-10173
 * (`docs/pages/profile.md`).
 *
 * CHƯA CÓ API: mọi giá trị dưới đây là dữ liệu mẫu lấy đúng từ bản Figma.
 * Tên trong Figma là "Nguyễn Minh Anh" — KHÁC demo user hiện có của app
 * (`DEMO_USERS` học sinh là "Nguyễn Nhật Linh"). Chưa nối `AuthService`;
 * khi có API thật thì thay `PROFILE_USER`/`STUDY_PACKAGES` bằng dữ liệu
 * từ API và xoá file này khỏi diện mẫu.
 */

/** Người dùng hiển thị trên trang Hồ sơ. */
export interface ProfileUser {
  /** Tên hiển thị. */
  name: string;
  /** Lớp hiện tại, vd. "Lớp 12". */
  classLabel: string;
  /** Số điện thoại, vd. "0912 345 678". */
  phone: string;
  /** Ngày sinh dạng dd/mm/yyyy, vd. "15/03/2008". */
  birthdate: string;
  /** Ảnh đại diện (data URL sau khi upload) — `null` = ô chữ cái. */
  avatarUrl: string | null;
}

/** Trạng thái gói học tập — Figma chỉ có "Đăng ký". */
export type PackageStatus = 'registered';

/** Một gói học tập của học sinh. */
export interface StudyPackage {
  id: string;
  name: string;
  status: PackageStatus;
  /** Ngày đăng kí, dd/mm/yyyy. */
  registeredDate: string;
  /** Ngày hết hạn, dd/mm/yyyy. */
  expiryDate: string;
  /** Dòng mở đầu của mô tả trong modal chi tiết gói. */
  descriptionHeadline: string;
  /** Các gạch đầu dòng của mô tả. */
  descriptionBullets: string[];
  /**
   * Dạng gói — Figma để TRỐNG ô này nên giữ `''` (modal hiển thị "—").
   * Có dữ liệu thật thì điền vào đây.
   */
  kind: string;
}

/** Học sinh mẫu theo đúng Figma. */
export const PROFILE_USER: ProfileUser = {
  name: 'Nguyễn Minh Anh',
  classLabel: 'Lớp 12',
  phone: '0912 345 678',
  birthdate: '15/03/2008',
  avatarUrl: null,
};

/**
 * 4 gói học tập theo đúng Figma (tên + ngày). Mô tả của "Free School" lấy
 * nguyên văn từ Figma; mô tả 3 gói còn lại là DỮ LIỆU MẪU viết theo tên gói
 * (chưa có trong Figma) — thay bằng mô tả thật khi có API.
 */
export const STUDY_PACKAGES: StudyPackage[] = [
  {
    id: 'free-school',
    name: 'Free School',
    status: 'registered',
    registeredDate: '24/08/2026',
    expiryDate: '24/08/2027',
    descriptionHeadline: 'Dùng thử 60 ngày đầy đủ tính năng:',
    descriptionBullets: [
      'Làm được nhiệm vụ của thầy/cô giao.',
      'Làm được Bài tập/Kiểm tra của thầy cô giao.',
      'Làm được Bài thi của trường/Phòng/Sở tổ chức.',
      'Sử dụng tính năng tự học',
    ],
    kind: '',
  },
  {
    id: 'ielts-school',
    name: 'IELTS - School',
    status: 'registered',
    registeredDate: '10/06/2026',
    expiryDate: '10/06/2027',
    descriptionHeadline: 'Luyện thi IELTS theo lộ trình của trường:',
    descriptionBullets: [
      'Bài giảng và bài tập theo từng kỹ năng Nghe, Nói, Đọc, Viết.',
      'Đề thi thử bám sát cấu trúc đề thi thật.',
      'Chấm điểm và chữa chi tiết sau mỗi bài kiểm tra.',
    ],
    kind: '',
  },
  {
    id: 'online-class',
    name: 'Gói truy cập tính năng Lớp học trực tuyến',
    status: 'registered',
    registeredDate: '28/09/2026',
    expiryDate: '28/09/2027',
    descriptionHeadline: 'Mở toàn bộ tính năng của lớp học trực tuyến:',
    descriptionBullets: [
      'Tham gia lớp học trực tuyến của thầy/cô.',
      'Nộp bài tập và bài kiểm tra trong lớp.',
      'Theo dõi tiến độ học tập của lớp.',
    ],
    kind: '',
  },
  {
    id: 'school-full',
    name: 'Trường học - Đầy đủ tính năng',
    status: 'registered',
    registeredDate: '29/12/2025',
    expiryDate: '30/12/2026',
    descriptionHeadline: 'Gói đầy đủ tính năng dành cho học sinh của trường:',
    descriptionBullets: [
      'Sử dụng tính năng tự học không giới hạn.',
      'Làm bài kiểm tra và bài thi của trường tổ chức.',
      'Tham gia lớp học trực tuyến.',
    ],
    kind: '',
  },
];

/** Nhãn trạng thái gói hiển thị trên thẻ. */
export const PACKAGE_STATUS_LABEL: Record<PackageStatus, string> = {
  registered: 'Đăng ký',
};

/** Các lớp chọn được trong pop-up "Đổi lớp học" — Lớp 1–12 rồi Mầm non 1–5 tuổi. */
export const CLASS_OPTIONS: readonly string[] = [
  'Lớp 1',
  'Lớp 2',
  'Lớp 3',
  'Lớp 4',
  'Lớp 5',
  'Lớp 6',
  'Lớp 7',
  'Lớp 8',
  'Lớp 9',
  'Lớp 10',
  'Lớp 11',
  'Lớp 12',
  'Mầm non 1 tuổi',
  'Mầm non 2 tuổi',
  'Mầm non 3 tuổi',
  'Mầm non 4 tuổi',
  'Mầm non 5 tuổi',
];

/** Ảnh đại diện tối đa 1MB (theo ghi chú trong Figma). */
export const MAX_AVATAR_BYTES = 1_000_000;

/** Chữ cái hiển thị trong ô avatar — chữ đầu của tên. */
export function profileInitials(name: string): string {
  const first = name.trim().charAt(0);
  return first ? first.toUpperCase() : '?';
}
