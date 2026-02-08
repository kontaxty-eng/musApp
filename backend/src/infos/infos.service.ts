import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInfoDto } from './dto/create-info.dto';
import { UpdateInfoDto } from './dto/update-info.dto';
import { CreateInfoLanguageDto } from './dto/create-info-language.dto';
import { UpdateInfoLanguageDto } from './dto/update-info-language.dto';
import { Info } from './entities/info.entity';
import { InfoLanguage } from './entities/info-language.entity';

@Injectable()
export class InfosService {
  constructor(
    @InjectRepository(Info)
    private infosRepository: Repository<Info>,
    @InjectRepository(InfoLanguage)
    private infoLanguagesRepository: Repository<InfoLanguage>,
  ) {}

  async create(createInfoDto: CreateInfoDto, userId: string): Promise<Info> {
    const info = this.infosRepository.create({
      ...createInfoDto,
      userId,
    });
    return this.infosRepository.save(info);
  }

  async findAll(userId: string): Promise<Info[]> {
    return this.infosRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      relations: ['languages'],
    });
  }

  async findOne(id: string, userId: string): Promise<Info> {
    const info = await this.infosRepository.findOne({
      where: { id, userId },
      relations: ['languages'],
    });

    if (!info) {
      throw new NotFoundException(`Info with ID ${id} not found`);
    }

    return info;
  }

  async update(
    id: string,
    updateInfoDto: UpdateInfoDto,
    userId: string,
  ): Promise<Info> {
    const info = await this.findOne(id, userId);

    Object.assign(info, updateInfoDto);
    return this.infosRepository.save(info);
  }

  async remove(id: string, userId: string): Promise<void> {
    const info = await this.findOne(id, userId);
    await this.infosRepository.remove(info);
  }

  // Language methods
  async addLanguage(
    infoId: string,
    createLanguageDto: CreateInfoLanguageDto,
    userId: string,
  ): Promise<InfoLanguage> {
    const info = await this.findOne(infoId, userId);

    // Check if translation already exists for this language
    const existingTranslation = await this.infoLanguagesRepository.findOne({
      where: { 
        infoId: info.id, 
        languageId: createLanguageDto.languageId 
      },
    });

    if (existingTranslation) {
      throw new ConflictException(
        `Translation for this language already exists. Please edit the existing translation instead.`
      );
    }

    const language = this.infoLanguagesRepository.create({
      ...createLanguageDto,
      infoId: info.id,
    });

    return this.infoLanguagesRepository.save(language);
  }

  async updateLanguage(
    infoId: string,
    languageId: string,
    updateLanguageDto: UpdateInfoLanguageDto,
    userId: string,
  ): Promise<InfoLanguage> {
    await this.findOne(infoId, userId);

    const language = await this.infoLanguagesRepository.findOne({
      where: { id: languageId, infoId },
    });

    if (!language) {
      throw new NotFoundException(`Language with ID ${languageId} not found`);
    }

    Object.assign(language, updateLanguageDto);
    return this.infoLanguagesRepository.save(language);
  }

  async removeLanguage(
    infoId: string,
    languageId: string,
    userId: string,
  ): Promise<void> {
    await this.findOne(infoId, userId);

    const language = await this.infoLanguagesRepository.findOne({
      where: { id: languageId, infoId },
    });

    if (!language) {
      throw new NotFoundException(`Language with ID ${languageId} not found`);
    }

    await this.infoLanguagesRepository.remove(language);
  }
}
