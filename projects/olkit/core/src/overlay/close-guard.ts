/** Hỏi trước khi đóng một lớp phủ. `false`: ở lại. */
export type OlBeforeClose = () => boolean | Promise<boolean>;

/**
 * Đường đóng do NGƯỜI DÙNG bấm (Esc, nền, ✕) của `ol-drawer` và `ol-modal`:
 * hỏi `beforeClose` rồi mới đóng. Đóng bằng mã không đi qua đây, nếu không nơi
 * lưu xong rồi đóng lại bị hỏi "bỏ thay đổi?".
 */
export class OlCloseGuard {
  /** Đang chờ trả lời: nhấn Esc liên tiếp không mở hai hộp hỏi. */
  private asking = false;

  request(beforeClose: OlBeforeClose | null, close: () => void): void {
    if (!beforeClose) return close();
    if (this.asking) return;
    const answer = beforeClose();
    if (typeof answer === 'boolean') {
      if (answer) close();
      return;
    }
    this.asking = true;
    void answer
      .finally(() => (this.asking = false))
      .then((ok) => {
        if (ok) close();
      });
  }
}
