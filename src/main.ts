// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom, Injectable } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  provideHttpClient,
  HttpClient,
} from '@angular/common/http';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { Observable } from 'rxjs';

import { ToastrModule } from 'ngx-toastr';
import { provideTransloco, TranslocoLoader } from '@ngneat/transloco';

import { AppComponent } from './app/app';
import { appConfig } from './app/app.config';
import { LoadingService } from './app/core/services/loading.service';
import { environment } from './environment';

ModuleRegistry.registerModules([AllCommunityModule]);

// ✅ Define Transloco Loader as a class (required by Angular DI)
@Injectable({ providedIn: 'root' })
class HttpTranslocoLoader implements TranslocoLoader {
  constructor(private http: HttpClient) { }

  getTranslation(lang: string): Observable<any> {
    return this.http.get(`/assets/i18n/${lang}/common.json`);
  }
}

bootstrapApplication(AppComponent, {
  ...appConfig,
  providers: [
    ...(appConfig.providers || []),

    // ✅ HttpClient + loading
    provideHttpClient(),
    LoadingService,

    // ✅ Toastr + animations
    importProvidersFrom(
      BrowserAnimationsModule,
      ToastrModule.forRoot({
        positionClass: 'toast-top-right',
        preventDuplicates: true,
      })
    ),

    // ✅ Transloco setup
    provideTransloco({
      config: {
        availableLangs: ['en'],
        defaultLang: 'en',
        reRenderOnLangChange: true,
        prodMode: environment.production,
      },
      loader: HttpTranslocoLoader, // <-- ✅ must be a class type
    }),
  ],
}).catch((err) => console.error(err));
