import { ComponentFixture, TestBed } from '@angular/core/testing';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { of, throwError, Observable } from 'rxjs';
import { VerifyEmail } from './verify-email';
import { Auth } from '../../services/auth';

class FakeLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<any> {
    return of({});
  }
}

describe('VerifyEmail Component', () => {
  setupTestBed();

  let component: VerifyEmail;
  let fixture: ComponentFixture<VerifyEmail>;
  let authService: any;
  let router: any;
  let activatedRoute: any;
  let translateService: any;

  beforeEach(() => {
    authService = {
      verifyEmail: vi.fn(),
    };

    router = {
      navigate: vi.fn(),
      events: of(),
      createUrlTree: vi.fn(),
      serializeUrl: vi.fn(),
    };

    activatedRoute = {
      snapshot: {
        queryParamMap: {
          get: vi.fn(),
        },
      },
    };

    TestBed.configureTestingModule({
      imports: [
        VerifyEmail,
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

    fixture = TestBed.createComponent(VerifyEmail);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize signals with default values', () => {
      expect(component.loading()).toBe(true);
      expect(component.success()).toBe(false);
      expect(component.errorMessage()).toBe('');
      expect(component.successMessage()).toBe('');
    });
  });

  describe('Token Verification - Missing Token', () => {
    it('should display error when token is missing', () => {
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(null);
      const translate = TestBed.inject(TranslateService);
      vi.spyOn(translate, 'instant').mockReturnValue('Invalid verification link');

      fixture.detectChanges();

      expect(component.loading()).toBe(false);
      expect(component.errorMessage()).toBe('Invalid verification link');
      expect(translate.instant).toHaveBeenCalledWith('AUTH.VERIFY_EMAIL.INVALID_LINK');
      expect(authService.verifyEmail).not.toHaveBeenCalled();
    });

    it('should not call verifyEmail when token is missing', () => {
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(null);

      fixture.detectChanges();

      expect(authService.verifyEmail).not.toHaveBeenCalled();
    });
  });

  describe('Token Verification - Success', () => {
    it('should call authService.verifyEmail with token', async () => {
      const token = 'valid-token-123';
      const mockResponse = { message: 'Email verified successfully' };
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(of(mockResponse));

      const promise = new Promise<void>((resolve) => {
        authService.verifyEmail.mockReturnValue(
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
        fixture.detectChanges();
      });

      await promise;

      expect(authService.verifyEmail).toHaveBeenCalledWith(token);
    });

    it('should set success to true on successful verification', async () => {
      const token = 'valid-token-123';
      const mockResponse = { message: 'Email verified successfully' };
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(of(mockResponse));

      const promise = new Promise<void>((resolve) => {
        authService.verifyEmail.mockReturnValue(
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
        fixture.detectChanges();
      });

      await promise;

      expect(component.success()).toBe(true);
      expect(component.loading()).toBe(false);
    });

    it('should display success message on successful verification', async () => {
      const token = 'valid-token-123';
      const mockResponse = { message: 'Email verified successfully' };
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(of(mockResponse));

      const promise = new Promise<void>((resolve) => {
        authService.verifyEmail.mockReturnValue(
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
        fixture.detectChanges();
      });

      await promise;

      expect(component.successMessage()).toBe('Email verified successfully');
    });

    it('should navigate to login after 3 seconds on success', async () => {
      vi.useFakeTimers();
      const token = 'valid-token-123';
      const mockResponse = { message: 'Email verified successfully' };
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(of(mockResponse));

      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(3000);

      expect(router.navigate).toHaveBeenCalledWith(['/login']);
      vi.useRealTimers();
    });
  });

  describe('Token Verification - Error', () => {
    it('should display error message on verification failure', async () => {
      const token = 'invalid-token';
      const errorMessage = 'Invalid or expired token';
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );

      fixture.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(component.errorMessage()).toBe(errorMessage);
      expect(component.loading()).toBe(false);
      expect(component.success()).toBe(false);
    });

    it('should use translated fallback message on unknown error', async () => {
      const token = 'invalid-token';
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(throwError(() => ({})));
      const translate = TestBed.inject(TranslateService);
      vi.spyOn(translate, 'instant').mockReturnValue('Verification failed');

      fixture.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(component.errorMessage()).toBe('Verification failed');
      expect(translate.instant).toHaveBeenCalledWith(
        'AUTH.VERIFY_EMAIL.VERIFICATION_FAILED'
      );
    });

    it('should not navigate to login on error', async () => {
      vi.useFakeTimers();
      const token = 'invalid-token';
      const errorMessage = 'Invalid token';
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );

      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(3000);

      expect(router.navigate).not.toHaveBeenCalled();
      vi.useRealTimers();
    });
  });

  describe('Loading State', () => {
    it('should start with loading true', () => {
      expect(component.loading()).toBe(true);
    });

    it('should set loading to false after successful verification', async () => {
      const token = 'valid-token-123';
      const mockResponse = { message: 'Email verified successfully' };
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(of(mockResponse));

      fixture.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(component.loading()).toBe(false);
    });

    it('should set loading to false after failed verification', async () => {
      const token = 'invalid-token';
      const errorMessage = 'Invalid token';
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(token);
      authService.verifyEmail.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );

      fixture.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(component.loading()).toBe(false);
    });

    it('should set loading to false when token is missing', () => {
      activatedRoute.snapshot.queryParamMap.get.mockReturnValue(null);

      fixture.detectChanges();

      expect(component.loading()).toBe(false);
    });
  });
});
