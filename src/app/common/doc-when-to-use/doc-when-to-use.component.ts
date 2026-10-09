import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OlIcon } from '@edmicro/olkit-icons';;

/** Một gợi ý "dùng thay" — trỏ sang component khác trong thư viện. */
export interface DocAlternative {
  /** Chữ hiển thị, ví dụ "Accordion". */
  label: string;
  /** Đường dẫn trang docs, ví dụ "/accordion". */
  route: string;
  /** Vì sao nên dùng cái đó thay vì cái này. */
  reason: string;
}

/**
 * Khối "Khi nào dùng" — trả lời câu hỏi bảng API không trả lời được.
 *
 * Bảng API nói component CÓ GÌ; khối này nói KHI NÀO nên dùng nó, khi nào
 * không, và không thì dùng cái nào thay. Đây là phần khiến trang docs thành tài
 * liệu chứ không chỉ là danh mục thuộc tính.
 *
 * Ba cột cố tình tách rời: gộp "nên" và "không nên" vào một danh sách thì người
 * đọc lướt qua sẽ nhớ nhầm vế.
 */
@Component({
  selector: 'app-doc-when-to-use',
  standalone: true,
  imports: [CommonModule, RouterLink, OlIcon],
  templateUrl: './doc-when-to-use.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocWhenToUseComponent {
  /** Câu tóm tắt một dòng: component này giải quyết việc gì. */
  readonly summary = input<string>('');

  /** Các tình huống NÊN dùng. */
  readonly useWhen = input<string[]>([]);

  /** Các tình huống KHÔNG nên dùng. */
  readonly avoidWhen = input<string[]>([]);

  /** Gợi ý component thay thế cho những tình huống ở trên. */
  readonly alternatives = input<DocAlternative[]>([]);
}
