import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@edmicro/olkit';

/** Một gợi ý "dùng thay" — trỏ sang component khác trong thư viện. */
export interface DungThay {
  /** Chữ hiển thị, ví dụ "Accordion". */
  ten: string;
  /** Đường dẫn trang docs, ví dụ "/accordion". */
  duong: string;
  /** Vì sao nên dùng cái đó thay vì cái này. */
  vi: string;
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
  selector: 'app-doc-khi-nao-dung',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './doc-khi-nao-dung.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocKhiNaoDungComponent {
  /** Câu tóm tắt một dòng: component này giải quyết việc gì. */
  readonly tomTat = input<string>('');

  /** Các tình huống NÊN dùng. */
  readonly nenDung = input<string[]>([]);

  /** Các tình huống KHÔNG nên dùng. */
  readonly khongNen = input<string[]>([]);

  /** Gợi ý component thay thế cho những tình huống ở trên. */
  readonly dungThay = input<DungThay[]>([]);
}
