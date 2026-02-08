import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteAccountModalComponent } from './delete-account-modal.component';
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

describe('DeleteAccountModalComponent', () => {
  setupTestBed();
  let component: DeleteAccountModalComponent;
  let fixture: ComponentFixture<DeleteAccountModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteAccountModalComponent],
      providers: [getTranslateModule()]
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteAccountModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event when onClose is called', () => {
    vi.spyOn(component.close, 'emit');
    
    component.onClose();
    
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit confirm event when onConfirm is called', () => {
    vi.spyOn(component.confirm, 'emit');
    
    component.onConfirm();
    
    expect(component.confirm.emit).toHaveBeenCalled();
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

  it('should display warning message', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement as HTMLElement;
    const warningElement = compiled.querySelector('.warning-message');
    expect(warningElement).toBeTruthy();
  });

  it('should have cancel and confirm buttons', () => {
    fixture.componentRef.setInput('show', true);
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement as HTMLElement;
    const cancelButton = compiled.querySelector('.btn-cancel');
    const confirmButton = compiled.querySelector('.btn-delete-confirm');
    
    expect(cancelButton).toBeTruthy();
    expect(confirmButton).toBeTruthy();
  });

  it('should disable confirm button when deleting', () => {
    fixture.componentRef.setInput('show', true);
    fixture.componentRef.setInput('deleting', true);
    fixture.detectChanges();
    
    const confirmButton = fixture.nativeElement.querySelector('.btn-delete-confirm') as HTMLButtonElement;
    expect(confirmButton.disabled).toBeTruthy();
  });

  it('should not disable confirm button when not deleting', () => {
    fixture.componentRef.setInput('show', true);
    fixture.componentRef.setInput('deleting', false);
    fixture.detectChanges();
    
    const confirmButton = fixture.nativeElement.querySelector('.btn-delete-confirm') as HTMLButtonElement;
    expect(confirmButton.disabled).toBeFalsy();
  });
});
