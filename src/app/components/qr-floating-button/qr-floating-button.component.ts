import { Component, inject, signal, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { QrCodeService } from '../../services/qr-code.service';

@Component({
  selector: 'app-qr-floating-button',
  standalone: true,
  templateUrl: './qr-floating-button.component.html',
  styleUrls: ['./qr-floating-button.component.css'],
})
export class QrFloatingButtonComponent {
  private readonly router = inject(Router);
  protected readonly qrCodeService = inject(QrCodeService);

  protected readonly isModalOpen = signal(false);
  protected readonly currentUrl = signal('');
  protected readonly qrCodeUrl = signal('');

  // Vị trí floating button
  protected readonly position = signal({ x: 0, y: 0 });
  private isDragging = false;
  private hasMoved = false;
  private dragOffset = { x: 0, y: 0 };

  constructor() {
    // Cập nhật URL khi routing thay đổi
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.currentUrl.set(this.router.url);
        this.updateQrCode();
      });

    // Set URL ban đầu
    this.currentUrl.set(this.router.url);
    this.updateQrCode();

    // Vị trí mặc định góc phải dưới
    this.setDefaultPosition();
  }

  private async updateQrCode(): Promise<void> {
    const url = this.currentUrl();
    if (!url) return;
    const fullUrl = this.qrCodeService.getFullUrl(url);
    const qrDataUrl = await this.qrCodeService.generateQrCodeDataUrl(fullUrl, 300);
    this.qrCodeUrl.set(qrDataUrl);
  }

  private setDefaultPosition(): void {
    const x = window.innerWidth - 80;
    const y = window.innerHeight - 80;
    this.position.set({ x, y });
  }

  protected onMouseDown(event: MouseEvent): void {
    this.isDragging = true;
    this.hasMoved = false;
    const pos = this.position();
    this.dragOffset = {
      x: event.clientX - pos.x,
      y: event.clientY - pos.y,
    };
  }

  @HostListener('window:mousemove', ['$event'])
  protected onMouseMove(event: MouseEvent): void {
    if (!this.isDragging) return;

    this.hasMoved = true;
    const x = Math.max(0, Math.min(event.clientX - this.dragOffset.x, window.innerWidth - 56));
    const y = Math.max(0, Math.min(event.clientY - this.dragOffset.y, window.innerHeight - 56));
    
    this.position.set({ x, y });
  }

  @HostListener('window:mouseup')
  protected onMouseUp(): void {
    this.isDragging = false;
  }

  protected onTouchStart(event: TouchEvent): void {
    if (event.touches.length !== 1) return;
    
    this.isDragging = true;
    this.hasMoved = false;
    const touch = event.touches[0];
    const pos = this.position();
    this.dragOffset = {
      x: touch.clientX - pos.x,
      y: touch.clientY - pos.y,
    };
  }

  protected onTouchMove(event: TouchEvent): void {
    if (!this.isDragging || event.touches.length !== 1) return;

    this.hasMoved = true;
    const touch = event.touches[0];
    const x = Math.max(0, Math.min(touch.clientX - this.dragOffset.x, window.innerWidth - 56));
    const y = Math.max(0, Math.min(touch.clientY - this.dragOffset.y, window.innerHeight - 56));
    
    this.position.set({ x, y });
  }

  protected onTouchEnd(): void {
    this.isDragging = false;
  }

  protected onClick(event: MouseEvent | TouchEvent): void {
    // Chỉ mở modal nếu không có di chuyển (không phải kéo thả)
    if (!this.hasMoved) {
      this.openModal();
    }
  }

  protected openModal(): void {
    this.isModalOpen.set(true);
  }

  protected closeModal(): void {
    this.isModalOpen.set(false);
  }

  protected copyUrl(): void {
    const fullUrl = this.qrCodeService.getFullUrl(this.currentUrl());
    navigator.clipboard.writeText(fullUrl).then(() => {
      // Có thể thêm toast notification ở đây
      console.log('Đã copy URL:', fullUrl);
    });
  }
}
