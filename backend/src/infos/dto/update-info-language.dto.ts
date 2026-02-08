import { PartialType } from '@nestjs/mapped-types';
import { CreateInfoLanguageDto } from './create-info-language.dto';

export class UpdateInfoLanguageDto extends PartialType(CreateInfoLanguageDto) {}
