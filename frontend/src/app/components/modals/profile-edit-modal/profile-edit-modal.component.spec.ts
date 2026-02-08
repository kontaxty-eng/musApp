import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateService, TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { ProfileEditModalComponent, ProfileData } from './profile-edit-modal.component';
import { of } from 'rxjs';
import { importProvidersFrom } from '@angular/core';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

class MockTranslateLoader implements TranslateLoader {
  getTranslation() { return of({}); }
}

function getTranslateModule() {
  return importProvidersFrom(
    TranslateModule.forRoot({
      loader: { provide: TranslateLoader, useClass: MockTranslateLoader }
    })
  );
}

describe('ProfileEditModalComponent', () => {
  setupTestBed();
  let component: ProfileEditModalComponent;
  let fixture: ComponentFixture<ProfileEditModalComponent>;
  let translateService: TranslateService;

  const mockUser = {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProfileEditModalComponent,
        ReactiveFormsModule
      ],
      providers: [getTranslateModule()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileEditModalComponent);
    component = fixture.componentInstance;
    translateService = TestBed.inject(TranslateService);
    
    // Mock translate.get to return observable
    vi.spyOn(translateService, 'get').mockReturnValue(of('Profile updated successfully!'));
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.profileForm.value).toEqual({
      name: '',
      email: '',
      password: ''
    });
  });

  it('should populate form when modal opens with user data', () => {
    fixture.componentRef.setInput('show', true);
    fixture.componentRef.setInput('user', mockUser);
    component.ngOnChanges({
      show: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.profileForm.value.name).toBe(mockUser.name);
    expect(component.profileForm.value.email).toBe(mockUser.email);
    expect(component.profileForm.value.password).toBe('');
  });

  it('should validate required fields', () => {
    component.profileForm.patchValue({
      name: '',
      email: '',
      password: ''
    });

    expect(component.profileForm.valid).toBeFalsy();
    expect(component.profileForm.get('name')?.hasError('required')).toBeTruthy();
    expect(component.profileForm.get('email')?.hasError('required')).toBeTruthy();
  });

  it('should validate email format', () => {
    component.profileForm.patchValue({
      name: 'John Doe',
      email: 'invalid-email',
      password: ''
    });

    expect(component.profileForm.get('email')?.hasError('email')).toBeTruthy();
  });

  it('should validate minimum name length', () => {
    component.profileForm.patchValue({
      name: 'J',
      email: 'john@example.com',
      password: ''
    });

    expect(component.profileForm.get('name')?.hasError('minlength')).toBeTruthy();
  });

  it('should validate minimum password length when provided', () => {
    component.profileForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'short'
    });

    expect(component.profileForm.get('password')?.hasError('minlength')).toBeTruthy();
  });

  it('should allow valid form submission', () => {
    component.profileForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'validPassword123'
    });

    expect(component.profileForm.valid).toBeTruthy();
  });

  it('should emit submit event with form data when valid', () => {
    vi.spyOn(component.submit, 'emit');
    
    component.profileForm.patchValue({
      name: 'John Updated',
      email: 'updated@example.com',
      password: 'newPassword123'
    });

    component.onSubmit();

    expect(component.submit.emit).toHaveBeenCalledWith({
      name: 'John Updated',
      email: 'updated@example.com',
      password: 'newPassword123'
    });
  });

  it('should not submit when form is invalid', () => {
    vi.spyOn(component.submit, 'emit');
    
    component.profileForm.patchValue({
      name: '',
      email: 'invalid',
      password: ''
    });

    component.onSubmit();

    expect(component.submit.emit).not.toHaveBeenCalled();
  });

  it('should prevent submission when already submitting', () => {
    vi.spyOn(component.submit, 'emit');
    component['isSubmitting'] = true;
    
    component.profileForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(component.submit.emit).not.toHaveBeenCalled();
  });

  it('should emit close event when onClose is called', () => {
    vi.spyOn(component.close, 'emit');
    
    component.onClose();
    
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should display success message when success flag is true', () => {
    fixture.componentRef.setInput('success', true);
    component.ngOnChanges({
      success: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.successMessage).toBe('Profile updated successfully!');
  });

  it('should clear password field on successful update', () => {
    component.profileForm.patchValue({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    });

    fixture.componentRef.setInput('success', true);
    component.ngOnChanges({
      success: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.profileForm.get('password')?.value).toBe('');
  });

  it('should clear success message after timeout', (done) => {
    fixture.componentRef.setInput('success', true);
    component.ngOnChanges({
      success: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.successMessage).toBe('Profile updated successfully!');

    setTimeout(() => {
      expect(component.successMessage).toBe('');
      done();
    }, 3100);
  });

  it('should not render modal when show is false', () => {
    component.show = false;
    fixture.detectChanges();
    
    const modalElement = fixture.nativeElement.querySelector('.modal-overlay');
    expect(modalElement).toBeNull();
  });

  it('should render modal when show is true', () => {
    fixture.componentRef.setInput('show', true);
    fixture.componentRef.setInput('user', mockUser);
    fixture.detectChanges();
    
    const modalElement = fixture.nativeElement.querySelector('.modal-overlay');
    expect(modalElement).toBeTruthy();
  });
});
