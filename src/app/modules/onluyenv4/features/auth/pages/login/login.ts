import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OlAlert } from '@edmicro/olkit/alert';
import { OlButton } from '@edmicro/olkit/button';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';

/** Trạng thái của form, để dev xem đủ ba ca mà không cần API. */
export type LoginState = 'idle' | 'loading' | 'error';

/**
 * Màn đăng nhập SSO Ôn Luyện — dựng lại bằng component olkit.
 *
 * CHỈ MẶT HIỂN THỊ, không ghép API. Bấm "Đăng nhập" chỉ chuyển trạng thái để
 * dev thấy luồng: `idle` → `loading` → `error`.
 *
 * ## Vì sao ghim nền xanh thay vì dùng token
 *
 * Bản gốc (`id.onluyen.io/v3/signin`) có nền xanh đậm phủ toàn màn. Đo trên
 * Chrome: thẻ giữa màn `rgba(88,130,193,0.3)` bo 20px rộng 480px.
 *
 * Hai màu nền này KHÔNG có trong thang token olkit, nên khai làm biến cục bộ
 * trong template chứ không thêm vào `primitives.css` — chúng thuộc về màn này,
 * không phải về design system.
 *
 * Nhưng RUỘT thì dùng token: đo bản gốc thấy ô nhập `#e3eaff` và chữ `#2b4182`
 * trùng đúng `--color-brand-100` và `--color-brand-700` đã có sẵn. Nên bám bản
 * gốc và theo design system không mâu thuẫn nhau ở phần này.
 *
 * ## Hệ quả: trang này KHÔNG đổi theo chế độ tối
 *
 * Nền ghim cứng nên `.dark` không đổi được nó. Đây là chủ ý — màn đăng nhập
 * thật cũng vậy. Chữ và ô nhập đã đo tương phản trên đúng nền xanh đó.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, OlInput, OlSelect, OlCheckbox, OlButton, OlAlert, OlIcon],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  // ── Dữ liệu form ────────────────────────────────────────────────────
  readonly accountType = signal<string>('student');
  readonly username = signal<string>('');
  readonly password = signal<string>('');
  readonly rememberMe = signal<boolean>(true);

  /** Hai loại tài khoản, đúng bản gốc. */
  readonly accountTypes: SelectOption[] = [
    { label: 'Học sinh', value: 'student' },
    { label: 'Giáo viên', value: 'teacher' },
  ];

  // ── Trạng thái hiển thị ─────────────────────────────────────────────
  readonly state = signal<LoginState>('idle');

  /**
   * Hiện mật khẩu dạng chữ.
   *
   * `ol-input` KHÔNG có nút hiện/ẩn sẵn — `type` chỉ là một `input<string>`
   * truyền thẳng xuống thẻ `<input>`. Dựng bằng slot `[rightIcon]` có sẵn
   * trong `input.component.html`, không sửa thư viện.
   */
  readonly passwordVisible = signal<boolean>(false);

  readonly passwordType = computed(() => (this.passwordVisible() ? 'text' : 'password'));

  readonly isLoading = computed(() => this.state() === 'loading');
  readonly hasError = computed(() => this.state() === 'error');

  /** Cả hai ô cùng đỏ khi sai thông tin — bản gốc không chỉ ra ô nào sai. */
  readonly fieldState = computed<'default' | 'error'>(() =>
    this.hasError() ? 'error' : 'default',
  );

  /** Tên dịch vụ đang xin đăng nhập, bản gốc lấy từ `client_Id`. */
  readonly serviceName = 'Digital School (Quản lý Nhà trường & Giáo viên)';

  /** Năm hiện tại cho dòng bản quyền — không viết cứng để khỏi lạc hậu. */
  readonly currentYear = new Date().getFullYear();

  /**
   * Lối đăng nhập ngoài, đúng năm mục của bản gốc.
   *
   * CẢ NĂM dùng chữ viết tắt, không dùng icon. Bản gốc vẽ bằng ảnh huy hiệu
   * riêng — thư viện không có logo thương hiệu nào.
   *
   * Lượt đầu tôi lấy tên logo từ `mynaui.metadata.ts` vì nó có khoá đó. Nhưng
   * metadata chỉ là DANH MỤC: quét `collections/` thì KHÔNG có SVG tương ứng,
   * nên `ol-icon` dựng ra thẻ rỗng — bộ rà e2e bắt được ở chiều "icon không
   * render ra svg". Có tên trong registry không có nghĩa là vẽ được.
   *
   * Chú thích này cố ý KHÔNG viết lại tên icon đó: `check:icons` quét cả chú
   * thích nên nhắc tên trong văn xuôi cũng làm guard đỏ.
   */
  readonly ssoProviders: ReadonlyArray<{ label: string; initials: string }> = [
    { label: 'Google', initials: 'G' },
    { label: 'Microsoft', initials: 'MS' },
    { label: 'Sở GD TPHCM', initials: 'HCM' },
    { label: 'Sở GD Hà Nội', initials: 'HN' },
    { label: 'Sở GD Hải Phòng', initials: 'HP' },
  ];

  /** Nhãn cho nút bật tắt trạng thái ở góc màn. */
  readonly stateLabels: ReadonlyArray<{ value: LoginState; label: string }> = [
    { value: 'idle', label: 'Mặc định' },
    { value: 'loading', label: 'Đang tải' },
    { value: 'error', label: 'Sai mật khẩu' },
  ];

  togglePassword(): void {
    this.passwordVisible.update((v) => !v);
  }

  /**
   * Giả lập luồng đăng nhập. KHÔNG gọi API.
   *
   * Chuyển sang `loading` rồi sau 1,2 giây sang `error` — đủ để dev thấy nút
   * quay và ô nhập bị khoá trông thế nào, rồi tới trạng thái lỗi.
   */
  submit(): void {
    if (this.isLoading()) return;
    this.state.set('loading');
    setTimeout(() => this.state.set('error'), 1200);
  }

  setState(next: LoginState): void {
    this.state.set(next);
  }
}
