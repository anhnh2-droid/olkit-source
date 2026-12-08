import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlEmpty } from '@edmicro/olkit/empty';

/**
 * "Không có quyền vào trang này" — đích của URL mà vai hiện tại không được vào
 * (xem `core/guards/role.guard.ts`).
 */
@Component({
  selector: 'app-forbidden-page',
  standalone: true,
  imports: [OlEmpty, OlButton],
  templateUrl: './forbidden-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenPage {
  private readonly router = inject(Router);

  protected goHome(): void {
    void this.router.navigateByUrl('/onluyenv4');
  }
}
