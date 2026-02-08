import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Info, InfoLanguage } from '../../../services/infos.service';
import { Language } from '../../../services/languages.service';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';

export interface TranslationData {
  languageId: string;
  title: string;
  content: string;
}

@Component({
  selector: 'app-info-translations-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatTabsModule, MatChipsModule, MatCardModule],
  templateUrl: './info-translations-modal.component.html',
  styleUrls: ['./info-translations-modal.component.scss']
})
export class InfoTranslationsModalComponent implements OnChanges {
  @Input() show = false;
  @Input() info: Info | null = null;
  @Input() languages: Language[] = [];
  @Input() activeLanguageTab: string | null = null;
  @Input() editingTranslation: InfoLanguage | null = null;
  @Input() submitting = false;
  @Output() close = new EventEmitter<void>();
  @Output() selectTab = new EventEmitter<string>();
  @Output() addTranslation = new EventEmitter<{ info: Info; languageId: string }>();
  @Output() editTranslation = new EventEmitter<InfoLanguage>();
  @Output() deleteTranslation = new EventEmitter<{ info: Info; translation: InfoLanguage }>();
  @Output() submitTranslation = new EventEmitter<TranslationData>();
  @Output() cancelTranslation = new EventEmitter<void>();

  languageForm: FormGroup;

  constructor() {
    this.languageForm = new FormGroup({
      languageId: new FormControl('', [Validators.required]),
      title: new FormControl('', [Validators.required, Validators.maxLength(200)]),
      content: new FormControl('', [Validators.required, Validators.maxLength(5000)])
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['editingTranslation']) {
      if (this.editingTranslation) {
        this.languageForm.patchValue({
          languageId: this.editingTranslation.languageId,
          title: this.editingTranslation.title,
          content: this.editingTranslation.content
        });
      } else if (this.activeLanguageTab && !this.hasLanguage(this.activeLanguageTab)) {
        // Only reset form for new translation if no translation exists
        this.languageForm.reset({
          languageId: this.activeLanguageTab,
          title: '',
          content: ''
        });
      } else {
        // Clear form completely
        this.languageForm.reset();
      }
    }
    
    if (changes['activeLanguageTab']) {
      if (this.activeLanguageTab && !this.editingTranslation && !this.hasLanguage(this.activeLanguageTab)) {
        // Only set languageId when tab changes, we're not editing, and no translation exists
        this.languageForm.patchValue({
          languageId: this.activeLanguageTab
        });
      } else if (!this.activeLanguageTab) {
        // Clear form when tab is cleared
        this.languageForm.reset();
      } else if (this.activeLanguageTab && this.hasLanguage(this.activeLanguageTab)) {
        // Clear form if switching to a language that already has a translation
        this.languageForm.reset();
      }
    }
  }

  onClose() {
    this.close.emit();
  }

  onSelectTab(languageId: string) {
    this.selectTab.emit(languageId);
  }

  onTabChange(index: number) {
    if (this.languages[index]) {
      this.selectTab.emit(this.languages[index].id);
    }
  }

  onAddTranslation(languageId: string) {
    if (this.info) {
      this.addTranslation.emit({ info: this.info, languageId });
    }
  }

  onEditTranslation(translation: InfoLanguage) {
    this.editTranslation.emit(translation);
  }

  onDeleteTranslation(translation: InfoLanguage) {
    if (this.info) {
      this.deleteTranslation.emit({ info: this.info, translation });
    }
  }

  onCancelTranslation() {
    this.cancelTranslation.emit();
  }

  onSubmit(event?: Event) {
    if (event) {
      event.preventDefault();
    }
    
    if (this.languageForm.invalid) {
      Object.keys(this.languageForm.controls).forEach(key => {
        this.languageForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.submitTranslation.emit(this.languageForm.value);
  }

  hasLanguage(languageId: string): boolean {
    return !!this.info?.languages?.some(l => l.languageId === languageId);
  }

  getTranslation(languageId: string): InfoLanguage | undefined {
    return this.info?.languages?.find(l => l.languageId === languageId);
  }

  get langTitle() { return this.languageForm.get('title'); }
  get langContent() { return this.languageForm.get('content'); }
}
