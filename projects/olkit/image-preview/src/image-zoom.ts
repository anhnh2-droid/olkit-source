/**
 * Toán phóng/kéo ảnh — hàm thuần, không đụng DOM, để test chính xác từng px.
 *
 * Ảnh vẽ bằng `transform: translate(x, y) scale(s)`, gốc biến đổi ở TÂM ảnh.
 * Một điểm `p` của ảnh (tính từ tâm, đơn vị px lúc chưa phóng) hiện ra ở
 * `q = t + s·p` so với tâm khung. Phóng quanh điểm `q` (chỗ bấm / con trỏ /
 * giữa hai ngón) nghĩa là giữ `q` đứng yên: `p = (q − t) / s`, `t' = q − s'·p`.
 */
export interface ZoomState {
  scale: number;
  x: number;
  y: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const ZOOM_STEP = 1.5;
export const IDENTITY: ZoomState = { scale: 1, x: 0, y: 0 };

export const clampScale = (s: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s));

/**
 * Giới hạn kéo: mép ảnh phóng to không được rời mép khung ảnh gốc — kéo quá là
 * lộ nền trống. Ở `scale = 1` thì không kéo được.
 */
export function clampOffset(state: ZoomState, width: number, height: number): ZoomState {
  const maxX = ((state.scale - 1) * width) / 2;
  const maxY = ((state.scale - 1) * height) / 2;
  const clamp = (v: number, m: number) => Math.min(m, Math.max(-m, v)) || 0;
  return { scale: state.scale, x: clamp(state.x, maxX), y: clamp(state.y, maxY) };
}

/** Phóng tới `nextScale`, giữ điểm `(qx, qy)` (tính từ tâm khung) đứng yên. */
export function zoomAt(
  state: ZoomState,
  nextScale: number,
  qx: number,
  qy: number,
  width: number,
  height: number,
): ZoomState {
  const scale = clampScale(nextScale);
  const px = (qx - state.x) / state.scale;
  const py = (qy - state.y) / state.scale;
  return clampOffset({ scale, x: qx - scale * px, y: qy - scale * py }, width, height);
}

/** Kéo thêm một đoạn `(dx, dy)`, trong giới hạn. */
export function panBy(state: ZoomState, dx: number, dy: number, width: number, height: number) {
  return clampOffset({ ...state, x: state.x + dx, y: state.y + dy }, width, height);
}
