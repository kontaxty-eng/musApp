import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');

  constructor(private translate: TranslateService) {
    // Set default language
    this.translate.setDefaultLang('en');
    
    // Get browser language or use default
    const browserLang = this.translate.getBrowserLang();
    const langToUse = browserLang?.match(/en|pl|de/) ? browserLang : 'en';
    
    // Use language from localStorage if available
    const savedLang = localStorage.getItem('language');
    this.translate.use(savedLang || langToUse);
  }
}
