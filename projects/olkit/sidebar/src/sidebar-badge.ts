/**
 * Badge trong sidebar: tròn 20px không viền, số từ hai chữ số thì giãn thành
 * viên thuốc. Dùng chung cho `ol-sidebar-item` và `ol-sidebar-submenu`.
 *
 * Gắn lên HOST `ol-badge` kèm `size="xs" shape="pill" [bordered]="false"`.
 * Thẻ `<span>` bên trong mới mang kích thước, và không có input nào chạm tới
 * nó nên phải với vào bằng `[&>span]:`. Selector đó đạt (0,1,1), thắng `h-4`
 * / `min-w-0` (0,1,0) của chính badge bất kể thứ tự luật.
 */
export const SIDEBAR_BADGE_CLASS =
  '[&>span]:h-5 [&>span]:min-w-5 [&>span]:px-1 [&>span]:justify-center';
