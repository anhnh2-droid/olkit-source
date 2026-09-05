import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToggleComponent, InputComponent, SelectComponent, CheckboxComponent, RadioComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-forms-doc',
  standalone: true,
  imports: [CommonModule, ToggleComponent, InputComponent, SelectComponent, CheckboxComponent, RadioComponent, DocExampleComponent],
  templateUrl: './forms-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsDocComponent {
  readonly inputCode = `<ol-input
  label="Địa chỉ Email"
  placeholder="name@onluyen.vn"
  helperText="Chúng tôi không bao giờ chia sẻ email của bạn."
/>`;

  readonly toggleCode = `<ol-toggle label="Bật nhận thông báo qua email" />`;

  readonly checkboxCode = `<ol-checkbox label="Tôi đồng ý với các điều khoản dịch vụ" />`;

  readonly radioCode = `<ol-radio name="plan" label="Gói Cá Nhân (Cơ bản)" />
<ol-radio name="plan" label="Gói Nhóm (Nâng cao)" />`;

  readonly selectCode = `<ol-select label="Chọn môn học">
  <option value="math">Toán học</option>
  <option value="phys">Vật lý</option>
  <option value="chem">Hóa học</option>
</ol-select>`;
}
