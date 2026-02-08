import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Info } from '../../../services/infos.service';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-info-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule],
  templateUrl: './info-form-modal.component.html',
  styleUrls: ['./info-form-modal.component.scss']
})
export class InfoFormModalComponent implements OnChanges {
  @Input() show = false;
  @Input() editingInfo: Info | null = null;
  @Input() submitting = false;
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<{ title: string; content: string }>();

  infoForm: FormGroup;
  private isSubmitting = false;

  constructor() {
    this.infoForm = new FormGroup({
      title: new FormControl('', [Validators.required, Validators.maxLength(200)]),
      content: new FormControl('', [Validators.required, Validators.maxLength(5000)])
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['editingInfo'] && this.editingInfo) {
      this.infoForm.patchValue({
        title: this.editingInfo.title,
        content: this.editingInfo.content
      });
      this.isSubmitting = false;
    } else if (changes['show'] && this.show && !this.editingInfo) {
      this.infoForm.reset();
      this.isSubmitting = false;
    }
    
    if (changes['show'] && !this.show) {
      this.isSubmitting = false;
    }
    
    if (changes['submitting']) {
      if (!this.submitting && this.isSubmitting) {
        this.isSubmitting = false;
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

    if (this.infoForm.invalid || this.submitting || this.isSubmitting) {
      Object.keys(this.infoForm.controls).forEach(key => {
        this.infoForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;
    this.submit.emit(this.infoForm.value);
  }

  get title() { return this.infoForm.get('title'); }
  get content() { return this.infoForm.get('content'); }
}
