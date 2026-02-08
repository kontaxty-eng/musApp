import { Test, TestingModule } from '@nestjs/testing';
import { LanguagesService } from './languages.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Language } from './entities/language.entity';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('LanguagesService', () => {
  let service: LanguagesService;
  let repository: Repository<Language>;

  const mockUserId = 'user-123';
  const mockLanguage: Partial<Language> = {
    id: 'lang-1',
    userId: mockUserId,
    code: 'en',
    name: 'English',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LanguagesService,
        {
          provide: getRepositoryToken(Language),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<LanguagesService>(LanguagesService);
    repository = module.get<Repository<Language>>(
      getRepositoryToken(Language),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new language', async () => {
      const createLanguageDto = {
        code: 'fr',
        name: 'French',
      };

      const createdLanguage = {
        ...createLanguageDto,
        id: 'lang-2',
        userId: mockUserId,
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(createdLanguage);
      mockRepository.save.mockResolvedValue(createdLanguage);

      const result = await service.create(createLanguageDto, mockUserId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { userId: mockUserId, code: createLanguageDto.code },
      });
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createLanguageDto,
        userId: mockUserId,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(createdLanguage);
      expect(result).toEqual(createdLanguage);
    });

    it('should throw ConflictException if language code already exists', async () => {
      const createLanguageDto = {
        code: 'en',
        name: 'English',
      };

      mockRepository.findOne.mockResolvedValue(mockLanguage);

      await expect(
        service.create(createLanguageDto, mockUserId),
      ).rejects.toThrow(ConflictException);
      await expect(
        service.create(createLanguageDto, mockUserId),
      ).rejects.toThrow("Language with code 'en' already exists");
    });
  });

  describe('findAll', () => {
    it('should return all languages for a user ordered by name', async () => {
      const languages = [
        mockLanguage,
        { ...mockLanguage, id: 'lang-2', code: 'fr', name: 'French' },
      ];
      mockRepository.find.mockResolvedValue(languages);

      const result = await service.findAll(mockUserId);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        order: { name: 'ASC' },
      });
      expect(result).toEqual(languages);
    });

    it('should return empty array if no languages exist', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll(mockUserId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a language by id and userId', async () => {
      mockRepository.findOne.mockResolvedValue(mockLanguage);

      const result = await service.findOne('lang-1', mockUserId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'lang-1', userId: mockUserId },
      });
      expect(result).toEqual(mockLanguage);
    });

    it('should throw NotFoundException if language not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('lang-999', mockUserId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('lang-999', mockUserId)).rejects.toThrow(
        'Language with ID lang-999 not found',
      );
    });

    it('should not return language from different user', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.findOne('lang-1', 'different-user'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a language', async () => {
      const updateLanguageDto = {
        name: 'British English',
      };

      const updatedLanguage = { ...mockLanguage, ...updateLanguageDto };

      mockRepository.findOne.mockResolvedValue(mockLanguage);
      mockRepository.save.mockResolvedValue(updatedLanguage);

      const result = await service.update('lang-1', updateLanguageDto, mockUserId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'lang-1', userId: mockUserId },
      });
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(updatedLanguage);
    });

    it('should update language code if not conflicting', async () => {
      const updateLanguageDto = {
        code: 'en-GB',
        name: 'British English',
      };

      const updatedLanguage = { ...mockLanguage, ...updateLanguageDto };

      mockRepository.findOne
        .mockResolvedValueOnce(mockLanguage) // First call in findOne
        .mockResolvedValueOnce(null); // Check for existing code

      mockRepository.save.mockResolvedValue(updatedLanguage);

      const result = await service.update('lang-1', updateLanguageDto, mockUserId);

      expect(mockRepository.findOne).toHaveBeenCalledTimes(2);
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(updatedLanguage);
    });

    it('should throw ConflictException if new code already exists', async () => {
      const updateLanguageDto = {
        code: 'fr',
      };

      const existingFrench = {
        ...mockLanguage,
        id: 'lang-2',
        code: 'fr',
        name: 'French',
      };

      mockRepository.findOne
        .mockResolvedValueOnce(mockLanguage) // First call in findOne
        .mockResolvedValueOnce(existingFrench); // Check for existing code

      await expect(
        service.update('lang-1', updateLanguageDto, mockUserId),
      ).rejects.toThrow(ConflictException);
      await expect(
        service.update('lang-1', updateLanguageDto, mockUserId),
      ).rejects.toThrow("Language with code 'fr' already exists");
    });

    it('should update language without code if only name changes', async () => {
      const updateLanguageDto = {
        name: 'Updated English', // Only updating name, not code
      };

      const updatedLanguage = { ...mockLanguage, name: 'Updated English' };

      // Only one findOne call since we're not changing the code
      mockRepository.findOne.mockResolvedValue(mockLanguage);
      mockRepository.save.mockResolvedValue(updatedLanguage);

      const result = await service.update('lang-1', updateLanguageDto, mockUserId);

      // Should only call findOne once (in findOne method, not for conflict check)
      expect(mockRepository.findOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(updatedLanguage);
    });

    it('should throw NotFoundException if language not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('lang-999', { name: 'Test' }, mockUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a language', async () => {
      mockRepository.findOne.mockResolvedValue(mockLanguage);
      mockRepository.remove.mockResolvedValue(mockLanguage);

      await service.remove('lang-1', mockUserId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'lang-1', userId: mockUserId },
      });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockLanguage);
    });

    it('should throw NotFoundException if language not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('lang-999', mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
