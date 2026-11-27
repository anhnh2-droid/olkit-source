/**
 * Cú vẫy tay — mascot màn kết quả tổng quan SC05 (route `result`).
 *
 * Port từ file `cu-vay-tay_-_Copy_-_Copy.html` user gửi 2026-11-26: canvas
 * animation 873×792 — cú xanh vẫy cánh trái (có vạch chuyển động), mắt to
 * long lanh, mỏ cam, bụng xanh nhạt, nền trang #EEF5FF.
 *
 * Dữ liệu `OWL` (path/màu/tỉ lệ) giữ NGUYÊN VĂN từ file. Logic vẽ giữ
 * nguyên pipeline của file: thứ tự vẽ (mỏ/miệng trên mắt), lò xo mặt/thân,
 * chớp mắt, đồng tử lang thang, các tiết mục vẫy styles/dance/point/hum,
 * bóng đổ dưới chân.
 *
 * ĐÃ LƯỢC (không cần trên màn kết quả, không có tương tác chuột):
 * - Tương tác: hover/click, lắc chuột → chóng mặt, high-five, ta-da, pháo hoa,
 *   tim/nốt nhạc/tia trang trí, bọt ống nghiệm, bong bóng thoại.
 * - `drawBackground`: file tô gradient nền (#F5F9FF→#DCE9FD) trừ khi
 *   `?bg=transparent`; ở đây canvas LUÔN trong suốt (chỉ `clearRect`) để
 *   lộ gradient trời + mây/sóng của màn SC05 phía sau.
 * - Kích thước: canvas CSS 210×200 (khớp stage mascot cũ); owl fit theo hộp
 *   nội dung x∈[0,878], y∈[0,814] (kể cả bóng đổ), giữ tỉ lệ, không méo —
 *   NHƯNG chừa thêm 18 đơn vị OWL phía trên cho hop/thở (fix cụt tai
 *   2026-11-26: đỉnh tai ở y=0 OWL, lề trên cũ 1px không đủ cho cú nhún lên
 *   tới ~17 đơn vị OWL khi vẫy).
 * - Reduced-motion: vẽ 1 frame tĩnh (cánh ở vị trí nghỉ, mắt mở, đồng tử
 *   giữa), không chạy vòng lặp — khớp luật reduced-motion của màn.
 */

/** Meta tuỳ chọn ở phần tử path thứ 4 (file gốc: `pv`/`sg`/`tw`/`st`/`sw`/`op`/`cap`). */
export interface OwlPathMeta {
  pv?: [number, number];
  sg?: number;
  tw?: number;
  st?: string;
  sw?: number;
  op?: number;
  cap?: CanvasLineCap;
}

/** Một path: [layer, fill, d, meta?]. */
export type OwlPath = [string, string, string, OwlPathMeta?];

/** Dữ liệu cú gốc (file `cu-vay-tay_-_Copy_-_Copy.html`). */
export interface OwlData {
  name: string;
  w: number;
  h: number;
  kind: string;
  eyes: { L: [number, number]; R: [number, number] };
  pupilMax: number;
  pupilScale: { L: number; R: number } | null;
  blinkSides: string[];
  wing: { pivot: [number, number]; amp: number; speed: number };
  cfg: {
    mouth: [number, number];
    beak: [number, number];
    headTop: number;
    tip: [number, number];
    smileEyes: { L: [number, number]; R: [number, number] };
    point: { a: number; look: { x: number; y: number } };
  };
  paths: OwlPath[];
}
// Dữ liệu cú gốc — giữ NGUYÊN VĂN từ file `cu-vay-tay_-_Copy_-_Copy.html`
// user gửi 2026-11-26 (path/màu/tỉ lệ). Chỉ đổi tên khai báo; không sửa số liệu.
const OWL: OwlData = {"name":"cu-vay-tay","w":873,"h":792,"kind":"wave","eyes":{"L":[375,267],"R":[603,358]},"pupilMax":30,"pupilScale":null,"blinkSides":["L","R"],"wing":{"pivot":[300,455],"amp":0.09,"speed":1},"cfg":{"mouth":[460,364],"beak":[460,326],"headTop":30,"tip":[120,200],"smileEyes":{"L":[386,290],"R":[577,360]},"point":{"a":-0.45,"look":{"x":-0.9,"y":-0.35}}},"paths":[["fl","#2F6BE0","M318.48 675.889C318.48 675.889 271.26 694.509 276.03 717.469C280.8 740.429 298.98 739.559 298.98 739.559C298.98 739.559 320.21 775.559 365.68 755.189C411.15 734.819 407.68 693.259 407.68 693.259L318.48 675.889Z"],
["fr","#2F6BE0","M465.59 701.209C465.59 701.209 456.11 785.209 537.38 791.059C537.38 791.059 546.86 791.509 548.22 784.739C548.22 784.739 567.22 796.029 584.34 775.259C601.46 754.489 579.34 721.519 572.6 709.329L545.74 668.609L463.74 701.609"],
["fl","#3E79E6","M361.1 742.819C355.194 735.828 348.826 729.24 342.04 723.099C335.628 717.211 328.712 711.897 321.37 707.219C310.695 700.715 298.769 696.531 286.37 694.939C279.21 701.429 274.16 709.149 275.88 717.439C280.64 740.439 298.83 739.529 298.83 739.529C298.83 739.529 320.05 775.479 365.53 755.119C366.86 754.519 368.14 753.909 369.4 753.269C366.74 749.682 363.974 746.199 361.1 742.819Z"],
["fr","#3E79E6","M558.91 735.399C541.84 737.479 524.28 738.639 508.49 746.079C498.633 750.694 490.171 757.832 483.96 766.769C494.65 779.549 511.45 789.649 537.78 791.549C537.78 791.549 547.26 792.009 548.61 785.229C548.61 785.229 567.61 796.519 584.73 775.749C595.11 763.179 591.12 746.159 584.84 731.969C576.22 733.209 567.577 734.353 558.91 735.399Z"],
["fr","#2F6BE0","M544.72 790.179C544.72 790.179 545.43 776.469 541.15 770.819C536.87 765.169 557.23 781.819 558.09 788.099C554.77 787.809 551.548 786.828 548.63 785.219C548.63 785.219 549.07 788.609 544.72 790.179Z"],
["fl","#2F6BE0","M293.67 738.819C293.67 738.819 301.05 734.939 303.18 731.289C303.18 731.289 300.29 740.719 301.18 742.849C300.35 741.779 299.58 740.669 298.86 739.529C297.104 739.562 295.353 739.322 293.67 738.819Z"],
["w","#498BF5","M223.51 295.189L179.01 206.189C179.01 206.189 149.85 169.359 119.16 196.969C88.47 224.579 105.35 269.859 105.35 269.859C105.35 269.859 75.4302 245.299 60.8502 273.689C46.2702 302.079 60.0801 370.369 90.7701 391.859C90.7701 391.859 50.11 388.779 88.47 443.269C126.83 497.759 202.03 552.269 265.71 536.139C329.39 520.009 334 434.069 334 434.069L223.51 295.189Z"],
["w","#3F7EF1","M204.33 311.479C204.33 311.479 130.18 405.839 259.33 527.169L304.27 455.269L204.33 311.479Z"],
["b","#5E9FFA","M710.35 466.959C584.73 410.369 502.7 427.279 437.02 411.749C313.4 382.509 288.82 448.469 288.82 448.469C179.23 649.239 361.61 711.629 361.61 711.629C559.79 768.149 697.34 593.699 729.21 548.259C727.18 548.409 710.35 466.959 710.35 466.959Z"],
["k","#3F81EF","M393.09 113.339C393.09 113.339 364.69 62.6994 343.98 65.7694C323.27 68.8394 346.28 127.149 346.28 127.149L393.09 113.339Z",{"pv":[365,125]}],
["k","#5392F8","M543.47 98.7593C543.47 98.7593 428.38 -48.5607 360.09 16.6593C360.09 16.6593 337.84 55.7892 383.88 108.739L543.47 98.7593Z",{"pv":[450,105]}],
["k","#2D69E7","M791.31 327.389C791.31 327.389 842.72 315.109 837.31 286.729C837.31 286.729 826.56 264.469 780.53 275.219C734.5 285.969 791.31 327.389 791.31 327.389Z"],
["b","#5E9FFA","M764.49 501.379C803.14 495.999 776.8 460.689 776.8 460.689C886.36 235.759 613.49 100.799 613.49 100.799C337.7 -10.7007 236 245.529 236 245.529C209 250.869 218.18 275.399 218.17 275.419C158.99 343.419 290.17 448.989 290.17 448.989C290.17 448.989 396.07 528.639 727.41 548.989L730.57 548.769C735.23 542.129 737.64 538.239 737.64 538.239C768.78 528.949 764.49 501.379 764.49 501.379Z"],
["k","#5292F6","M641.69 130.219C641.69 130.219 690.79 150.219 736.07 156.309C781.35 162.399 878.01 165.509 872.65 224.609C867.29 283.709 772.14 316.689 758.33 274.479C744.52 232.269 687 146.349 641.69 130.219Z"],
["c","#84A9FB","M643.941 492.486C648.582 479.799 636.096 463.571 616.054 456.241C596.013 448.911 576.004 453.254 571.364 465.94C566.723 478.627 579.209 494.854 599.25 502.185C619.292 509.515 639.301 505.173 643.941 492.486Z"],
["b","#C5DBFB","M322 528.259C322 528.259 311.17 499.359 297.17 502.979C297.17 502.979 249.76 525.099 267.37 620.829C267.37 620.829 294.47 698.939 383.86 716.089C383.86 716.089 541.43 754.019 560.86 648.369C560.86 648.369 574.86 568.019 527.47 543.609C527.47 543.609 517.55 546.329 510.31 552.199C503.07 558.069 466.97 577.479 424.97 552.639C424.97 552.639 386.14 560.319 384.8 557.639C383.46 554.959 355.9 527.839 350.03 527.839C344.16 527.839 322 528.259 322 528.259Z"],
["c","#84A9FB","M318.139 370.735C324.471 358.014 315.391 340.627 297.858 331.9C280.326 323.174 260.98 326.414 254.648 339.135C248.316 351.857 257.397 369.244 274.929 377.97C292.462 386.696 311.807 383.457 318.139 370.735Z"],
["b","#4F8FF4","M575.31 563.949C575.31 563.949 629.49 484.029 760.88 550.389C760.88 550.389 817.32 580.189 787.07 629.849C787.07 629.849 763.14 662.849 716.18 636.629C716.18 636.629 736.95 668.239 712.57 685.849C688.19 703.459 652.04 693.079 625.88 675.009C625.88 675.009 626.33 695.779 612.31 697.589C598.29 699.399 526.54 658.309 575.31 563.949Z"],
["f","#3F7EF1","M391.91 136.679C391.91 136.679 427.72 132.589 439.48 139.749C451.24 146.909 457.13 145.379 458.4 139.229C459.67 133.079 439.22 110.869 409.3 120.569C379.38 130.269 391.91 136.679 391.91 136.679Z"],
["eL","#FCFDFD","M479.3 259.349C479.3 323.819 415.96 390.569 366.08 372.569C300.83 348.989 267.08 345.839 270.17 277.439C273.17 213.039 320.48 162.659 374.73 160.309C434.17 157.709 479.3 194.889 479.3 259.349Z"],
["eR","#FEFDFD","M713.57 348.969C720.5 413.669 676.87 463.229 616.09 463.229C555.31 463.229 494.52 423.579 492.81 358.589C491.39 304.589 548.93 252.979 604.22 253.929C665 255.009 708.06 297.649 713.57 348.969Z"],
["f","#3F7EF1","M654.31 223.129C654.31 223.129 642.31 221.129 651.76 210.609C651.76 210.609 683.76 199.359 704.45 241.299C704.45 241.299 711.11 266.109 694.99 251.789C695 251.769 672.22 230.799 654.31 223.129Z"],
["bk","#FDCD65","M477.89 326.679C477.89 326.679 514.58 358.369 502.49 397.119C502.49 397.119 483.67 448.119 440.78 431.299C440.78 431.299 408.7 415.959 424.55 360.919C424.55 360.919 412.03 354.589 423.28 340.409C423.28 340.439 439.12 317.089 477.89 326.679Z"],
["m","#DB523E","M428.77 362.479C428.77 362.479 463.87 382.629 500.51 388.959C500.51 388.959 482.81 439.109 444.68 428.089C444.69 428.089 411.12 413.889 428.77 362.479Z"],
["bk","#FDFCFC","M453.989 338.216C459.127 337.431 462.965 334.661 462.563 332.03C462.161 329.398 457.67 327.901 452.533 328.687C447.396 329.472 443.557 332.242 443.959 334.873C444.361 337.505 448.852 339.001 453.989 338.216Z"],
["pR","#29357A","M633.822 381.928C646.908 348.416 632.264 311.389 601.114 299.225C569.964 287.061 534.103 304.367 521.017 337.879C507.932 371.39 522.576 408.417 553.726 420.581C584.876 432.745 620.736 415.439 633.822 381.928Z"],
["pR","#FDFCFC","M623.131 349.492C628.859 345.246 628.389 334.905 622.08 326.396C615.772 317.886 606.015 314.43 600.287 318.676C594.559 322.922 595.03 333.263 601.338 341.772C607.646 350.282 617.404 353.738 623.131 349.492Z"],
["pL","#29357A","M434.827 318.616C454.101 287.951 448.027 249.456 421.262 232.633C394.497 215.811 357.175 227.032 337.902 257.697C318.629 288.362 324.702 326.858 351.467 343.681C378.232 360.503 415.554 349.281 434.827 318.616Z"],
["pL","#FDFCFC","M431.233 281.143C438.285 278.844 441.649 269.762 438.747 260.856C435.845 251.95 427.775 246.594 420.723 248.892C413.671 251.19 410.307 260.273 413.209 269.179C416.111 278.084 424.181 283.441 431.233 281.143Z"],
["pR","#3E4894","M524.54 394.699C531.016 406.516 541.43 415.688 553.97 420.619C572.31 427.789 592.28 424.729 608.29 414.159C575.21 389.359 542.34 391.039 524.54 394.699Z"],
["pL","#3E4894","M408.53 343.519C382.53 324.129 353.92 326.609 337.35 330.579C341.15 335.761 345.901 340.173 351.35 343.579C368.56 354.459 390.18 353.659 408.53 343.519Z"],
["pL","#FCFDFD","M363.77 266.539L364.56 275.539C364.713 277.289 365.228 278.987 366.073 280.526C366.919 282.065 368.076 283.412 369.47 284.479L376.65 289.989L367.65 290.789C365.901 290.942 364.202 291.457 362.663 292.302C361.124 293.148 359.778 294.305 358.71 295.699L353.2 302.859L352.4 293.859C352.255 292.099 351.743 290.39 350.897 288.84C350.051 287.29 348.891 285.934 347.49 284.859L340.32 279.349L349.32 278.559C351.079 278.41 352.787 277.896 354.337 277.051C355.886 276.206 357.243 275.047 358.32 273.649L363.77 266.539Z",{"tw":1}],
["pR","#FCFDFD","M548.7 341.789L549.5 350.789C549.654 352.536 550.167 354.232 551.009 355.771C551.851 357.31 553.002 358.657 554.39 359.729L561.56 365.239L552.56 366.029C550.811 366.184 549.113 366.7 547.574 367.546C546.036 368.391 544.689 369.546 543.62 370.939L538.11 378.119L537.31 369.119C537.164 367.359 536.652 365.65 535.807 364.1C534.961 362.55 533.801 361.194 532.4 360.119L525.22 354.609L534.22 353.809C535.969 353.658 537.667 353.145 539.206 352.301C540.746 351.457 542.092 350.302 543.16 348.909L548.7 341.789Z",{"tw":1}],
["m","#FC9180","M424 395.399C426.35 420.399 444.8 428.209 444.8 428.209C462.69 433.379 476.07 425.079 485.25 414.819C466.3 385.889 437.31 390.999 424 395.399Z"],
["s","#417EF4","M158.31 11.3793C158.31 11.3793 178.21 5.99935 182.6 26.9093C186.99 47.8194 193.07 86.9793 193.07 86.9793C193.07 86.9793 195.07 99.4593 184.3 101.829C173.53 104.199 168.43 88.3293 168.43 88.3293L149.2 35.0093C149.2 35.0093 141.43 20.1593 158.31 11.3793Z"],
["s","#417EF4","M46.3004 82.4793C46.3004 82.4793 60.3902 67.4193 75.1402 82.8993C89.8902 98.3793 115.64 128.479 115.64 128.479C115.64 128.479 123.93 138.029 115.99 145.689C108.05 153.349 95.4002 142.559 95.4002 142.559L51.0003 107.339C51.0003 107.339 36.5704 98.8293 46.3004 82.4793Z"],
["s","#417EF4","M0 197.999C0 197.999 1.00004 180.179 19.79 183.209C38.58 186.239 72.8501 193.899 72.8501 193.899C72.8501 193.899 83.8501 196.269 81.6101 207.039C79.3701 217.809 64.51 217.119 64.51 217.119L20.25 217.239C20.25 217.239 1.38 219.939 0 197.999Z"]]};

// ---------- tiện ích (file gốc) ----------
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const pick = <T>(arr: readonly T[]): T => arr[(Math.random() * arr.length) | 0];
const mixColor = (a: readonly number[], b: readonly number[], t: number): string =>
  `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;

interface Spring {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
const spring = (): Spring => ({ x: 0, y: 0, vx: 0, vy: 0 });
function stepSpring(sp: Spring, tx: number, ty: number, k: number, damp: number): void {
  sp.vx = (sp.vx + (tx - sp.x) * k) * damp;
  sp.vy = (sp.vy + (ty - sp.y) * k) * damp;
  sp.x += sp.vx;
  sp.y += sp.vy;
}
function pathCenter(d: string): [number, number] {
  const n = d.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]);
    x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]);
    y1 = Math.max(y1, n[i + 1]);
  }
  return [(x0 + x1) / 2, (y0 + y1) / 2];
}

/**
 * Góc vẫy cánh theo pha (file gốc: `waveAngle`) — pha 0..2.2: vẫy 1.2s rồi
 * nghỉ 1s. `boost > 1.2` → biên độ ×1.6. Export để unit test assert animation
 * chạy (góc cánh thay đổi giữa 2 pha).
 */
export function waveAngle(
  phase: number,
  boost: number,
): { a: number; bob: number; on: number } {
  const u = phase % 2.2;
  if (u > 1.2) return { a: 0, bob: 0, on: 0 };
  const ph = (u / 1.2) * Math.PI * 4;
  const amp = OWL.wing.amp * (boost > 1.2 ? 1.6 : 1);
  return { a: Math.sin(ph) * amp, bob: Math.abs(Math.sin(ph)) * 6, on: Math.sin((u / 1.2) * Math.PI) };
}

interface OwlItem {
  layer: string;
  fill: string;
  stroke?: string;
  sw?: number;
  op?: number;
  cap?: CanvasLineCap;
  pivot?: [number, number];
  sign: number;
  tw?: number;
  p: Path2D;
  c: [number, number] | null;
  i: number;
}

/**
 * Fit cú vào canvas (đơn vị CSS px) — pure, test được bằng jsdom.
 *
 * Hộp tĩnh của cú là x∈[0,878], y∈[0,814] (kể cả bóng đổ; đỉnh tai trái —
 * điểm cao nhất của hình — nằm đúng y=0 OWL, đo bằng Bezier extrema trên
 * dữ liệu OWL gốc). Nhưng animation đẩy toàn bộ cú LÊN TRÊN: hop khi vẫy
 * `lift = −wave.bob` tới −10 đơn vị OWL, thở co dọc quanh chân tới −5.5
 * đơn vị ở đỉnh tai, mặt nghiêng `faceXf(−0.4)` tới −1.6 đơn vị — tổng
 * ≈ −17.4 đơn vị (≈ −4.1px ở scale cũ) trong khi lề trên cũ chỉ có 1px
 * (`L.y = 1`) → đỉnh tai bị cắt phẳng ở mép canvas (cụt tai, 2026-11-26).
 * File gốc không gặp vì canvas full-viewport, cú chỉ chiếm ≤56% chiều cao.
 *
 * Fit theo envelope động: chừa HEAD đơn vị OWL phía trên cho hop/thở/mặt,
 * đảm bảo ở mọi pha: đỉnh tai ≥ TOP_MIN px và bóng đổ ≤ cssH − BOT_MIN px.
 */
export interface OwlFit {
  /** Tỉ lệ fit (OWL → CSS px). */
  s: number;
  /** Gốc trái-trên của hộp cú (873×792) trong canvas, CSS px. */
  x: number;
  y: number;
}
export function owlFit(cssW: number, cssH: number): OwlFit {
  const HEAD = 18; // đơn vị OWL chừa trên cho hop (10) + thở (5.5) + mặt (1.6)
  const TOP_MIN = 3; // px: đỉnh tai không bao giờ chạm mép trên
  const BOT_MIN = 1; // px: bóng đổ không chạm mép dưới
  const s = Math.min(cssW / 878, (cssH - TOP_MIN - BOT_MIN) / (814 + HEAD));
  return { s, x: (cssW - OWL.w * s) / 2, y: TOP_MIN + HEAD * s };
}

interface WaveAct {
  name: string;
  start: number;
  dur: number;
  style?: string;
}

/** Màu má ửng (file gốc: BLUSH_FROM/BLUSH_TO). */
const BLUSH_FROM = [0x84, 0xa9, 0xfb];
const BLUSH_TO = [0xff, 0x96, 0xae];

/** Vẽ cú vẫy tay lên một `<canvas>` (trong suốt, 210×200 CSS). */
export class WavingOwl {
  private readonly canvas: HTMLCanvasElement;
  private readonly reduced: boolean;
  private ctx: CanvasRenderingContext2D | null = null;
  private items: OwlItem[] = [];
  private drawOrder: OwlItem[] = [];
  private firstBeak: OwlItem | null = null;
  private white: { L: Path2D; R: Path2D } | null = null;
  private face: [number, number] = [0, 0];
  private dpr = 1;
  /** Khung vẽ: `s` tỉ lệ, `x`/`y` gốc trái-trên của hộp cú (873×792). */
  private L = { x: 0, y: 0, s: 1 };
  private raf = 0;
  private last = 0;
  private simAcc = 0;
  private simLast = 0;
  private onScreen = true;
  private observer: IntersectionObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private destroyed = false;

  /** Trạng thái (file gốc: `st`) — chỉ giữ các trường bản rút gọn dùng tới. */
  private st = {
    face: spring(),
    body: spring(),
    tilt: spring(),
    sq: spring(),
    feet: spring(),
    hum: spring(),
    lift: spring(),
    lean: spring(),
    bubble: spring(),
    pupil: { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } },
    held: { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } },
    idle: { x: 0, y: 0, next: 0 },
    nextBlink: 0,
    blinkStart: -1,
    blinkQueue: 0,
    wavePhase: 0,
    waveBoost: 1,
    act: null as WaveAct | null,
    nextAct: 0,
    lastAct: null as string | null,
    styleN: 0,
    humming: false,
    humBlink: -1e9,
    nextHumBlink: 0,
    smile: 0,
    /** Không tương tác nên luôn ở giá trị nghỉ. */
    earPop: -1e9,
    wideStart: -1e9,
    jy: 0,
    jv: 0,
    blush: 0,
  };

  constructor(canvas: HTMLCanvasElement, opts: { reducedMotion?: boolean } = {}) {
    this.canvas = canvas;
    this.reduced = !!opts.reducedMotion;
  }

  /** Bắt đầu vẽ. Không có context 2d (jsdom trong unit test) thì không làm gì. */
  start(): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.buildItems();
    const now = performance.now();
    this.st.nextBlink = now + rand(1500, 4500);
    this.st.nextAct = now + 2000;
    this.resize();
    if (this.reduced) {
      // Frame tĩnh: KHÔNG observe resize — ResizeObserver luôn bắn 1 lần
      // ngay sau observe(), callback gọi resize() → gán lại canvas.width →
      // XOÁ bitmap vừa vẽ, mà ở chế độ tĩnh không có vòng lặp vẽ lại.
      this.drawStaticFrame();
      return;
    }
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas);
    }
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver((es) => {
        this.onScreen = es[0].isIntersecting;
      });
      this.observer.observe(this.canvas);
    }
    this.last = now;
    this.simLast = now;
    const frame = (t: number): void => {
      if (this.destroyed) return;
      this.tick(t);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  /** Vẽ 1 frame tĩnh (reduced-motion): cánh nghỉ, mắt mở, đồng tử giữa. */
  drawStaticFrame(): void {
    const ctx = this.ctx;
    if (!ctx || !this.white) return;
    this.resize();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.canvas.clientWidth || 210, this.canvas.clientHeight || 200);
    this.drawOwl(performance.now());
  }

  /** Dừng vòng lặp + ngắt observer (gọi trong `ngOnDestroy`). */
  destroy(): void {
    this.destroyed = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.observer?.disconnect();
    this.resizeObserver?.disconnect();
    this.observer = null;
    this.resizeObserver = null;
  }

  /**
   * Fit hộp nội dung (kể cả bóng đổ) + headroom cho hop/thở vào canvas,
   * giữ tỉ lệ — xem `owlFit` (đỉnh tai ở y=0 OWL, animation đẩy cú lên tới
   * ~17 đơn vị OWL; fit hộp tĩnh sát mép sẽ cụt tai).
   */
  private resize(): void {
    if (!this.ctx) return;
    const cssW = this.canvas.clientWidth || 210;
    const cssH = this.canvas.clientHeight || 200;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.L = owlFit(cssW, cssH);
  }

  /** Dựng `items` + thứ tự vẽ từ `OWL.paths` (file gốc). */
  private buildItems(): void {
    const o = OWL;
    this.items = o.paths.map(([layer, fill, d, x], i) => {
      const meta = x ?? {};
      return {
        layer,
        fill,
        stroke: meta.st,
        sw: meta.sw,
        op: meta.op,
        cap: meta.cap,
        pivot: meta.pv,
        sign: meta.sg ?? 1,
        tw: meta.tw,
        p: new Path2D(d),
        c: ['s', 'c', 'chk'].includes(layer) || meta.tw ? pathCenter(d) : null,
        i,
      };
    });
    // Mỏ + miệng luôn nằm TRÊN mắt (con ngươi không bao giờ che mỏ).
    const beakLayers = ['bk', 'm'];
    const eyeEnd = Math.max(
      ...this.items.filter((it) => ['pL', 'pR'].includes(it.layer)).map((it) => it.i),
    );
    const front = this.items.filter((it) => beakLayers.includes(it.layer) && it.i < eyeEnd);
    this.drawOrder = [];
    for (const it of this.items) {
      if (front.includes(it)) continue;
      this.drawOrder.push(it);
      if (it.i === eyeEnd) this.drawOrder.push(...front);
    }
    this.firstBeak = front[0] ?? null;
    this.white = {
      L: this.items.find((it) => it.layer === 'eL')!.p,
      R: this.items.find((it) => it.layer === 'eR')!.p,
    };
    this.face = [(o.eyes.L[0] + o.eyes.R[0]) / 2, (o.eyes.L[1] + o.eyes.R[1]) / 2];
  }

  /** Một khung: clear (trong suốt) → cập nhật bước cố định 60Hz → vẽ. */
  private tick(now: number): void {
    if (!this.onScreen) {
      this.last = now;
      return;
    }
    const dtMs = clamp(now - this.last, 4, 50);
    const dt = dtMs / 16.67;
    this.last = now;
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.canvas.clientWidth || 210, this.canvas.clientHeight || 200);
    // Cập nhật theo bước cố định 60Hz (file gốc) → giống nhau trên màn
    // 60/120/144Hz, không giật khi tụt khung.
    this.simAcc = Math.min(this.simAcc + (now - this.simLast), 250);
    this.simLast = now;
    for (let n = 0; this.simAcc >= 16.67 && n < 15; n++) {
      this.simAcc -= 16.67;
      this.update(now - this.simAcc, 1);
    }
    this.drawOwl(now);
  }

  /** Chớp mắt (file gốc: `triggerBlink`/`blinkAmount`). */
  private triggerBlink(now: number, times = 1): void {
    if (!OWL.blinkSides.length) return;
    if (this.st.blinkStart < 0) this.st.blinkStart = now;
    this.st.blinkQueue = Math.max(this.st.blinkQueue, times - 1);
  }

  private blinkAmount(now: number): number {
    const st = this.st;
    if (!OWL.blinkSides.length) return 0;
    if (st.blinkStart < 0 && now >= st.nextBlink) st.blinkStart = now;
    if (st.blinkStart < 0) return 0;
    const t = (now - st.blinkStart) / 160;
    if (t >= 1) {
      st.blinkStart = -1;
      if (st.blinkQueue > 0) {
        st.blinkQueue--;
        st.nextBlink = now + 90;
      } else {
        st.nextBlink = now + (Math.random() < 0.2 ? 140 : rand(2200, 6200));
      }
      return 0;
    }
    return Math.max(0, Math.sin(Math.PI * t));
  }

  /** Cập nhật: đồng tử lang thang + lò xo mặt/thân + tiết mục vẫy. */
  private update(now: number, dt: number): void {
    const st = this.st;
    if (now > st.idle.next) {
      if (Math.random() < 0.3) {
        st.idle.x = 0;
        st.idle.y = 0;
      } else {
        const a = rand(0, Math.PI * 2);
        const m = rand(0.35, 0.9);
        st.idle.x = Math.cos(a) * m;
        st.idle.y = Math.sin(a) * m * 0.6;
      }
      st.idle.next = now + rand(700, 1800);
    }
    const v = { x: st.idle.x, y: st.idle.y };
    for (const side of ['L', 'R'] as const) {
      const p = st.pupil[side];
      const h = st.held[side];
      const max = OWL.pupilMax * (OWL.pupilScale?.[side] ?? 1);
      const jump = Math.hypot(v.x - h.x, v.y - h.y);
      if (jump > 0.07) {
        if (jump > 0.6 && side === 'L' && Math.random() < 0.35) this.triggerBlink(now);
        h.x = v.x;
        h.y = v.y;
      }
      p.x = lerp(p.x, h.x * max, 0.32);
      p.y = lerp(p.y, h.y * max * 0.85, 0.32);
    }
    stepSpring(st.face, v.x, v.y, 0.06, 0.78);
    stepSpring(st.body, v.x, v.y, 0.022, 0.86);
    stepSpring(st.tilt, 0, 0, 0.05, 0.8);
    stepSpring(st.sq, 0, 0, 0.2, 0.74);
    this.updateWave(now, dt);
  }

  /** Tiết mục vẫy (file gốc: `updateWave` — chỉ các tiết mục không cần chuột). */
  private updateWave(now: number, dt: number): void {
    const st = this.st;
    if (this.reduced) return;
    const a = st.act;
    if (a && now - a.start > a.dur) {
      // Không có chuột: các tiết mục nối nhau nhanh để luôn thấy chuyển động.
      if (['styles', 'dance', 'point', 'hum'].includes(a.name)) {
        st.nextAct = now + rand(1500, 2500);
      }
      st.act = null;
    }
    const humming = !!st.act && st.act.name === 'hum';
    if (st.humming && !humming) this.triggerBlink(now, 2);
    st.humming = humming;
    if (humming && now > st.nextHumBlink) {
      st.humBlink = now;
      st.nextHumBlink = now + (Math.random() < 0.3 ? 320 : rand(1400, 2600));
    }
    stepSpring(st.hum, humming ? 1 : 0, 0, 0.05, 0.8);
    if (!st.act && !humming && now > st.nextAct) {
      const pool = ['styles', 'dance', 'point', 'hum'];
      let name = pick(pool);
      if (name === st.lastAct) name = pick(pool);
      if (!st.lastAct) name = 'styles'; // Tiết mục đầu tiên: vẫy tay rõ ràng.
      st.lastAct = name;
      st.act = { name, start: now, dur: 1200 };
      if (name === 'styles') {
        st.act.style = st.styleN ? pick(['queen', 'cheer', 'rainbow']) : 'cheer';
        st.styleN = 1;
      }
      if (name === 'hum') st.nextHumBlink = now + 300;
    }
    const act = st.act ? st.act.name : null;
    stepSpring(st.feet, act === 'dance' ? 1 : 0, 0, 0.1, 0.7);
    stepSpring(st.lift, 0, 0, 0.07, 0.7);
    st.waveBoost = lerp(st.waveBoost, 1, 0.05);
    st.wavePhase += (dt / 60) * st.waveBoost * 1.3;
    stepSpring(st.bubble, 0, 0, 0.12, 0.7);
  }

  /** Chuyển động cánh theo tiết mục (file gốc: `waveMotion`). */
  private waveMotion(now: number): { a: number; bob: number; on: number; rot: number } {
    const t = now / 1000;
    const act = this.st.act ? this.st.act.name : null;
    const base = waveAngle(this.st.wavePhase, this.st.waveBoost);
    let a = base.a;
    let bob = base.bob;
    let on = base.on;
    let rot = 0;
    if (act === 'dance') {
      a = Math.sin(t * 9) * 0.12;
      rot = Math.sin(t * 4.6) * 0.03;
      bob = Math.abs(Math.sin(t * 9.2)) * 8;
      on = 0.5;
    } else if (act === 'point') {
      const s = this.st.act!;
      const k = Math.min(1, (now - s.start) / 300, (s.start + s.dur - now) / 300);
      a = (OWL.cfg.point.a + Math.max(0, Math.sin(t * 9)) * 0.06) * Math.max(0, k);
      on = 0;
      bob = 0;
    } else if (act === 'styles') {
      const sty = this.st.act!.style ?? null;
      if (sty === 'queen') {
        a = Math.sin(t * 3.2) * 0.05;
        on = 0;
        bob = 0;
        rot = -0.02;
      } else if (sty === 'cheer') {
        a = Math.sin(t * 15) * 0.13;
        bob = Math.abs(Math.sin(t * 7.5)) * 10;
        on = 1;
      } else {
        // rainbow
        a = Math.sin(t * 3.6) * 0.33;
        on = 0.3;
        bob = 0;
      }
    } else if (this.st.hum.x > 0.05) {
      const h = clamp(this.st.hum.x, 0, 1);
      a = lerp(a, Math.sin(t * 1.2) * 0.03, h);
      rot = Math.sin(t * 1.6) * 0.025 * h;
      bob *= 1 - h;
      on *= 1 - h;
    }
    return { a, bob, on, rot };
  }

  /** Vẽ cú (file gốc: `drawOwl` — giữ nguyên pipeline, bỏ nhánh tương tác). */
  private drawOwl(now: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const o = OWL;
    const s = this.L.s;
    const st = this.st;
    const f = st.face;
    const b = st.body;
    const t = now / 1000;
    const breathe = this.reduced ? 0 : Math.sin(t * 1.1);
    const blink = this.blinkAmount(now);
    const hbT = (now - st.humBlink) / 200;
    st.smile = hbT >= 0 && hbT < 1 ? clamp(Math.sin(Math.PI * hbT) * 1.8, 0, 1) : 0;
    // Miệng cười tươi theo nhịp chớp mắt: mở nhanh, giữ lâu hơn mắt một chút.
    const mouthK = hbT >= 0 && hbT < 1.8 ? clamp(Math.sin((Math.PI * hbT) / 1.8) * 1.5, 0, 1) : 0;
    const [fcx, fcy] = this.face;
    const wide = 1 + 0.13 * Math.exp(-(now - st.wideStart) / 260);
    const wave =
      o.kind === 'wave' && !this.reduced
        ? this.waveMotion(now)
        : { a: 0, bob: 0, on: 0, rot: 0 };
    const lift = st.jy - wave.bob + st.lift.x;

    // Bóng đổ.
    const hk = clamp(1 + (st.jy + st.lift.x) / 600, 0.45, 1);
    const shW = 0.34 * o.w;
    const shX = o.w / 2;
    ctx.save();
    ctx.fillStyle = `rgba(41, 53, 122, ${0.1 * hk})`;
    ctx.beginPath();
    ctx.ellipse(
      this.L.x + (shX + b.x * 10) * s,
      this.L.y + (o.h + 4) * s,
      shW * s * (1 - breathe * 0.02) * hk,
      18 * s * hk,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(this.L.x, this.L.y);
    ctx.scale(s, s);
    const px = o.w / 2;
    ctx.translate(px, o.h + lift);
    ctx.transform(1, 0, -b.x * 0.045, 1, 0, 0);
    ctx.rotate(b.x * 0.012 + st.tilt.x * 0.3 + (wave.rot || 0));
    const lean = 1 + 0.04 * st.lean.x;
    // Chỉ cho dẹt rõ khi chạm đất, hạn chế kéo dài thân.
    const sq = clamp(st.sq.x, -0.14, 0.03);
    ctx.scale(
      (1 - breathe * 0.005) * (1 - sq * 0.7) * lean,
      (1 + breathe * 0.007) * (1 + sq) * lean,
    );
    ctx.translate(-px, -o.h);

    const faceXf = (depth: number): void => {
      ctx.translate(f.x * 18 * depth, f.y * 5 * depth * (f.y < 0 ? 0.5 : 1));
      ctx.translate(fcx, fcy);
      ctx.rotate(st.tilt.x);
      if (depth > 0) ctx.scale(1 - Math.abs(f.x) * 0.045 * depth, 1);
      ctx.translate(-fcx, -fcy);
    };
    const eyeXf = (side: 'L' | 'R'): void => {
      faceXf(1);
      const [ex, ey] = o.eyes[side];
      const far = side === 'R' ? Math.max(0, f.x) : Math.max(0, -f.x);
      const bl = o.blinkSides.includes(side) ? blink : 0;
      ctx.translate(ex, ey);
      ctx.scale((1 - far * 0.1) * wide, (1 - 0.92 * bl) * wide);
      ctx.translate(-ex, -ey);
    };
    const rotAt = (x: number, y: number, a: number): void => {
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.translate(-x, -y);
    };
    const scaleAt = (x: number, y: number, k: number): void => {
      ctx.translate(x, y);
      ctx.scale(k, k);
      ctx.translate(-x, -y);
    };

    // Mắt cười cong (chỉ trong khoảnh khắc chớp mắt) — vẽ TRƯỚC mỏ.
    const drawSmileEyes = (): void => {
      if (o.kind === 'wave' && st.smile > 0.01) {
        const eyeTilt = Math.atan2(
          o.eyes.R[1] - o.eyes.L[1],
          o.eyes.R[0] - o.eyes.L[0],
        );
        for (const side of ['L', 'R'] as const) {
          const [ex, ey] = o.cfg.smileEyes[side];
          ctx.save();
          eyeXf(side);
          ctx.clip(this.white![side]);
          ctx.globalAlpha = st.smile;
          ctx.translate(ex + st.pupil[side].x, ey + st.pupil[side].y);
          ctx.rotate(eyeTilt);
          ctx.strokeStyle = '#29357A';
          ctx.lineWidth = 16;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 26, 46, Math.PI + 0.62, Math.PI * 2 - 0.62);
          ctx.stroke();
          ctx.restore();
        }
      }
    };

    const paint = (it: OwlItem): void => {
      if (it.op != null) ctx.globalAlpha *= it.op;
      if (it.fill) ctx.fill(it.p);
      if (it.stroke) {
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = it.sw || 1;
        ctx.lineCap = it.cap || 'round';
        ctx.lineJoin = 'round';
        ctx.stroke(it.p);
      }
    };

    for (const it of this.drawOrder) {
      if (it === this.firstBeak) drawSmileEyes();
      ctx.fillStyle = it.fill || 'transparent';
      ctx.save();
      switch (it.layer) {
        case 'b':
          break;
        case 'fl':
        case 'fr': {
          const ph = Math.sin(t * 11);
          ctx.translate(
            0,
            -(it.layer === 'fl' ? Math.max(0, ph) : Math.max(0, -ph)) *
              14 *
              clamp(st.feet.x, 0, 1),
          );
          break;
        }
        case 'k':
          faceXf(-0.4);
          if (it.pivot && o.kind === 'wave') {
            // Túm lông dựng lên khi vui — earPop luôn -1e9 ở đây (không tương tác).
            const dE = now - st.earPop;
            const e = dE >= 0 ? Math.exp(-dE / 380) * Math.min(1, dE / 90) : 0;
            ctx.translate(it.pivot[0], it.pivot[1]);
            ctx.scale(1 + 0.05 * e, 1 + 0.22 * e);
            ctx.translate(-it.pivot[0], -it.pivot[1]);
          }
          break;
        case 'f':
          faceXf(1);
          break;
        case 'bk': {
          // Mỏ: hé rộng theo miệng cười.
          faceXf(1);
          const [bx, by] = o.cfg.beak;
          ctx.translate(bx, by);
          ctx.scale(1 + 0.05 * mouthK, 1 + 0.1 * mouthK);
          ctx.translate(-bx, -by);
          break;
        }
        case 'c': {
          faceXf(1);
          ctx.translate(0, -9 * mouthK);
          scaleAt(it.c![0], it.c![1], 1 + 0.2 * st.blush + 0.08 * mouthK);
          ctx.fillStyle = mixColor(BLUSH_FROM, BLUSH_TO, Math.max(st.blush, 0.55 * mouthK));
          break;
        }
        case 'm': {
          faceXf(1);
          const talk = clamp(st.bubble.x, 0, 1);
          const [mx, my] = o.cfg.mouth;
          ctx.translate(mx, my);
          ctx.scale(
            1 + 0.08 * mouthK,
            (1 + talk * 0.22 * Math.sin(t * 17)) * (1 + 0.3 * mouthK),
          );
          ctx.translate(-mx, -my);
          break;
        }
        case 'w': {
          const [wx, wy] = it.pivot ?? o.wing.pivot;
          rotAt(wx, wy, wave.a);
          break;
        }
        case 's': {
          // Tia lấp lánh: sáng theo nhịp vẫy.
          const [cx, cy] = it.c!;
          const k = 0.8 + 0.3 * wave.on;
          const alpha = 0.25 + 0.75 * wave.on;
          ctx.globalAlpha = alpha;
          scaleAt(cx, cy, k);
          break;
        }
        case 'eL':
        case 'eR':
          eyeXf(it.layer[1] as 'L' | 'R');
          break;
        case 'pL':
        case 'pR': {
          const side = it.layer[1] as 'L' | 'R';
          const p = st.pupil[side];
          eyeXf(side);
          ctx.clip(this.white![side]);
          ctx.translate(p.x, p.y);
          if (o.kind === 'wave') ctx.globalAlpha *= 1 - st.smile;
          if (it.tw) {
            // Ngôi sao trong mắt lấp lánh.
            const dE = now - st.earPop;
            scaleAt(
              it.c![0],
              it.c![1],
              1 + (dE >= 0 ? 0.4 * Math.exp(-dE / 450) : 0) + 0.1 * Math.sin(t * 4 + it.i),
            );
          }
          break;
        }
      }
      paint(it);
      ctx.restore();
    }
    ctx.restore();
  }
}
