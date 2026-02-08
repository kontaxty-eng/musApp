import { TestBed } from '@angular/core/testing';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  setupTestBed();
  
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-theme');
    
    // Mock window.matchMedia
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
    
    TestBed.configureTestingModule({
      providers: [ThemeService],
    });

    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-theme');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with default theme when no saved preference', () => {
    expect(service.isDarkMode()).toBeDefined();
    expect(typeof service.isDarkMode()).toBe('boolean');
  });

  it('should toggle theme correctly', () => {
    const initial = service.isDarkMode();
    service.toggleTheme();
    
    expect(service.isDarkMode()).toBe(!initial);
    expect(localStorage.getItem('app-theme')).toBe(!initial ? 'dark' : 'light');
  });

  it('should toggle theme from light to dark', async () => {
    service.setTheme(false);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    service.toggleTheme();
    await new Promise(resolve => setTimeout(resolve, 50));
    
    expect(service.isDarkMode()).toBe(true);
    expect(localStorage.getItem('app-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
  });

  it('should toggle theme from dark to light', async () => {
    service.setTheme(true);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    service.toggleTheme();
    await new Promise(resolve => setTimeout(resolve, 50));
    
    expect(service.isDarkMode()).toBe(false);
    expect(localStorage.getItem('app-theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });

  it('should set dark theme', async () => {
    service.setTheme(true);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    expect(service.isDarkMode()).toBe(true);
    expect(localStorage.getItem('app-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
  });

  it('should set light theme', async () => {
    service.setTheme(false);
    await new Promise(resolve => setTimeout(resolve, 50));
    
    expect(service.isDarkMode()).toBe(false);
    expect(localStorage.getItem('app-theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });

  it('should apply theme to document', async () => {
    service.setTheme(true);
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
    
    service.setTheme(false);
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });
});
