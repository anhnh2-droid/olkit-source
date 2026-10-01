import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OlButton, OlEmpty } from '@edmicro/olkit';

/**
 * "Không có quyền vào trang này" — đích của URL mà vai hiện tại không được vào
 * (xem `auth/role.guard.ts`).
 */
@Component({
  selector: 'app-forbidden-page',
  standalone: true,
  imports: [OlEmpty, OlButton],
  template: `
    <div class="flex min-h-[60vh] items-center justify-center">
      <ol-empty
        icon="solar:lock-keyhole-minimalistic-bold-duotone"
        title="Bạn không có quyền vào trang này"
        description="Trang này dành cho vai khác. Quay về trang chủ để tiếp tục."
      >
        <ol-button actions color="brand" (btnClick)="goHome()">Về trang chủ</ol-button>
      </ol-empty>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenPageComponent {
  private readonly router = inject(Router);

  protected goHome(): void {
    void this.router.navigateByUrl('/onluyenv4');
  }
}
