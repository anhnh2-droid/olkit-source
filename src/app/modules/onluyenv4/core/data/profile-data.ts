import PROFILE from './profile.json';
import type { PackageStatus, ProfileUser, StudyPackage } from '../../shared/models/profile.types';

/**
 * Dữ liệu mẫu trang Hồ sơ cá nhân — đọc `core/data/profile.json`.
 *
 * CHƯA CÓ API: giá trị lấy đúng từ Figma 840-10173. Tên trong Figma là
 * "Nguyễn Minh Anh" — KHÁC demo user học sinh của app ("Nguyễn Nhật Linh"),
 * chưa nối `AuthService`. Mô tả gói "Free School" nguyên văn Figma; 3 gói còn
 * lại là mô tả mẫu viết theo tên gói. Ngày gói ghi cứng dd/mm/yyyy vì là nhãn
 * hiển thị chép từ Figma, không màn nào tính toán trên chúng.
 */
export const PROFILE_USER: ProfileUser = PROFILE.user;

export const STUDY_PACKAGES: StudyPackage[] = PROFILE.packages.map((item) => ({
  ...item,
  status: item.status as PackageStatus,
}));
