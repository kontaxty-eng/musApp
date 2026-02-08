import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Dashboard } from './dashboard';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Auth } from '../../services/auth';
import { InfosService } from '../../services/infos.service';
import { LanguagesService } from '../../services/languages.service';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

describe('Dashboard Component', () => {
  setupTestBed();
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let authServiceMock: any;
  let infosServiceMock: any;
  let languagesServiceMock: any;

  const mockUser = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    isVerified: true,
  };

  const mockInfo = {
    id: '1',
    title: 'Test Info',
    content: 'Test Content',
    userId: '1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    languages: [],
  };

  const mockLanguage = {
    id: '1',
    userId: '1',
    code: 'en',
    name: 'English',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(async () => {
    // Mock window.matchMedia for ThemeService
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    authServiceMock = {
      getCurrentUser: vi.fn().mockReturnValue(mockUser),
      logout: vi.fn().mockReturnValue(of(void 0)),
      updateProfile: vi.fn(),
      deleteAccount: vi.fn(),
      clearAuthAndRedirect: vi.fn(),
    };
    
    infosServiceMock = {
      getAll: vi.fn().mockReturnValue(of([mockInfo])),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      addLanguage: vi.fn(),
      updateLanguage: vi.fn(),
      deleteLanguage: vi.fn(),
    };
    
    languagesServiceMock = {
      getAll: vi.fn().mockReturnValue(of([mockLanguage])),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Dashboard, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: authServiceMock },
        { provide: InfosService, useValue: infosServiceMock },
        { provide: LanguagesService, useValue: languagesServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
    expect(component.userLanguages()).toEqual([mockLanguage]);
  });

  it('should initialize user on ngOnInit', () => {
    component.ngOnInit();
    expect(component.user).toEqual(mockUser);
  });

  it('should load infos on ngOnInit', () => {
    component.ngOnInit();
    expect(infosServiceMock.getAll).toHaveBeenCalled();
    expect(component.infos()).toEqual([mockInfo]);
  });

  it('should load user languages', () => {
    expect(languagesServiceMock.getAll).toHaveBeenCalled();
    expect(component.userLanguages()).toEqual([mockLanguage]);
  });

  describe('Info Modal', () => {
    it('should open add info form', () => {
      component.openAddInfoForm();
      expect(component.showInfoForm).toBe(true);
      expect(component.editingInfo).toBeNull();
    });

    it('should open edit info form', () => {
      component.openEditInfoForm(mockInfo);
      expect(component.showInfoForm).toBe(true);
      expect(component.editingInfo).toEqual(mockInfo);
    });

    it('should close info form', () => {
      component.showInfoForm = true;
      component.editingInfo = mockInfo;
      component.closeInfoForm();
      expect(component.showInfoForm).toBe(false);
      expect(component.editingInfo).toBeNull();
    });

    it('should submit new info', () => {
      infosServiceMock.create.mockReturnValue(of(mockInfo));
      const data = { title: 'New', content: 'Content' };
      
      component.submitInfo(data);
      
      expect(infosServiceMock.create).toHaveBeenCalledWith(data);
    });

    it('should submit updated info', () => {
      component.editingInfo = mockInfo;
      infosServiceMock.update.mockReturnValue(of(mockInfo));
      const data = { title: 'Updated', content: 'Content' };
      
      component.submitInfo(data);
      
      expect(infosServiceMock.update).toHaveBeenCalledWith(mockInfo.id, data);
    });
  });

  describe('Profile Modal', () => {
    it('should open profile edit modal', () => {
      component.openProfileEdit();
      expect(component.showProfileEdit).toBe(true);
    });

    it('should close profile edit modal', () => {
      component.showProfileEdit = true;
      component.closeProfileEdit();
      expect(component.showProfileEdit).toBe(false);
    });

    it('should submit profile update', () => {
      authServiceMock.updateProfile.mockReturnValue(of({ user: mockUser }));
      const data = { name: 'Updated', email: 'new@example.com' };
      
      component.submitProfileUpdate(data);
      
      expect(authServiceMock.updateProfile).toHaveBeenCalledWith(data);
    });
  });

  describe('Delete Account Modal', () => {
    it('should open delete confirmation', () => {
      component.openDeleteConfirm();
      expect(component.showDeleteConfirm).toBe(true);
    });

    it('should close delete confirmation', () => {
      component.showDeleteConfirm = true;
      component.closeDeleteConfirm();
      expect(component.showDeleteConfirm).toBe(false);
    });
  });

  describe('Language Management', () => {
    it('should open language management modal', () => {
      component.openLanguageManagement();
      expect(component.showLanguageManagement()).toBe(true);
    });

    it('should close language management modal', () => {
      component.showLanguageManagement.set(true);
      component.closeLanguageManagement();
      expect(component.showLanguageManagement()).toBe(false);
    });

    it('should create new language', () => {
      languagesServiceMock.create.mockReturnValue(of(mockLanguage));
      const data = { code: 'fr', name: 'French' };
      
      component.createLanguage(data);
      
      expect(languagesServiceMock.create).toHaveBeenCalledWith(data);
    });

    it('should delete language', () => {
      languagesServiceMock.delete.mockReturnValue(of(void 0));
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      
      component.deleteLanguage(mockLanguage.id);
      
      expect(languagesServiceMock.delete).toHaveBeenCalledWith(mockLanguage.id);
    });
  });

  describe('Logout', () => {
    it('should logout successfully', () => {
      authServiceMock.logout.mockReturnValue(of(void 0));
      const navigateSpy = vi.spyOn(component['router'], 'navigate');
      
      component.logout();
      
      expect(authServiceMock.logout).toHaveBeenCalled();
    });
  });
});
