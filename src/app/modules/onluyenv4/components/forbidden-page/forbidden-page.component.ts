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
  templateUrl: './forbidden-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenPageComponent {
  private readonly router = inject(Router);

  protected goHome(): void {
    void this.router.navigateByUrl('/onluyenv4');
  }
}
