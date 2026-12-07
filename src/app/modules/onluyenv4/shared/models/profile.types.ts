/**
 * Kiểu và hằng của trang Hồ sơ cá nhân — Figma node 840-10173
 * (`docs/pages/profile.md`).
 *
 * Dữ liệu mẫu (học sinh, 4 gói học tập) ở `core/data/profile.json`, đọc qua
 * `core/data/profile-data.ts`. Hàm `profileInitials` ở
 * `shared/utils/profile-format.ts`.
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
