import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';
import { Language } from './entities/language.entity';

@Injectable()
export class LanguagesService {
  constructor(
    @InjectRepository(Language)
    private languagesRepository: Repository<Language>,
  ) {}

  async create(
    createLanguageDto: CreateLanguageDto,
    userId: string,
  ): Promise<Language> {
    // Check if language code already exists for this user
    const existing = await this.languagesRepository.findOne({
      where: { userId, code: createLanguageDto.code },
    });

    if (existing) {
      throw new ConflictException(
        `Language with code '${createLanguageDto.code}' already exists`,
      );
    }

    const language = this.languagesRepository.create({
      ...createLanguageDto,
      userId,
    });
    return this.languagesRepository.save(language);
  }

  async findAll(userId: string): Promise<Language[]> {
    return this.languagesRepository.find({
      where: { userId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Language> {
    const language = await this.languagesRepository.findOne({
      where: { id, userId },
    });

    if (!language) {
      throw new NotFoundException(`Language with ID ${id} not found`);
    }

    return language;
  }

  async update(
    id: string,
    updateLanguageDto: UpdateLanguageDto,
    userId: string,
  ): Promise<Language> {
    const language = await this.findOne(id, userId);

    // Check for code conflict if code is being updated
    if (updateLanguageDto.code && updateLanguageDto.code !== language.code) {
      const existing = await this.languagesRepository.findOne({
        where: { userId, code: updateLanguageDto.code },
      });

      if (existing) {
        throw new ConflictException(
          `Language with code '${updateLanguageDto.code}' already exists`,
        );
      }
    }

    Object.assign(language, updateLanguageDto);
    return this.languagesRepository.save(language);
  }

  async remove(id: string, userId: string): Promise<void> {
    const language = await this.findOne(id, userId);
    await this.languagesRepository.remove(language);
  }
}
