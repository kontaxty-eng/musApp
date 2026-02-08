import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { LanguagesService, Language, CreateLanguageDto, UpdateLanguageDto } from './languages.service';
import { environment } from '../../environments/environment';

describe('LanguagesService', () => {
  setupTestBed();
  
  let service: LanguagesService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl || 'http://localhost:3000';

  const mockLanguage: Language = {
    id: 'lang-1',
    userId: 'user-1',
    code: 'en',
    name: 'English',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LanguagesService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(LanguagesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all languages', async () => {
    const languages = [mockLanguage];
    const promise = new Promise<Language[]>((resolve) => {
      service.getAll().subscribe((res) => {
        expect(res).toEqual(languages);
        resolve(res);
      });
    });

    httpMock.expectOne(`${apiUrl}/languages`).flush(languages);
    await promise;
  });

  it('should get one language', async () => {
    const promise = new Promise<Language>((resolve) => {
      service.getOne('lang-1').subscribe((res) => {
        expect(res).toEqual(mockLanguage);
        resolve(res);
      });
    });

    httpMock.expectOne(`${apiUrl}/languages/lang-1`).flush(mockLanguage);
    await promise;
  });

  it('should create language', async () => {
    const createDto: CreateLanguageDto = { code: 'es', name: 'Spanish' };
    const promise = new Promise<Language>((resolve) => {
      service.create(createDto).subscribe((res) => {
        expect(res).toEqual(mockLanguage);
        resolve(res);
      });
    });

    const req = httpMock.expectOne(`${apiUrl}/languages`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(createDto);
    req.flush(mockLanguage);
    await promise;
  });

  it('should update language', async () => {
    const updateDto: UpdateLanguageDto = { name: 'British English' };
    const promise = new Promise<Language>((resolve) => {
      service.update('lang-1', updateDto).subscribe((res) => {
        expect(res).toEqual(mockLanguage);
        resolve(res);
      });
    });

    const req = httpMock.expectOne(`${apiUrl}/languages/lang-1`);
    expect(req.request.method).toBe('PATCH');
    req.flush(mockLanguage);
    await promise;
  });

  it('should delete language', async () => {
    const promise = new Promise<void>((resolve) => {
      service.delete('lang-1').subscribe(() => resolve());
    });

    httpMock.expectOne(`${apiUrl}/languages/lang-1`).flush(null);
    await promise;
  });
});
