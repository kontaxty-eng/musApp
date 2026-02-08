import { Test, TestingModule } from '@nestjs/testing';
import { InfosService } from './infos.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Info } from './entities/info.entity';
import { InfoLanguage } from './entities/info-language.entity';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('InfosService', () => {
  let service: InfosService;
  let infosRepository: Repository<Info>;
  let infoLanguagesRepository: Repository<InfoLanguage>;

  const mockUserId = 'user-123';
  const mockInfo: Partial<Info> = {
    id: 'info-1',
    title: 'Test Info',
    description: 'Test Description',
    userId: mockUserId,
    createdAt: new Date(),
    updatedAt: new Date(),
    languages: [],
  };

  const mockInfoLanguage: Partial<InfoLanguage> = {
    id: 'lang-1',
    infoId: 'info-1',
    languageId: 'language-1',
    title: 'Test Title',
    description: 'Test Description',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockInfosRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockInfoLanguagesRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InfosService,
        {
          provide: getRepositoryToken(Info),
          useValue: mockInfosRepository,
        },
        {
          provide: getRepositoryToken(InfoLanguage),
          useValue: mockInfoLanguagesRepository,
        },
      ],
    }).compile();

    service = module.get<InfosService>(InfosService);
    infosRepository = module.get<Repository<Info>>(getRepositoryToken(Info));
    infoLanguagesRepository = module.get<Repository<InfoLanguage>>(
      getRepositoryToken(InfoLanguage),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new info', async () => {
      const createInfoDto = {
        title: 'New Info',
        description: 'New Description',
      };

      const createdInfo = {
        ...createInfoDto,
        id: 'info-2',
        userId: mockUserId,
      };

      mockInfosRepository.create.mockReturnValue(createdInfo);
      mockInfosRepository.save.mockResolvedValue(createdInfo);

      const result = await service.create(createInfoDto, mockUserId);

      expect(mockInfosRepository.create).toHaveBeenCalledWith({
        ...createInfoDto,
        userId: mockUserId,
      });
      expect(mockInfosRepository.save).toHaveBeenCalledWith(createdInfo);
      expect(result).toEqual(createdInfo);
    });
  });

  describe('findAll', () => {
    it('should return all infos for a user', async () => {
      const infos = [mockInfo, { ...mockInfo, id: 'info-2' }];
      mockInfosRepository.find.mockResolvedValue(infos);

      const result = await service.findAll(mockUserId);

      expect(mockInfosRepository.find).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        order: { createdAt: 'DESC' },
        relations: ['languages'],
      });
      expect(result).toEqual(infos);
    });

    it('should return empty array if no infos exist', async () => {
      mockInfosRepository.find.mockResolvedValue([]);

      const result = await service.findAll(mockUserId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return an info by id and userId', async () => {
      mockInfosRepository.findOne.mockResolvedValue(mockInfo);

      const result = await service.findOne('info-1', mockUserId);

      expect(mockInfosRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'info-1', userId: mockUserId },
        relations: ['languages'],
      });
      expect(result).toEqual(mockInfo);
    });

    it('should throw NotFoundException if info not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('info-999', mockUserId)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('info-999', mockUserId)).rejects.toThrow(
        'Info with ID info-999 not found',
      );
    });

    it('should not return info from different user', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('info-1', 'different-user')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update an info', async () => {
      const updateInfoDto = {
        title: 'Updated Title',
        description: 'Updated Description',
      };

      const updatedInfo = { ...mockInfo, ...updateInfoDto };

      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfosRepository.save.mockResolvedValue(updatedInfo);

      const result = await service.update('info-1', updateInfoDto, mockUserId);

      expect(mockInfosRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'info-1', userId: mockUserId },
        relations: ['languages'],
      });
      expect(mockInfosRepository.save).toHaveBeenCalled();
      expect(result).toEqual(updatedInfo);
    });

    it('should throw NotFoundException if info not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('info-999', { title: 'Test' }, mockUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove an info', async () => {
      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfosRepository.remove.mockResolvedValue(mockInfo);

      await service.remove('info-1', mockUserId);

      expect(mockInfosRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'info-1', userId: mockUserId },
        relations: ['languages'],
      });
      expect(mockInfosRepository.remove).toHaveBeenCalledWith(mockInfo);
    });

    it('should throw NotFoundException if info not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('info-999', mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('addLanguage', () => {
    it('should add a language translation to an info', async () => {
      const createLanguageDto = {
        languageId: 'language-1',
        title: 'Translated Title',
        description: 'Translated Description',
      };

      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfoLanguagesRepository.findOne.mockResolvedValue(null);
      mockInfoLanguagesRepository.create.mockReturnValue(mockInfoLanguage);
      mockInfoLanguagesRepository.save.mockResolvedValue(mockInfoLanguage);

      const result = await service.addLanguage(
        'info-1',
        createLanguageDto,
        mockUserId,
      );

      expect(mockInfosRepository.findOne).toHaveBeenCalled();
      expect(mockInfoLanguagesRepository.findOne).toHaveBeenCalledWith({
        where: {
          infoId: 'info-1',
          languageId: createLanguageDto.languageId,
        },
      });
      expect(mockInfoLanguagesRepository.create).toHaveBeenCalledWith({
        ...createLanguageDto,
        infoId: 'info-1',
      });
      expect(result).toEqual(mockInfoLanguage);
    });

    it('should throw ConflictException if translation already exists', async () => {
      const createLanguageDto = {
        languageId: 'language-1',
        title: 'Title',
        description: 'Description',
      };

      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfoLanguagesRepository.findOne.mockResolvedValue(mockInfoLanguage);

      await expect(
        service.addLanguage('info-1', createLanguageDto, mockUserId),
      ).rejects.toThrow(ConflictException);
      await expect(
        service.addLanguage('info-1', createLanguageDto, mockUserId),
      ).rejects.toThrow('Translation for this language already exists');
    });

    it('should throw NotFoundException if info not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(
        service.addLanguage('info-999', {} as any, mockUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateLanguage', () => {
    it('should update a language translation', async () => {
      const updateLanguageDto = {
        title: 'Updated Title',
        description: 'Updated Description',
      };

      const updatedLanguage = { ...mockInfoLanguage, ...updateLanguageDto };

      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfoLanguagesRepository.findOne.mockResolvedValue(mockInfoLanguage);
      mockInfoLanguagesRepository.save.mockResolvedValue(updatedLanguage);

      const result = await service.updateLanguage(
        'info-1',
        'lang-1',
        updateLanguageDto,
        mockUserId,
      );

      expect(mockInfosRepository.findOne).toHaveBeenCalled();
      expect(mockInfoLanguagesRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'lang-1', infoId: 'info-1' },
      });
      expect(mockInfoLanguagesRepository.save).toHaveBeenCalled();
      expect(result).toEqual(updatedLanguage);
    });

    it('should throw NotFoundException if language not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfoLanguagesRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateLanguage('info-1', 'lang-999', {}, mockUserId),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.updateLanguage('info-1', 'lang-999', {}, mockUserId),
      ).rejects.toThrow('Language with ID lang-999 not found');
    });

    it('should throw NotFoundException if info not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateLanguage('info-999', 'lang-1', {}, mockUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeLanguage', () => {
    it('should remove a language translation', async () => {
      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfoLanguagesRepository.findOne.mockResolvedValue(mockInfoLanguage);
      mockInfoLanguagesRepository.remove.mockResolvedValue(mockInfoLanguage);

      await service.removeLanguage('info-1', 'lang-1', mockUserId);

      expect(mockInfosRepository.findOne).toHaveBeenCalled();
      expect(mockInfoLanguagesRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'lang-1', infoId: 'info-1' },
      });
      expect(mockInfoLanguagesRepository.remove).toHaveBeenCalledWith(
        mockInfoLanguage,
      );
    });

    it('should throw NotFoundException if language not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(mockInfo);
      mockInfoLanguagesRepository.findOne.mockResolvedValue(null);

      await expect(
        service.removeLanguage('info-1', 'lang-999', mockUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if info not found', async () => {
      mockInfosRepository.findOne.mockResolvedValue(null);

      await expect(
        service.removeLanguage('info-999', 'lang-1', mockUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
