import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../projects/olkit/src/lib/icon/icon.component';

@Component({
  selector: 'app-colors',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './colors.html',
})
export class ColorsComponent {
  isDarkMode = false;

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}
