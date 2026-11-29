import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-upload',
  templateUrl: './upload.html',
})
export class Upload {
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly file = output<File>();

  readonly dragging = signal(false);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) {
      this.file.emit(dropped);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selected = input.files?.[0];
    if (selected) {
      this.file.emit(selected);
    }
    input.value = ''; // allow picking the same file again
  }
}
