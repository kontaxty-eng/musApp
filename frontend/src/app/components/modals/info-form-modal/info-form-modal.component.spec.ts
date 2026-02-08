import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { InfoFormModalComponent, InfoFormData } from './info-form-modal.component';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { importProvidersFrom } from '@angular/core';
import { of } from 'rxjs';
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

describe('InfoFormModalComponent', () => {
  setupTestBed();
  let component: InfoFormModalComponent;
  let fixture: ComponentFixture<InfoFormModalComponent>;

  const mockInfo = {
    id: '1',
    title: 'Test Info',
    content: 'Test content for info item',
    userId: 'user-1',
    languages: []
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        InfoFormModalComponent,
        ReactiveFormsModule
      ],
      providers: [getTranslateModule()]
    }).compileComponents();

    fixture = TestBed.createComponent(InfoFormModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.infoForm.value).toEqual({
      title: '',
      content: ''
    });
  });

  it('should populate form when editing existing info', () => {
    fixture.componentRef.setInput('editingInfo', mockInfo);
    component.ngOnChanges({
      editingInfo: {
        currentValue: mockInfo,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true
      }
    });

    expect(component.infoForm.value.title).toBe(mockInfo.title);
    expect(component.infoForm.value.content).toBe(mockInfo.content);
  });

  it('should reset form when show becomes true without editingInfo', () => {
    fixture.componentRef.setInput('editingInfo', mockInfo);
    component.ngOnChanges({
      editingInfo: {
        currentValue: mockInfo,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true
      }
    });

    expect(component.infoForm.value.title).toBe(mockInfo.title);

    fixture.componentRef.setInput('editingInfo', null);
    fixture.componentRef.setInput('show', true);
    component.ngOnChanges({
      show: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.infoForm.value.title).toBeNull();
    expect(component.infoForm.value.content).toBeNull();
  });

  it('should validate required title', () => {
    component.infoForm.patchValue({
      title: '',
      content: 'Some content'
    });

    expect(component.infoForm.get('title')?.hasError('required')).toBeTruthy();
    expect(component.infoForm.valid).toBeFalsy();
  });

  it('should validate required content', () => {
    component.infoForm.patchValue({
      title: 'Some title',
      content: ''
    });

    expect(component.infoForm.get('content')?.hasError('required')).toBeTruthy();
    expect(component.infoForm.valid).toBeFalsy();
  });

  it('should validate maximum title length', () => {
    const longTitle = 'a'.repeat(201);
    component.infoForm.patchValue({
      title: longTitle,
      content: 'Some content'
    });

    expect(component.infoForm.get('title')?.hasError('maxlength')).toBeTruthy();
  });

  it('should validate maximum content length', () => {
    const longContent = 'a'.repeat(5001);
    component.infoForm.patchValue({
      title: 'Title',
      content: longContent
    });

    expect(component.infoForm.get('content')?.hasError('maxlength')).toBeTruthy();
  });

  it('should accept valid form data', () => {
    component.infoForm.patchValue({
      title: 'Valid Title',
      content: 'Valid content for the info item'
    });

    expect(component.infoForm.valid).toBeTruthy();
  });

  it('should emit submit event with form data when valid', () => {
    vi.spyOn(component.submit, 'emit');
    
    component.infoForm.patchValue({
      title: 'New Info',
      content: 'New content'
    });

    component.onSubmit();

    expect(component.submit.emit).toHaveBeenCalledWith({
      title: 'New Info',
      content: 'New content'
    });
  });

  it('should not submit when form is invalid', () => {
    vi.spyOn(component.submit, 'emit');
    
    component.infoForm.patchValue({
      title: '',
      content: ''
    });

    component.onSubmit();

    expect(component.submit.emit).not.toHaveBeenCalled();
  });

  it('should prevent submission when already submitting', () => {
    vi.spyOn(component.submit, 'emit');
    component['isSubmitting'] = true;
    
    component.infoForm.patchValue({
      title: 'Title',
      content: 'Content'
    });

    component.onSubmit();

    expect(component.submit.emit).not.toHaveBeenCalled();
  });

  it('should prevent default event behavior on submit', () => {
    const mockEvent = new Event('submit');
    vi.spyOn(mockEvent, 'preventDefault');
    
    component.infoForm.patchValue({
      title: 'Title',
      content: 'Content'
    });

    component.onSubmit(mockEvent);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });

  it('should emit close event', () => {
    vi.spyOn(component.close, 'emit');
    
    component.onClose();
    
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should mark all fields as touched when submitting invalid form', () => {
    component.infoForm.patchValue({
      title: '',
      content: ''
    });

    component.onSubmit();

    expect(component.infoForm.get('title')?.touched).toBeTruthy();
    expect(component.infoForm.get('content')?.touched).toBeTruthy();
  });

  it('should reset isSubmitting flag when show becomes false', () => {
    component['isSubmitting'] = true;
    
    fixture.componentRef.setInput('show', false);
    component.ngOnChanges({
      show: {
        currentValue: false,
        previousValue: true,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component['isSubmitting']).toBeFalsy();
  });

  it('should not render modal when show is false', () => {
    component.show = false;
    fixture.detectChanges();
    
    const modalElement = fixture.nativeElement.querySelector('.modal-overlay');
    expect(modalElement).toBeNull();
  });

  it('should render modal when show is true', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const modalElement = fixture.nativeElement.querySelector('.modal-overlay');
    expect(modalElement).toBeTruthy();
  });
});
