import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-folder-document',
  standalone: true,
  imports: [],
  templateUrl: './folder-document.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FolderDocumentComponent {}
