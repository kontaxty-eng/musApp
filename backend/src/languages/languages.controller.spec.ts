import { Test, TestingModule } from '@nestjs/testing';
import { LanguagesController } from './languages.controller';
import { LanguagesService } from './languages.service';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';

describe('LanguagesController', () => {
  let controller: LanguagesController;
  let service: LanguagesService;

  const mockUser = {
    userId: 'user-123',
    email: 'test@example.com',
  };

  const mockRequest = {
    user: mockUser,
  } as any;

  const mockLanguage = {
    id: 'lang-1',
    userId: mockUser.userId,
    name: 'English',
    code: 'en',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockLanguagesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LanguagesController],
      providers: [
        {
          provide: LanguagesService,
          useValue: mockLanguagesService,
        },
      ],
    }).compile();

    controller = module.get<LanguagesController>(LanguagesController);
    service = module.get<LanguagesService>(LanguagesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new language', async () => {
      const createDto: CreateLanguageDto = {
        name: 'Spanish',
        code: 'es',
        isActive: true,
      };

      mockLanguagesService.create.mockResolvedValue({
        ...mockLanguage,
        ...createDto,
      });

      const result = await controller.create(createDto, mockRequest);

      expect(service.create).toHaveBeenCalledWith(createDto, mockUser.userId);
      expect(result.name).toBe('Spanish');
      expect(result.code).toBe('es');
    });
  });

  describe('findAll', () => {
    it('should return all languages for user', async () => {
      const languages = [mockLanguage];
      mockLanguagesService.findAll.mockResolvedValue(languages);

      const result = await controller.findAll(mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(mockUser.userId);
      expect(result).toEqual(languages);
    });

    it('should return empty array when no languages exist', async () => {
      mockLanguagesService.findAll.mockResolvedValue([]);

      const result = await controller.findAll(mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(mockUser.userId);
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a single language', async () => {
      mockLanguagesService.findOne.mockResolvedValue(mockLanguage);

      const result = await controller.findOne('lang-1', mockRequest);

      expect(service.findOne).toHaveBeenCalledWith('lang-1', mockUser.userId);
      expect(result).toEqual(mockLanguage);
    });
  });

  describe('update', () => {
    it('should update a language', async () => {
      const updateDto: UpdateLanguageDto = {
        name: 'British English',
        isActive: false,
      };

      const updatedLanguage = { ...mockLanguage, ...updateDto };
      mockLanguagesService.update.mockResolvedValue(updatedLanguage);

      const result = await controller.update('lang-1', updateDto, mockRequest);

      expect(service.update).toHaveBeenCalledWith('lang-1', updateDto, mockUser.userId);
      expect(result.name).toBe('British English');
      expect(result.isActive).toBe(false);
    });

    it('should update only code field', async () => {
      const updateDto: UpdateLanguageDto = {
        code: 'en-GB',
      };

      const updatedLanguage = { ...mockLanguage, code: 'en-GB' };
      mockLanguagesService.update.mockResolvedValue(updatedLanguage);

      const result = await controller.update('lang-1', updateDto, mockRequest);

      expect(service.update).toHaveBeenCalledWith('lang-1', updateDto, mockUser.userId);
      expect(result.code).toBe('en-GB');
    });
  });

  describe('remove', () => {
    it('should remove a language', async () => {
      mockLanguagesService.remove.mockResolvedValue(undefined);

      const result = await controller.remove('lang-1', mockRequest);

      expect(service.remove).toHaveBeenCalledWith('lang-1', mockUser.userId);
      expect(result).toBeUndefined();
    });
  });
});
