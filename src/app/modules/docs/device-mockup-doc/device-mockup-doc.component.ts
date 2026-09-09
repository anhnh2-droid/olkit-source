import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeviceMockupComponent, IconComponent } from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-device-mockup-doc',
  standalone: true,
  imports: [CommonModule, DeviceMockupComponent, IconComponent, DocApiTableComponent],
  templateUrl: './device-mockup-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceMockupDocComponent {
  readonly deviceApiProperties: DocApiProperty[] = [
    {
      name: 'device',
      type: "'browser' | 'iphone' | 'tablet'",
      default: "'browser'",
      description: 'Loại khung thiết bị phần cứng hiển thị.',
    },
    {
      name: 'url',
      type: 'input<string>',
      default: "'https://app.onluyen.vn'",
      description: 'Đường dẫn URL hiển thị trên thanh địa chỉ trình duyệt Safari.',
    },
  ];
}

