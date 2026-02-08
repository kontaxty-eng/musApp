import { Test, TestingModule } from '@nestjs/testing';
import { InfosController } from './infos.controller';
import { InfosService } from './infos.service';
import { CreateInfoDto } from './dto/create-info.dto';
import { UpdateInfoDto } from './dto/update-info.dto';
import { CreateInfoLanguageDto } from './dto/create-info-language.dto';
import { UpdateInfoLanguageDto } from './dto/update-info-language.dto';

describe('InfosController', () => {
  let controller: InfosController;
  let service: InfosService;

  const mockUser = {
    userId: 'user-123',
    email: 'test@example.com',
  };

  const mockRequest = {
    user: mockUser,
  } as any;

  const mockInfo = {
    id: 'info-1',
    userId: mockUser.userId,
    name: 'Test Info',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    languages: [],
  };

  const mockInfosService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    addLanguage: jest.fn(),
    updateLanguage: jest.fn(),
    removeLanguage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InfosController],
      providers: [
        {
          provide: InfosService,
          useValue: mockInfosService,
        },
      ],
    }).compile();

    controller = module.get<InfosController>(InfosController);
    service = module.get<InfosService>(InfosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new info', async () => {
      const createDto: CreateInfoDto = {
        name: 'New Info',
        isActive: true,
      };

      mockInfosService.create.mockResolvedValue(mockInfo);

      const result = await controller.create(createDto, mockRequest);

      expect(service.create).toHaveBeenCalledWith(createDto, mockUser.userId);
      expect(result).toEqual(mockInfo);
    });
  });

  describe('findAll', () => {
    it('should return all infos for user', async () => {
      const infos = [mockInfo];
      mockInfosService.findAll.mockResolvedValue(infos);

      const result = await controller.findAll(mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(mockUser.userId);
      expect(result).toEqual(infos);
    });

    it('should return empty array when no infos exist', async () => {
      mockInfosService.findAll.mockResolvedValue([]);

      const result = await controller.findAll(mockRequest);

      expect(service.findAll).toHaveBeenCalledWith(mockUser.userId);
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a single info', async () => {
      mockInfosService.findOne.mockResolvedValue(mockInfo);

      const result = await controller.findOne('info-1', mockRequest);

      expect(service.findOne).toHaveBeenCalledWith('info-1', mockUser.userId);
      expect(result).toEqual(mockInfo);
    });
  });

  describe('update', () => {
    it('should update an info', async () => {
      const updateDto: UpdateInfoDto = {
        name: 'Updated Info',
        isActive: false,
      };

      const updatedInfo = { ...mockInfo, ...updateDto };
      mockInfosService.update.mockResolvedValue(updatedInfo);

      const result = await controller.update('info-1', updateDto, mockRequest);

      expect(service.update).toHaveBeenCalledWith('info-1', updateDto, mockUser.userId);
      expect(result).toEqual(updatedInfo);
    });
  });

  describe('remove', () => {
    it('should remove an info', async () => {
      mockInfosService.remove.mockResolvedValue(undefined);

      const result = await controller.remove('info-1', mockRequest);

      expect(service.remove).toHaveBeenCalledWith('info-1', mockUser.userId);
      expect(result).toBeUndefined();
    });
  });

  describe('addLanguage', () => {
    it('should add a language to info', async () => {
      const createLanguageDto: CreateInfoLanguageDto = {
        languageId: 'lang-1',
        name: 'Spanish',
        value: 'Valor',
      };

      const infoWithLanguage = {
        ...mockInfo,
        languages: [createLanguageDto],
      };

      mockInfosService.addLanguage.mockResolvedValue(infoWithLanguage);

      const result = await controller.addLanguage('info-1', createLanguageDto, mockRequest);

      expect(service.addLanguage).toHaveBeenCalledWith('info-1', createLanguageDto, mockUser.userId);
      expect(result).toEqual(infoWithLanguage);
    });
  });

  describe('updateLanguage', () => {
    it('should update a language in info', async () => {
      const updateLanguageDto: UpdateInfoLanguageDto = {
        name: 'French',
        value: 'Valeur',
      };

      const updatedInfo = {
        ...mockInfo,
        languages: [updateLanguageDto],
      };

      mockInfosService.updateLanguage.mockResolvedValue(updatedInfo);

      const result = await controller.updateLanguage('info-1', 'lang-1', updateLanguageDto, mockRequest);

      expect(service.updateLanguage).toHaveBeenCalledWith('info-1', 'lang-1', updateLanguageDto, mockUser.userId);
      expect(result).toEqual(updatedInfo);
    });
  });

  describe('removeLanguage', () => {
    it('should remove a language from info', async () => {
      mockInfosService.removeLanguage.mockResolvedValue(mockInfo);

      const result = await controller.removeLanguage('info-1', 'lang-1', mockRequest);

      expect(service.removeLanguage).toHaveBeenCalledWith('info-1', 'lang-1', mockUser.userId);
      expect(result).toEqual(mockInfo);
    });
  });
});
