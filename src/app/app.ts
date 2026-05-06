import { ChangeDetectorRef, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { TranslocoRootModule } from './transloco-root.module';
import { LoadingService } from './core/services/loading.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TranslocoRootModule, CommonModule
  ],
  templateUrl: './app.html'
})
export class AppComponent {
  constructor(public loadingService: LoadingService,
    private cdr: ChangeDetectorRef) {
  }
  title = 'est-admin';
  // protected readonly title = signal('ngx-translate-demo-standalone');
  ngAfterContentChecked(): void {
    this.cdr.detectChanges();
  }
}
