import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

export interface ProfileData {
  name: string;
  email: string;
  password?: string;
}

@Component({
  selector: 'app-profile-edit-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule],
  templateUrl: './profile-edit-modal.component.html',
  styleUrls: ['./profile-edit-modal.component.scss']
})
export class ProfileEditModalComponent implements OnChanges {
  @Input() show = false;
  @Input() user: any = null;
  @Input() submitting = false;
  @Input() success = false;
  @Input() errorMessage = '';
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<ProfileData>();

  profileForm: FormGroup;
  private isSubmitting = false;
  successMessage: string = '';

  constructor(
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    this.profileForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.minLength(8)])
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['show']) {
      if (this.show && this.user) {
        // Modal is opening - populate form and clear messages
        this.profileForm.patchValue({
          name: this.user.name,
          email: this.user.email,
          password: ''
        });
        this.isSubmitting = false;
        this.successMessage = '';
      } else if (!this.show) {
        // Modal is closing - reset state
        this.isSubmitting = false;
        this.successMessage = '';
      }
    }
    
    // Reset local flag when parent submission completes
    if (changes['submitting']) {
      if (!this.submitting && this.isSubmitting) {
        this.isSubmitting = false;
      }
    }

    // Show success message when success flag changes to true
    if (changes['success']) {
      const currentValue = changes['success'].currentValue;
      if (currentValue === true) {
        this.translate.get('DASHBOARD.PROFILE_EDIT.SUCCESS').subscribe(msg => {
          this.successMessage = msg;
          this.cdr.detectChanges();
          // Clear password field on success
          this.profileForm.patchValue({ password: '' });
          // Clear success message after 3 seconds
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 3000);
        });
      }
    }
  }

  onClose() {
    this.close.emit();
  }

  onSubmit(event?: Event) {
    if (event) {
      event.preventDefault();
    }

    if (this.profileForm.invalid || this.submitting || this.isSubmitting) {
      Object.keys(this.profileForm.controls).forEach(key => {
        this.profileForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;

    const formData: ProfileData = {
      name: this.profileForm.value.name,
      email: this.profileForm.value.email
    };

    // Only include password if it's not empty
    const password = this.profileForm.value.password;
    if (password && password.trim()) {
      formData.password = password;
    }

    this.submit.emit(formData);
  }

  get profileName() { return this.profileForm.get('name'); }
  get profileEmail() { return this.profileForm.get('email'); }
  get profilePassword() { return this.profileForm.get('password'); }
}
