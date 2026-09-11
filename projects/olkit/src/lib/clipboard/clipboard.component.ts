import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'ol-clipboard',
  standalone: true,
  templateUrl: './clipboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipboardComponent {
  readonly targetValue = input<string>('');
  readonly copied = signal<boolean>(false);

  /** Bao lâu thì nút quay lại biểu tượng sao chép, tính bằng mili giây. */
  readonly resetAfter = input<number>(2000);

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
