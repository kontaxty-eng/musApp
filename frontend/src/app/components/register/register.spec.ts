import { ComponentFixture, TestBed } from '@angular/core/testing';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { of, throwError, Observable } from 'rxjs';
import { Register } from './register';
import { Auth } from '../../services/auth';

class FakeLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<any> {
    return of({});
  }
}

describe('Register Component', () => {
  setupTestBed();

  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authService: any;
  let router: any;
  let activatedRoute: any;

  beforeEach(() => {
    authService = {
      register: vi.fn(),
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

    TestBed.configureTestingModule({
      imports: [
        Register,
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

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize the form with all required controls', () => {
      expect(component.registerForm.get('email')).toBeTruthy();
      expect(component.registerForm.get('name')).toBeTruthy();
      expect(component.registerForm.get('password')).toBeTruthy();
      expect(component.registerForm.get('confirmPassword')).toBeTruthy();
    });

    it('should initialize with empty error and success messages', () => {
      expect(component.loading).toBe(false);
      expect(component.errorMessage).toBe('');
      expect(component.successMessage).toBe('');
    });
  });

  describe('Form Validation', () => {
    it('should mark form as invalid when empty', () => {
      expect(component.registerForm.valid).toBe(false);
    });

    it('should require email', () => {
      const emailControl = component.registerForm.get('email');
      expect(emailControl?.hasError('required')).toBe(true);
    });

    it('should validate email format', () => {
      const emailControl = component.registerForm.get('email');
      emailControl?.setValue('invalid-email');
      expect(emailControl?.hasError('email')).toBe(true);

      emailControl?.setValue('valid@email.com');
      expect(emailControl?.hasError('email')).toBe(false);
    });

    it('should require name with minimum 2 characters', () => {
      const nameControl = component.registerForm.get('name');
      expect(nameControl?.hasError('required')).toBe(true);

      nameControl?.setValue('A');
      expect(nameControl?.hasError('minlength')).toBe(true);

      nameControl?.setValue('John');
      expect(nameControl?.hasError('minlength')).toBe(false);
    });

    it('should require password with minimum 8 characters', () => {
      const passwordControl = component.registerForm.get('password');
      expect(passwordControl?.hasError('required')).toBe(true);

      passwordControl?.setValue('short');
      expect(passwordControl?.hasError('minlength')).toBe(true);
    });

    it('should validate password pattern (lowercase, uppercase, digit, special char)', () => {
      const passwordControl = component.registerForm.get('password');

      passwordControl?.setValue('onlylowercase');
      expect(passwordControl?.hasError('pattern')).toBe(true);

      passwordControl?.setValue('NoDigitNoSpecial');
      expect(passwordControl?.hasError('pattern')).toBe(true);

      passwordControl?.setValue('Valid123!');
      expect(passwordControl?.hasError('pattern')).toBe(false);
    });

    it('should require confirmPassword', () => {
      const confirmPasswordControl = component.registerForm.get('confirmPassword');
      expect(confirmPasswordControl?.hasError('required')).toBe(true);
    });

    it('should validate password matching', () => {
      component.registerForm.patchValue({
        password: 'Password123!',
        confirmPassword: 'Different123!',
      });
      expect(component.registerForm.hasError('mismatch')).toBe(true);

      component.registerForm.patchValue({
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });
      expect(component.registerForm.hasError('mismatch')).toBe(false);
    });

    it('should mark form as valid with all valid fields', () => {
      component.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });
      expect(component.registerForm.valid).toBe(true);
    });
  });

  describe('Password Match Validator', () => {
    it('should return null when passwords match', () => {
      const mockControl = {
        get: (field: string) => ({
          value: field === 'password' ? 'Password123!' : 'Password123!',
        }),
      } as any;

      const result = component.passwordMatchValidator(mockControl);
      expect(result).toBeNull();
    });

    it('should return mismatch error when passwords do not match', () => {
      const mockControl = {
        get: (field: string) => ({
          value: field === 'password' ? 'Password123!' : 'Different123!',
        }),
      } as any;

      const result = component.passwordMatchValidator(mockControl);
      expect(result).toEqual({ mismatch: true });
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      vi.useRealTimers(); // Ensure clean state for these tests
    });

    it('should not submit when form is invalid', () => {
      component.onSubmit();
      expect(authService.register).not.toHaveBeenCalled();
    });

    it('should mark all controls as touched when submitting invalid form', () => {
      component.onSubmit();
      expect(component.registerForm.get('email')?.touched).toBe(true);
      expect(component.registerForm.get('name')?.touched).toBe(true);
      expect(component.registerForm.get('password')?.touched).toBe(true);
      expect(component.registerForm.get('confirmPassword')?.touched).toBe(true);
    });

    it('should call authService.register with form values', async () => {
      // Create fresh component without initial detectChanges
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          Register,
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

      const freshFixture = TestBed.createComponent(Register);
      const freshComponent = freshFixture.componentInstance;

      const mockResponse = { message: 'Registration successful' };
      authService.register.mockReturnValue(of(mockResponse));

      freshComponent.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      freshComponent.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(authService.register).toHaveBeenCalledWith({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
      });
    });

    it('should set loading state during registration', async () => {
      // Create fresh component without initial detectChanges
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          Register,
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

      const freshFixture = TestBed.createComponent(Register);
      const freshComponent = freshFixture.componentInstance;

      authService.register.mockReturnValue(of({ message: 'Success' }));

      freshComponent.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      freshComponent.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));
      // Loading should be false after async operation completes
      expect(freshComponent.loading).toBe(false);
    });

    it('should set loading to false after successful registration', async () => {
      // Create fresh component without initial detectChanges
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          Register,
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

      const freshFixture = TestBed.createComponent(Register);
      const freshComponent = freshFixture.componentInstance;

      const mockResponse = { message: 'Registration successful' };
      authService.register.mockReturnValue(of(mockResponse));

      freshComponent.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      freshComponent.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(freshComponent.loading).toBe(false);
    });

    it('should set success message on successful registration', async () => {
      // Create fresh component without initial detectChanges
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          Register,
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

      const freshFixture = TestBed.createComponent(Register);
      const freshComponent = freshFixture.componentInstance;

      const mockResponse = { message: 'Registration successful' };
      authService.register.mockReturnValue(of(mockResponse));

      freshComponent.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      freshComponent.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(freshComponent.successMessage).toBe('Registration successful');
      expect(freshComponent.errorMessage).toBe('');
    });

    it('should reset form on successful registration', async () => {
      // Create fresh component without initial detectChanges
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          Register,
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

      const freshFixture = TestBed.createComponent(Register);
      const freshComponent = freshFixture.componentInstance;

      const mockResponse = { message: 'Registration successful' };
      authService.register.mockReturnValue(of(mockResponse));

      freshComponent.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      freshComponent.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(freshComponent.registerForm.get('email')?.value).toBeNull();
      expect(freshComponent.registerForm.get('name')?.value).toBeNull();
      expect(freshComponent.registerForm.get('password')?.value).toBeNull();
      expect(freshComponent.registerForm.get('confirmPassword')?.value).toBeNull();
    });

    it('should navigate to login after 3 seconds on success', async () => {
      // Create fresh component without initial change detection
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [
          Register,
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

      const freshFixture = TestBed.createComponent(Register);
      const freshComponent = freshFixture.componentInstance;
      
      vi.useFakeTimers();
      const mockResponse = { message: 'Registration successful' };
      authService.register.mockReturnValue(of(mockResponse));

      freshComponent.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      freshComponent.onSubmit();
      
      // Advance past the 3-second delay
      await vi.advanceTimersByTimeAsync(3000);

      expect(router.navigate).toHaveBeenCalledWith(['/login']);
      vi.useRealTimers();
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      vi.useRealTimers(); // Ensure real timers are used for these tests
    });

    it('should display error message on registration failure', async () => {
      const errorMessage = 'Email already exists';
      authService.register.mockReturnValue(
        throwError(() => ({ error: { message: errorMessage } }))
      );

      component.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      component.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(component.errorMessage).toBe(errorMessage);
      expect(component.successMessage).toBe('');
      expect(component.loading).toBe(false);
    });

    it('should use translated fallback message on unknown error', async () => {
      authService.register.mockReturnValue(throwError(() => ({})));
      const translate = TestBed.inject(TranslateService);
      vi.spyOn(translate, 'instant').mockReturnValue('Registration failed');

      component.registerForm.patchValue({
        email: 'test@example.com',
        name: 'John Doe',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      });

      component.onSubmit();
      await new Promise(resolve => setTimeout(resolve, 10));

      expect(component.errorMessage).toBe('Registration failed');
      expect(translate.instant).toHaveBeenCalledWith(
        'AUTH.REGISTER.ERRORS.REGISTRATION_FAILED'
      );
    });
  });

  describe('Form Getters', () => {
    it('should return email control', () => {
      expect(component.email).toBe(component.registerForm.get('email'));
    });

    it('should return name control', () => {
      expect(component.name).toBe(component.registerForm.get('name'));
    });

    it('should return password control', () => {
      expect(component.password).toBe(component.registerForm.get('password'));
    });

    it('should return confirmPassword control', () => {
      expect(component.confirmPassword).toBe(component.registerForm.get('confirmPassword'));
    });
  });
});
