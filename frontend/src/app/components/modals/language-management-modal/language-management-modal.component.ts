import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Language } from '../../../services/languages.service';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';

export interface LanguageCrudData {
  code: string;
  name: string;
}

@Component({
  selector: 'app-language-management-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatListModule, MatDividerModule],
  templateUrl: './language-management-modal.component.html',
  styleUrls: ['./language-management-modal.component.scss']
})
export class LanguageManagementModalComponent implements OnChanges {
  @Input() show = false;
  @Input() languages: Language[] = [];
  @Input() editingLanguage: Language | null = null;
  @Input() submitting = false;
  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<LanguageCrudData>();
  @Output() update = new EventEmitter<{ id: string; data: LanguageCrudData }>();
  @Output() delete = new EventEmitter<string>();
  @Output() edit = new EventEmitter<Language>();
  @Output() cancelEdit = new EventEmitter<void>();

  languageCrudForm: FormGroup;

  constructor() {
    this.languageCrudForm = new FormGroup({
      code: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[a-z]{2,10}$/),
        Validators.minLength(2),
        Validators.maxLength(10)
      ]),
      name: new FormControl('', [Validators.required, Validators.maxLength(100)])
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['editingLanguage']) {
      if (this.editingLanguage) {
        this.languageCrudForm.patchValue({
          code: this.editingLanguage.code,
          name: this.editingLanguage.name
        });
      } else {
        this.languageCrudForm.reset();
      }
    }
    
    // Reset form when submission completes successfully (submitting goes from true to false)
    if (changes['submitting'] && changes['submitting'].previousValue === true && !this.submitting && !this.editingLanguage) {
      this.languageCrudForm.reset();
    }
  }

  onClose() {
    this.close.emit();
  }

  onEdit(language: Language) {
    this.edit.emit(language);
  }

  onCancelEdit() {
    this.cancelEdit.emit();
  }

  onDelete(languageId: string) {
    this.delete.emit(languageId);
  }

  onSubmit() {
    if (this.languageCrudForm.invalid) {
      Object.keys(this.languageCrudForm.controls).forEach(key => {
        this.languageCrudForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formData: LanguageCrudData = this.languageCrudForm.value;

    if (this.editingLanguage) {
      this.update.emit({ id: this.editingLanguage.id, data: formData });
    } else {
      this.create.emit(formData);
    }
  }

  get langCrudCode() { return this.languageCrudForm.get('code'); }
  get langCrudName() { return this.languageCrudForm.get('name'); }
}
