/**
 * Phiên bản app Ôn Luyện v4 hiện trên menu tài khoản ("Có gì mới · v…").
 *
 * Mỗi lần thay đổi module: thêm mục ĐẦU vào `core/data/changelog.json` và nâng
 * số này cho khớp — `core/data/changelog-data.spec.ts` đỏ nếu lệch. Tách khỏi
 * JSON để không phải tải cả nhật ký (~100 KB, có danh sách file) chỉ để hiện
 * một con số.
 *
 * Semver: thêm chức năng → tăng số giữa; chỉ sửa lỗi / chỉnh nhỏ → tăng số cuối.
 */
export const APP_VERSION = '0.12.2';
