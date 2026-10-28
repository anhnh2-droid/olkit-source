import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'ol-clipboard',
  standalone: true,
  templateUrl: './clipboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlClipboard {
  readonly targetValue = input<string>('');
  readonly copied = signal<boolean>(false);

  /** Bao lâu thì nút quay lại biểu tượng sao chép, tính bằng mili giây. */
  readonly resetAfter = input<number>(2000);

  /**
   * Tên đọc được cho nút. Nhánh "chưa sao chép" chỉ có SVG mang
   * `aria-hidden="true"` nên nút HOÀN TOÀN CÂM với trình đọc màn hình — và đó
   * là trạng thái người dùng thấy đầu tiên (BUG-013 mục 1b).
   */
  readonly ariaLabel = input<string>('Sao chép');

  /** Chuỗi báo đã sao chép. Bản cũ khoá cứng tiếng Anh `Copied!`. */
  readonly copiedText = input<string>('Đã sao chép');

  copy(): void {
    // Trước đây thân hàm rỗng: bấm nút không sao chép gì và nhánh "Copied!"
    // trong template không bao giờ hiện, vì `copied` không ai đặt.
    const text = this.targetValue();
    if (!text) return;

    // `navigator.clipboard` vắng mặt trong ngữ cảnh không bảo mật và trong
    // môi trường test; nuốt lỗi để nút không làm hỏng trang của người dùng.
    void navigator.clipboard
      ?.writeText(text)
      .then(() => this.markCopied())
      .catch(() => {});
  }

  private markCopied(): void {
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), this.resetAfter());
  }
}
