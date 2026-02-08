import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { InfoTranslationsModalComponent } from './info-translations-modal.component';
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

describe('InfoTranslationsModalComponent', () => {
  setupTestBed();
  let component: InfoTranslationsModalComponent;
  let fixture: ComponentFixture<InfoTranslationsModalComponent>;

  const mockLanguages = [
    { id: 'lang-1', code: 'en', name: 'English', createdAt: new Date(), updatedAt: new Date() },
    { id: 'lang-2', code: 'pl', name: 'Polish', createdAt: new Date(), updatedAt: new Date() }
  ];

  const mockInfo = {
    id: 'info-1',
    title: 'Test Info',
    content: 'Test content',
    userId: 'user-1',
    languages: [
      {
        id: 'trans-1',
        infoId: 'info-1',
        languageId: 'lang-1',
        title: 'English Title',
        content: 'English Content',
        language: mockLanguages[0],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        InfoTranslationsModalComponent,
        ReactiveFormsModule
      ],
      providers: [getTranslateModule()]
    }).compileComponents();

    fixture = TestBed.createComponent(InfoTranslationsModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('info', mockInfo);
    fixture.componentRef.setInput('languages', mockLanguages);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.languageForm.value).toEqual({
      languageId: '',
      title: '',
      content: ''
    });
  });

  it('should detect if language has translation', () => {
    expect(component.hasLanguage('lang-1')).toBeTruthy();
    expect(component.hasLanguage('lang-2')).toBeFalsy();
  });

  it('should get translation for language', () => {
    const translation = component.getTranslation('lang-1');
    expect(translation).toBeTruthy();
    expect(translation?.title).toBe('English Title');
  });

  it('should return undefined for language without translation', () => {
    const translation = component.getTranslation('lang-2');
    expect(translation).toBeUndefined();
  });

  it('should validate required title', () => {
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: '',
      content: 'Some content'
    });

    expect(component.languageForm.get('title')?.hasError('required')).toBeTruthy();
    expect(component.languageForm.valid).toBeFalsy();
  });

  it('should validate required content', () => {
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: 'Some title',
      content: ''
    });

    expect(component.languageForm.get('content')?.hasError('required')).toBeTruthy();
    expect(component.languageForm.valid).toBeFalsy();
  });

  it('should validate maximum title length', () => {
    const longTitle = 'a'.repeat(201);
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: longTitle,
      content: 'Content'
    });

    expect(component.languageForm.get('title')?.hasError('maxlength')).toBeTruthy();
  });

  it('should validate maximum content length', () => {
    const longContent = 'a'.repeat(5001);
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: 'Title',
      content: longContent
    });

    expect(component.languageForm.get('content')?.hasError('maxlength')).toBeTruthy();
  });

  it('should populate form when editing translation', () => {
    fixture.componentRef.setInput('editingTranslation', mockInfo.languages[0]);
    component.ngOnChanges({
      editingTranslation: {
        currentValue: mockInfo.languages[0],
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.languageForm.value.languageId).toBe('lang-1');
    expect(component.languageForm.value.title).toBe('English Title');
    expect(component.languageForm.value.content).toBe('English Content');
  });

  it('should set languageId when activeLanguageTab changes and no translation exists', () => {
    fixture.componentRef.setInput('activeLanguageTab', 'lang-2');
    component.ngOnChanges({
      activeLanguageTab: {
        currentValue: 'lang-2',
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.languageForm.value.languageId).toBe('lang-2');
  });

  it('should clear form when activeLanguageTab is language with existing translation', () => {
    fixture.componentRef.setInput('activeLanguageTab', 'lang-1');
    component.ngOnChanges({
      activeLanguageTab: {
        currentValue: 'lang-1',
        previousValue: null,
        firstChange: false,
        isFirstChange: () => false
      }
    });

    expect(component.languageForm.value.languageId).toBeNull();
  });

  it('should emit submitTranslation with form data when valid', () => {
    vi.spyOn(component.submitTranslation, 'emit');
    
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: 'Polish Title',
      content: 'Polish Content'
    });

    component.onSubmit();

    expect(component.submitTranslation.emit).toHaveBeenCalledWith({
      languageId: 'lang-2',
      title: 'Polish Title',
      content: 'Polish Content'
    });
  });

  it('should not submit when form is invalid', () => {
    vi.spyOn(component.submitTranslation, 'emit');
    
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: '',
      content: ''
    });

    component.onSubmit();

    expect(component.submitTranslation.emit).not.toHaveBeenCalled();
  });

  it('should emit selectTab when tab is selected', () => {
    vi.spyOn(component.selectTab, 'emit');
    
    component.onSelectTab('lang-2');
    
    expect(component.selectTab.emit).toHaveBeenCalledWith('lang-2');
  });

  it('should emit addTranslation when onAddTranslation is called', () => {
    vi.spyOn(component.addTranslation, 'emit');
    
    component.onAddTranslation('lang-2');
    
    expect(component.addTranslation.emit).toHaveBeenCalledWith({
      info: mockInfo,
      languageId: 'lang-2'
    });
  });

  it('should emit editTranslation when translation is edited', () => {
    vi.spyOn(component.editTranslation, 'emit');
    const translation = mockInfo.languages[0];
    
    component.onEditTranslation(translation);
    
    expect(component.editTranslation.emit).toHaveBeenCalledWith(translation);
  });

  it('should emit deleteTranslation when translation is deleted', () => {
    vi.spyOn(component.deleteTranslation, 'emit');
    const translation = mockInfo.languages[0];
    
    component.onDeleteTranslation(translation);
    
    expect(component.deleteTranslation.emit).toHaveBeenCalledWith({
      info: mockInfo,
      translation
    });
  });

  it('should emit cancelTranslation', () => {
    vi.spyOn(component.cancelTranslation, 'emit');
    
    component.onCancelTranslation();
    
    expect(component.cancelTranslation.emit).toHaveBeenCalled();
  });

  it('should emit close event', () => {
    vi.spyOn(component.close, 'emit');
    
    component.onClose();
    
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should prevent default event behavior on submit', () => {
    const mockEvent = new Event('submit');
    vi.spyOn(mockEvent, 'preventDefault');
    
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: 'Title',
      content: 'Content'
    });

    component.onSubmit(mockEvent);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });

  it('should mark all fields as touched when submitting invalid form', () => {
    component.languageForm.patchValue({
      languageId: 'lang-2',
      title: '',
      content: ''
    });

    component.onSubmit();

    expect(component.languageForm.get('title')?.touched).toBeTruthy();
    expect(component.languageForm.get('content')?.touched).toBeTruthy();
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

  it('should display language tabs', () => {
    fixture.componentRef.setInput('show', true);
    fixture.componentRef.setInput('activeLanguageTab', 'lang-1');
    fixture.detectChanges();
    
    const tabs = fixture.nativeElement.querySelectorAll('.mat-mdc-tab');
    expect(tabs.length).toBe(mockLanguages.length);
  });
});
