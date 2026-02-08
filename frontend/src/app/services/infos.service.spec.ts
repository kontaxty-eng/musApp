import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { InfosService, Info, CreateInfoDto, UpdateInfoDto, CreateInfoLanguageDto, UpdateInfoLanguageDto, InfoLanguage } from './infos.service';
import { environment } from '../../environments/environment';

describe('InfosService', () => {
  setupTestBed();
  
  let service: InfosService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl || 'http://localhost:3000';

  const mockInfo: Info = {
    id: 'info-1',
    title: 'Test Info',
    content: 'Test Content',
    userId: 'user-1',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    languages: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [InfosService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(InfosService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all infos', async () => {
    const infos = [mockInfo];
    const promise = new Promise<Info[]>((resolve) => {
      service.getAll().subscribe((res) => {
        expect(res).toEqual(infos);
        resolve(res);
      });
    });

    httpMock.expectOne(`${apiUrl}/infos`).flush(infos);
    await promise;
  });

  it('should get one info', async () => {
    const promise = new Promise<Info>((resolve) => {
      service.getOne('info-1').subscribe((res) => {
        expect(res).toEqual(mockInfo);
        resolve(res);
      });
    });

    httpMock.expectOne(`${apiUrl}/infos/info-1`).flush(mockInfo);
    await promise;
  });

  it('should create info', async () => {
    const createDto: CreateInfoDto = { title: 'New Info', content: 'New Content' };
    const promise = new Promise<Info>((resolve) => {
      service.create(createDto).subscribe((res) => {
        expect(res).toEqual(mockInfo);
        resolve(res);
      });
    });

    const req = httpMock.expectOne(`${apiUrl}/infos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(createDto);
    req.flush(mockInfo);
    await promise;
  });

  it('should update info', async () => {
    const updateDto: UpdateInfoDto = { title: 'Updated' };
    const promise = new Promise<Info>((resolve) => {
      service.update('info-1', updateDto).subscribe((res) => {
        expect(res).toEqual(mockInfo);
        resolve(res);
      });
    });

    const req = httpMock.expectOne(`${apiUrl}/infos/info-1`);
    expect(req.request.method).toBe('PATCH');
    req.flush(mockInfo);
    await promise;
  });

  it('should delete info', async () => {
    const promise = new Promise<void>((resolve) => {
      service.delete('info-1').subscribe(() => resolve());
    });

    httpMock.expectOne(`${apiUrl}/infos/info-1`).flush(null);
    await promise;
  });

  it('should add language to info', async () => {
    const dto: CreateInfoLanguageDto = { languageId: 'lang-1', title: 'Title', content: 'Content' };
    const mockLang: InfoLanguage = { id: '1', infoId: 'info-1', languageId: 'lang-1', title: 'Title', content: 'Content', language: { id: 'lang-1', userId: 'user-1', code: 'en', name: 'English', createdAt: '', updatedAt: '' }, createdAt: '', updatedAt: '' };
    
    const promise = new Promise<InfoLanguage>((resolve) => {
      service.addLanguage('info-1', dto).subscribe((res) => {
        expect(res).toEqual(mockLang);
        resolve(res);
      });
    });

    httpMock.expectOne(`${apiUrl}/infos/info-1/languages`).flush(mockLang);
    await promise;
  });

  it('should update info language', async () => {
    const dto: UpdateInfoLanguageDto = { title: 'Updated Title' };
    const mockLang: InfoLanguage = { id: '1', infoId: 'info-1', languageId: 'lang-1', title: 'Updated Title', content: 'Content', language: { id: 'lang-1', userId: 'user-1', code: 'en', name: 'English', createdAt: '', updatedAt: '' }, createdAt: '', updatedAt: '' };
    
    const promise = new Promise<InfoLanguage>((resolve) => {
      service.updateLanguage('info-1', 'lang-1', dto).subscribe((res) => {
        expect(res).toEqual(mockLang);
        resolve(res);
      });
    });

    httpMock.expectOne(`${apiUrl}/infos/info-1/languages/lang-1`).flush(mockLang);
    await promise;
  });

  it('should delete info language', async () => {
    const promise = new Promise<void>((resolve) => {
      service.deleteLanguage('info-1', 'lang-1').subscribe(() => resolve());
    });

    httpMock.expectOne(`${apiUrl}/infos/info-1/languages/lang-1`).flush(null);
    await promise;
  });
});
