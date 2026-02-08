import { Component, OnInit, signal } from '@angular/core';
import { FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, TranslateModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  loginForm: FormGroup;
  loading = signal(false);
  errorMessage = signal('');
  showResendVerification = signal(false);
  resendEmail = signal('');
  returnUrl = '/dashboard';

  constructor(
    private authService: Auth,
    private router: Router,
    private route: ActivatedRoute,
    private translate: TranslateService
  ) {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required])
    });
  }

  ngOnInit() {
    // Get return url from route parameters or default to '/dashboard'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.showResendVerification.set(false);

    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password }).subscribe({
      next: (response) => {
        this.loading.set(false);
        // Successfully logged in with tokens stored
        console.log('Login successful, user:', response.user);
        this.router.navigate([this.returnUrl]);
      },
      error: (error) => {
        this.loading.set(false);
        
        // Handle different error response structures
        let message = '';
        if (error.error?.message) {
          message = error.error.message;
        } else if (typeof error.error === 'string') {
          message = error.error;
        } else if (error.message) {
          message = error.message;
        } else {
          message = this.translate.instant('AUTH.LOGIN.ERRORS.LOGIN_FAILED');
        }
        
        this.errorMessage.set(message);
        
        // Show resend verification option if email not verified
        if (message.toLowerCase().includes('verify your email') || 
            message.toLowerCase().includes('email verification')) {
          this.showResendVerification.set(true);
          this.resendEmail.set(email);
        }
      }
    });
  }

  resendVerification() {
    const email = this.resendEmail();
    if (!email) return;

    this.authService.resendVerification(email).subscribe({
      next: (response) => {
        this.translate.get('AUTH.LOGIN.RESEND_SUCCESS').subscribe(message => {
          alert(response.message || message);
        });
        this.showResendVerification.set(false);
      },
      error: (error) => {
        this.translate.get('AUTH.LOGIN.ERRORS.RESEND_FAILED').subscribe(message => {
          alert(error.error?.message || message);
        });
      }
    });
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }
}
