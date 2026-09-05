import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

export type FileInputSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ol-file-input',
  standalone: true,
  templateUrl: './file-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileInputComponent {
  readonly label = input<string>('Tải lên tệp');
  readonly helperText = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly dropzone = input<boolean>(false);
  readonly title = input<string>('Nhấp để tải lên hoặc kéo và thả vào đây');
  readonly description = input<string>('Hỗ trợ SVG, PNG, JPG hoặc GIF (Tối đa 800x400px)');
  readonly size = input<FileInputSize>('md');
  readonly accept = input<string>('*');
  readonly multiple = input<boolean>(false);
  readonly id = input<string>('');

  readonly selectedFiles = signal<File[]>([]);
  readonly isDragging = signal<boolean>(false);

  readonly filesChanged = output<File[]>();

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (inputEl.files && inputEl.files.length > 0) {
      const filesArray = Array.from(inputEl.files);
      this.selectedFiles.set(filesArray);
      this.filesChanged.emit(filesArray);
    }
  }

  onDragOver(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const filesArray = Array.from(event.dataTransfer.files);
      this.selectedFiles.set(filesArray);
      this.filesChanged.emit(filesArray);
    }
  }
}

