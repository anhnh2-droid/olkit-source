import { Injectable } from '@angular/core';
import QRCode from 'qrcode';

@Injectable({
  providedIn: 'root',
})
export class QrCodeService {
  /**
   * Tạo mã QR code dưới dạng Data URL
   * Sử dụng thư viện qrcode để generate nhanh
   */
  async generateQrCodeDataUrl(text: string, size = 256): Promise<string> {
    try {
      return await QRCode.toDataURL(text, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
    } catch (error) {
      console.error('Lỗi tạo QR code:', error);
      return '';
    }
  }

  /**
   * Lấy URL đầy đủ từ routing hiện tại
   */
  getFullUrl(path: string): string {
    const origin = window.location.origin;
    return `${origin}${path}`;
  }
}
