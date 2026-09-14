#!/usr/bin/env node
/**
 * Phép đo toàn bộ docs app — mục 9 bản rà soát.
 *
 * Đây KHÔNG phải script tự chạy: nó in ra đoạn JS để dán vào `evaluate_script`
 * của Chrome DevTools MCP (dự án chưa cài Playwright, và thêm dependency phải
 * hỏi trước). Giữ lại để lần sau đo cùng một cách, cùng một tiêu chí.
 *
 * Đo gì, và vì sao đo thế:
 *
 *   tràn ngang    `html.scrollWidth - html.clientWidth`. Phải đo ở `html`, KHÔNG
 *                 phải `body`: phần tử `absolute` thoát khỏi khung cuộn kéo giãn
 *                 `<html>` mà `body.scrollWidth` vẫn đúng (ca `.sr-only`).
 *   cắt chữ       `textOverflow === 'ellipsis'` **và** `scrollWidth > clientWidth`.
 *                 Chỉ đếm class `truncate` ĐANG cắt thật, không đếm class có mặt.
 *   icon ma       `ol-icon` đang HIỆN mà không có `<svg>`, hoặc svg rộng 0.
 *                 Phải lọc `offsetParent !== null` — dropdown/modal đóng cho ra
 *                 dương tính giả.
 *   ảnh hỏng      `img.complete && naturalWidth === 0`.
 *   khối trắng    chế độ tối: phần tử rộng > 100px còn `rgb(255,255,255)`.
 *                 Phải CHỜ transition ≥ 700ms mới đọc màu.
 *
 * Mọi lượt đo phải in `location.port`, `location.pathname` và chốt chặn theme
 * (`text-heading` = #101828 ở sáng, #FFFFFF ở tối) — `npm start` im lặng nhảy
 * cổng, và docs app có thể đang ở theme khác.
 *
 * Kết quả lượt đo 2026-09-14 (cổng 4219) nằm trong
 * `documents/bugs/BAO-CAO-RA-SOAT-2026-09-14.md`.
 */

const DO_MOT_TRANG = `
(() => {
  const de = document.documentElement;
  let cat = 0;
  for (const e of document.querySelectorAll('*')) {
    if (getComputedStyle(e).textOverflow !== 'ellipsis') continue;
    if (e.scrollWidth > e.clientWidth + 1) cat++;
  }
  const ics = [...document.querySelectorAll('ol-icon')].filter(i => i.offsetParent !== null);
  const ma = ics.filter(i => {
    const s = i.querySelector('svg');
    return !s || s.getBoundingClientRect().width === 0;
  }).length;
  const trang = [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 100 && r.height > 10 &&
           getComputedStyle(e).backgroundColor === 'rgb(255, 255, 255)';
  }).length;
  return {
    duong: location.pathname,
    tran: de.scrollWidth - de.clientWidth,
    cat,
    icon: (ics.length - ma) + '/' + ics.length,
    iconMa: ma,
    imgHong: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length,
    khoiTrang: trang,
  };
})()
`;

console.log('Dán đoạn dưới vào evaluate_script, chạy cho từng tổ hợp');
console.log('(1440 / 768 / 390) x (sáng / tối):');
console.log(DO_MOT_TRANG);
console.log('\nĐối chứng dương BẮT BUỘC trong cùng lượt đo:');
console.log("  chèn <div style='width:900px;height:4px'> -> `tran` phải > 0");
console.log('  chốt chặn theme: text-heading = #101828 (sáng) / #FFFFFF (tối)');
