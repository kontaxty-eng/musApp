import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-verify-email',
  imports: [CommonModule, RouterModule, TranslateModule],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  loading = signal(true);
  success = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: Auth,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.loading.set(false);
      this.errorMessage.set(this.translate.instant('AUTH.VERIFY_EMAIL.INVALID_LINK'));
      return;
    }

    this.authService.verifyEmail(token).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.success.set(true);
        this.successMessage.set(response.message);
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      },
      error: (error) => {
        this.loading.set(false);
        this.success.set(false);
        this.errorMessage.set(error.error?.message || this.translate.instant('AUTH.VERIFY_EMAIL.VERIFICATION_FAILED'));
      }
    });
  }
}
