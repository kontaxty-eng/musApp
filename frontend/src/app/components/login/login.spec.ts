import { ComponentFixture, TestBed } from '@angular/core/testing';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { of, throwError, Observable } from 'rxjs';
import { Login } from './login';
import { Auth } from '../../services/auth';

class FakeLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<any> {
    return of({});
  }
}

describe('Login Component', () => {
  setupTestBed();

  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: any;
  let router: any;
  let activatedRoute: any;
  let translateService: any;

  beforeEach(() => {
    authService = {
      login: vi.fn(),
      resendVerification: vi.fn(),
    };

    router = {
      navigate: vi.fn(),
      events: of(),
      createUrlTree: vi.fn(),
      serializeUrl: vi.fn(),
    };

    activatedRoute = {
      snapshot: {
        queryParams: {},
      },
    };

    translateService = {
      instant: vi.fn((key: string) => key),
      get: vi.fn((key: string) => of(key)),
    };

    TestBed.configureTestingModule({
      imports: [
        Login,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: FakeLoader },
        }),
      ],
      providers: [
        { provide: Auth, useValue: authService },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: activatedRoute },
      ],
    });

    const translate = TestBed.inject(TranslateService);
    vi.spyOn(translate, 'instant').mockImplementation((key: string) => key);
    vi.spyOn(translate, 'get').mockImplementation((key: string) => of(key));

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize the form with email and password controls', () => {
      expect(component.loginForm.get('email')).toBeTruthy();
      expect(component.loginForm.get('password')).toBeTruthy();
    });

    it('should have email and password validators', () => {
      const emailControl = component.loginForm.get('email');
      const passwordControl = component.loginForm.get('password');

      expect(emailControl?.hasError('required')).toBe(true);
      expect(passwordControl?.hasError('required')).toBe(true);

      emailControl?.setValue('invalidemail');
      expect(emailControl?.hasError('email')).toBe(true);

      emailControl?.setValue('valid@email.com');
      expect(emailControl?.hasError('email')).toBe(false);
    });

    it('should initialize signals with default values', () => {
      expect(component.loading()).toBe(false);
      expect(component.errorMessage()).toBe('');
      expect(component.showResendVerification()).toBe(false);
      expect(component.resendEmail()).toBe('');
    });

    it('should set returnUrl from query params', () => {
      activatedRoute.snapshot.queryParams = { returnUrl: '/profile' };
      component.ngOnInit();
      expect(component.returnUrl).toBe('/profile');
    });

    it('should default returnUrl to /dashboard', () => {
      activatedRoute.snapshot.queryParams = {};
      component.ngOnInit();
      expect(component.returnUrl).toBe('/dashboard');
    });
  });

  describe('Form Validation', () => {
    it('should mark form as invalid when empty', () => {
      expect(component.loginForm.valid).toBe(false);
    });

    it('should mark form as invalid with invalid email', () => {
      component.loginForm.patchValue({
        email: 'invalid-email',
        password: 'password123',
      });
      expect(component.loginForm.valid).toBe(false);
    });

    it('should mark form as valid with valid email and password', () => {
      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(component.loginForm.valid).toBe(true);
    });

    it('should not submit when form is invalid', () => {
      component.onSubmit();
      expect(authService.login).not.toHaveBeenCalled();
    });

    it('should mark all controls as touched when submitting invalid form', () => {
      component.onSubmit();
      expect(component.loginForm.get('email')?.touched).toBe(true);
      expect(component.loginForm.get('password')?.touched).toBe(true);
    });
  });

  describe('Login Success', () => {
    it('should call authService.login with form values', async () => {
      const mockResponse = { user: { id: 1, email: 'test@example.com' } };
      authService.login.mockReturnValue(of(mockResponse));

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      const promise = new Promise<void>((resolve) => {
        authService.login.mockReturnValue(
          of(mockResponse).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => {
                    observer.next(val);
                    resolve();
                  },
                  error: (err: any) => observer.error(err),
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.onSubmit();
      });

      await promise;

      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should navigate to returnUrl on successful login', async () => {
      const mockResponse = { user: { id: 1, email: 'test@example.com' } };
      authService.login.mockReturnValue(of(mockResponse));

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });
      component.returnUrl = '/profile';

      const promise = new Promise<void>((resolve) => {
        authService.login.mockReturnValue(
          of(mockResponse).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => {
                    observer.next(val);
                    setTimeout(resolve, 0);
                  },
                  error: (err: any) => observer.error(err),
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.onSubmit();
      });

      await promise;

      expect(router.navigate).toHaveBeenCalledWith(['/profile']);
    });

    it('should set loading to false after successful login', async () => {
      const mockResponse = { user: { id: 1, email: 'test@example.com' } };
      authService.login.mockReturnValue(of(mockResponse));

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      component.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Loading should be false after login completes
      expect(component.loading()).toBe(false);
    });
  });

  describe('Login Error Handling', () => {
    it('should display error message on login failure', async () => {
      const errorMessage = 'Invalid credentials';
      authService.login.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'wrongpassword',
      });

      const promise = new Promise<void>((resolve) => {
        authService.login.mockReturnValue(
          throwError(() => ({ error: { message: errorMessage } })).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => observer.next(val),
                  error: (err: any) => {
                    observer.error(err);
                    setTimeout(resolve, 0);
                  },
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.onSubmit();
      });

      await promise;

      expect(component.errorMessage()).toBe(errorMessage);
      expect(component.loading()).toBe(false);
    });

    it('should handle string error messages', async () => {
      const errorMessage = 'Server error';
      authService.login.mockReturnValue(
        throwError(() => ({ error: errorMessage }))
      );

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      const promise = new Promise<void>((resolve) => {
        authService.login.mockReturnValue(
          throwError(() => ({ error: errorMessage })).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => observer.next(val),
                  error: (err: any) => {
                    observer.error(err);
                    setTimeout(resolve, 0);
                  },
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.onSubmit();
      });

      await promise;

      expect(component.errorMessage()).toBe(errorMessage);
    });

    it('should show resend verification when email not verified', async () => {
      const errorMessage = 'Please verify your email';
      authService.login.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      const promise = new Promise<void>((resolve) => {
        authService.login.mockReturnValue(
          throwError(() => ({ error: { message: errorMessage } })).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => observer.next(val),
                  error: (err: any) => {
                    observer.error(err);
                    setTimeout(resolve, 0);
                  },
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.onSubmit();
      });

      await promise;

      expect(component.showResendVerification()).toBe(true);
      expect(component.resendEmail()).toBe('test@example.com');
    });

    it('should use translated fallback message on unknown error', async () => {
      authService.login.mockReturnValue(throwError(() => ({})));
      const translate = TestBed.inject(TranslateService);
      vi.spyOn(translate, 'instant').mockReturnValue('Login failed');

      component.loginForm.patchValue({
        email: 'test@example.com',
        password: 'password123',
      });

      const promise = new Promise<void>((resolve) => {
        authService.login.mockReturnValue(
          throwError(() => ({})).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => observer.next(val),
                  error: (err: any) => {
                    observer.error(err);
                    setTimeout(resolve, 0);
                  },
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.onSubmit();
      });

      await promise;

      expect(component.errorMessage()).toBe('Login failed');
      expect(translate.instant).toHaveBeenCalledWith('AUTH.LOGIN.ERRORS.LOGIN_FAILED');
    });
  });

  describe('Resend Verification', () => {
    beforeEach(() => {
      // Mock window.alert
      vi.stubGlobal('alert', vi.fn());
    });

    it('should call authService.resendVerification with email', async () => {
      const mockResponse = { message: 'Verification email sent' };
      authService.resendVerification.mockReturnValue(of(mockResponse));
      component.resendEmail.set('test@example.com');

      const promise = new Promise<void>((resolve) => {
        authService.resendVerification.mockReturnValue(
          of(mockResponse).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => {
                    observer.next(val);
                    setTimeout(resolve, 0);
                  },
                  error: (err: any) => observer.error(err),
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.resendVerification();
      });

      await promise;

      expect(authService.resendVerification).toHaveBeenCalledWith('test@example.com');
    });

    it('should hide resend verification on success', async () => {
      const mockResponse = { message: 'Verification email sent' };
      authService.resendVerification.mockReturnValue(of(mockResponse));
      component.resendEmail.set('test@example.com');
      component.showResendVerification.set(true);

      const promise = new Promise<void>((resolve) => {
        authService.resendVerification.mockReturnValue(
          of(mockResponse).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => {
                    observer.next(val);
                    setTimeout(resolve, 0);
                  },
                  error: (err: any) => observer.error(err),
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.resendVerification();
      });

      await promise;

      expect(component.showResendVerification()).toBe(false);
    });

    it('should not resend if email is empty', () => {
      component.resendEmail.set('');
      component.resendVerification();
      expect(authService.resendVerification).not.toHaveBeenCalled();
    });

    it('should alert error message on resend failure', async () => {
      const errorMessage = 'Failed to send email';
      authService.resendVerification.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );
      component.resendEmail.set('test@example.com');

      const promise = new Promise<void>((resolve) => {
        authService.resendVerification.mockReturnValue(
          throwError(() => ({ error: { message: errorMessage } })).pipe(
            (source) => {
              return new (source.constructor as any)((observer: any) => {
                source.subscribe({
                  next: (val: any) => observer.next(val),
                  error: (err: any) => {
                    observer.error(err);
                    setTimeout(resolve, 0);
                  },
                  complete: () => observer.complete(),
                });
              });
            }
          )
        );
        component.resendVerification();
      });

      await promise;

      expect(global.alert).toHaveBeenCalled();
    });
  });

  describe('Form Getters', () => {
    it('should return email control', () => {
      expect(component.email).toBe(component.loginForm.get('email'));
    });

    it('should return password control', () => {
      expect(component.password).toBe(component.loginForm.get('password'));
    });
  });
});
