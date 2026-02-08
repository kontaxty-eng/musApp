import { Component, OnInit, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Auth, User } from '../../services/auth';
import { InfosService, Info, InfoLanguage } from '../../services/infos.service';
import { LanguagesService, Language } from '../../services/languages.service';
import { ThemeService } from '../../services/theme.service';
import { InfoFormModalComponent } from '../modals/info-form-modal/info-form-modal.component';
import { ProfileEditModalComponent, ProfileData } from '../modals/profile-edit-modal/profile-edit-modal.component';
import { DeleteAccountModalComponent } from '../modals/delete-account-modal/delete-account-modal.component';
import { LanguageManagementModalComponent, LanguageCrudData } from '../modals/language-management-modal/language-management-modal.component';
import { InfoTranslationsModalComponent, TranslationData } from '../modals/info-translations-modal/info-translations-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    MatIconModule,
    MatSlideToggleModule,
    InfoFormModalComponent,
    ProfileEditModalComponent,
    DeleteAccountModalComponent,
    LanguageManagementModalComponent,
    InfoTranslationsModalComponent
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  user: User | null = null;
  loading = signal(false);
  infos = signal<Info[]>([]);
  currentLanguage: string = 'en';
  
  // Info form modal
  showInfoForm = false;
  editingInfo: Info | null = null;
  infoSubmitting = false;
  
  // Profile edit modal
  showProfileEdit = false;
  profileSubmitting = false;
  profileSuccess = false;
  profileError = '';
  
  // Delete account modal
  showDeleteConfirm = false;
  deleteSubmitting = false;

  // Info translations modal
  selectedInfo: Info | null = null;
  activeLanguageTab: string | null = null;
  showLanguageModal = false;
  editingTranslation: InfoLanguage | null = null;
  translationSubmitting = false;

  // Language management modal
  userLanguages = signal<Language[]>([]);
  showLanguageManagement = signal(false);
  editingUserLanguage: Language | null = null;
  languageCrudSubmitting = false;

  constructor(
    private authService: Auth,
    private infosService: InfosService,
    private languagesService: LanguagesService,
    private router: Router,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    public themeService: ThemeService
  ) {
    this.loadUserLanguages();
  }

  ngOnInit() {
    this.user = this.authService.getCurrentUser();
    this.loadInfos();
    this.currentLanguage = this.translate.getCurrentLang() || 'en';
  }

  loadInfos() {
    this.loading.set(true);
    this.infosService.getAll().subscribe({
      next: (infos) => {
        this.infos.set(infos);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading infos:', error);
        this.loading.set(false);
      }
    });
  }

  refreshSelectedInfo(infoId: string) {
    this.infosService.getAll().subscribe({
      next: (infos) => {
        this.infos.set(infos);
        const updatedInfo = infos.find(info => info.id === infoId);
        if (updatedInfo) {
          this.selectedInfo = updatedInfo;
        }
      },
      error: (error) => {
        console.error('Error refreshing info:', error);
      }
    });
  }

  loadUserLanguages() {
    this.languagesService.getAll().subscribe({
      next: (languages) => {
        this.userLanguages.set(languages);
      },
      error: (error) => {
        console.error('Error loading languages:', error);
      }
    });
  }

  switchLanguage(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const lang = selectElement.value;
    this.translate.use(lang);
    localStorage.setItem('language', lang);
    this.currentLanguage = lang;
  }

  logout() {
    this.loading.set(true);
    this.authService.logout().subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        this.authService.clearAuthAndRedirect();
        this.loading.set(false);
        this.router.navigate(['/login']);
      }
    });
  }

  // Info Form Modal Methods
  openAddInfoForm() {
    this.editingInfo = null;
    this.showInfoForm = true;
  }

  openEditInfoForm(info: Info) {
    this.editingInfo = info;
    this.showInfoForm = true;
  }

  closeInfoForm() {
    this.showInfoForm = false;
    this.editingInfo = null;
  }

  submitInfo(data: { title: string; content: string }) {
    if (this.infoSubmitting) {
      return;
    }
    
    this.infoSubmitting = true;
    const request = this.editingInfo
      ? this.infosService.update(this.editingInfo.id, data)
      : this.infosService.create(data);

    request.subscribe({
      next: () => {
        this.infoSubmitting = false;
        this.closeInfoForm();
        this.loadInfos();
      },
      error: (error) => {
        console.error('Error saving info:', error);
        this.infoSubmitting = false;
        this.translate.get('DASHBOARD.INFOS.LIST.SAVE_FAILED').subscribe(msg => alert(msg));
      }
    });
  }

  deleteInfo(info: Info) {
    this.translate.get('DASHBOARD.INFOS.LIST.DELETE_CONFIRM', { title: info.title }).subscribe(message => {
      if (!confirm(message)) return;

      this.infosService.delete(info.id).subscribe({
        next: () => this.loadInfos(),
        error: (error) => {
          console.error('Error deleting info:', error);
          this.translate.get('DASHBOARD.INFOS.LIST.DELETE_FAILED').subscribe(msg => alert(msg));
        }
      });
    });
  }

  // Profile Edit Modal Methods
  openProfileEdit() {
    this.profileSuccess = false;
    this.profileError = '';
    this.showProfileEdit = true;
  }

  closeProfileEdit() {
    this.showProfileEdit = false;
  }

  submitProfileUpdate(data: ProfileData) {
    // Prevent duplicate submissions
    if (this.profileSubmitting) {
      return;
    }

    this.profileSubmitting = true;
    this.profileSuccess = false;
    this.profileError = '';
    
    this.authService.updateProfile(data).subscribe({
      next: (response) => {
        this.profileSubmitting = false;
        this.user = response.user;
        // Use setTimeout to ensure the change from false to true is detected
        setTimeout(() => {
          this.profileSuccess = true;
          this.cdr.detectChanges();
        }, 0);
      },
      error: (error) => {
        this.profileSubmitting = false;
        console.error('Error updating profile:', error);
        this.translate.get('DASHBOARD.PROFILE_EDIT.ERRORS.UPDATE_FAILED').subscribe(msg => {
          this.profileError = msg;
          this.cdr.detectChanges();
        });
      }
    });
  }

  // Delete Account Modal Methods
  openDeleteConfirm() {
    this.showDeleteConfirm = true;
  }

  closeDeleteConfirm() {
    this.showDeleteConfirm = false;
  }

  confirmDeleteAccount() {
    this.deleteSubmitting = true;
    this.authService.deleteAccount().subscribe({
      next: () => {
        this.deleteSubmitting = false;
        this.translate.get('DASHBOARD.DELETE_ACCOUNT.SUCCESS').subscribe(msg => alert(msg));
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.deleteSubmitting = false;
        console.error('Error deleting account:', error);
        this.translate.get('DASHBOARD.DELETE_ACCOUNT.FAILED').subscribe(msg => alert(msg));
      }
    });
  }

  // Info Translations Modal Methods
  openTranslationsModal(info: Info) {
    this.selectedInfo = info;
    this.showLanguageModal = true;
    this.activeLanguageTab = info.languages?.[0]?.languageId || this.userLanguages()?.[0]?.id || null;
  }

  closeTranslationsModal() {
    this.showLanguageModal = false;
    this.selectedInfo = null;
    this.editingTranslation = null;
  }

  selectTranslationTab(languageId: string) {
    this.activeLanguageTab = languageId;
  }

  addTranslation(event: { info: Info; languageId: string }) {
    this.editingTranslation = null;
    this.activeLanguageTab = event.languageId;
  }

  editTranslation(translation: InfoLanguage) {
    this.editingTranslation = translation;
  }

  deleteTranslation(event: { info: Info; translation: InfoLanguage }) {
    const langName = event.translation.language?.name || 'this';
    if (!confirm(`Delete ${langName} translation?`)) return;

    this.infosService.deleteLanguage(event.info.id, event.translation.id).subscribe({
      next: () => {
        this.refreshSelectedInfo(event.info.id);
        if (this.editingTranslation?.id === event.translation.id) {
          this.editingTranslation = null;
        }
      },
      error: (error) => {
        console.error('Error deleting translation:', error);
        alert('Failed to delete translation');
      }
    });
  }

  submitTranslation(data: TranslationData) {
    if (!this.selectedInfo) return;

    this.translationSubmitting = true;
    const infoId = this.selectedInfo.id;

    const request = this.editingTranslation
      ? this.infosService.updateLanguage(infoId, this.editingTranslation.id, data)
      : this.infosService.addLanguage(infoId, data);

    request.subscribe({
      next: () => {
        this.translationSubmitting = false;
        this.refreshSelectedInfo(infoId);
        this.editingTranslation = null;
        this.activeLanguageTab = null;
      },
      error: (error) => {
        this.translationSubmitting = false;
        console.error('Error saving translation:', error);
        alert('Failed to save translation');
      }
    });
  }

  cancelTranslation() {
    this.editingTranslation = null;
    this.activeLanguageTab = null;
  }

  // Language Management Modal Methods
  openLanguageManagement() {
    this.showLanguageManagement.set(true);
  }

  closeLanguageManagement() {
    this.showLanguageManagement.set(false);
    this.editingUserLanguage = null;
  }

  editLanguage(language: Language) {
    this.editingUserLanguage = language;
  }

  cancelEditLanguage() {
    this.editingUserLanguage = null;
  }

  createLanguage(data: LanguageCrudData) {
    this.languageCrudSubmitting = true;
    this.languagesService.create(data).subscribe({
      next: (newLanguage) => {
        this.languageCrudSubmitting = false;
        // Add new language to existing list and sort by name
        const updatedLanguages = [...this.userLanguages(), newLanguage].sort((a, b) => 
          a.name.localeCompare(b.name)
        );
        this.userLanguages.set(updatedLanguages);
        this.editingUserLanguage = null;
      },
      error: (error) => {
        this.languageCrudSubmitting = false;
        console.error('Error creating language:', error);
        const msg = error.error?.message || 'Failed to add language';
        alert(msg);
      }
    });
  }

  updateLanguage(event: { id: string; data: LanguageCrudData }) {
    this.languageCrudSubmitting = true;
    this.languagesService.update(event.id, event.data).subscribe({
      next: () => {
        this.languageCrudSubmitting = false;
        this.loadUserLanguages();
        this.loadInfos();
        this.editingUserLanguage = null;
      },
      error: (error) => {
        this.languageCrudSubmitting = false;
        console.error('Error updating language:', error);
        const msg = error.error?.message || 'Failed to update language';
        alert(msg);
      }
    });
  }

  deleteLanguage(languageId: string) {
    const language = this.userLanguages().find(l => l.id === languageId);
    if (!language) return;

    if (!confirm(`Delete language "${language.name}" (${language.code})? This will also delete all translations using this language.`)) {
      return;
    }

    this.languagesService.delete(languageId).subscribe({
      next: () => {
        this.loadUserLanguages();
        this.loadInfos();
        if (this.editingUserLanguage?.id === languageId) {
          this.editingUserLanguage = null;
        }
      },
      error: (error) => {
        console.error('Error deleting language:', error);
        alert('Failed to delete language');
      }
    });
  }
}
