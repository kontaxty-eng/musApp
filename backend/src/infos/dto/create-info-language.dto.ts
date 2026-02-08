import { IsString, IsNotEmpty, IsUUID, MaxLength } from 'class-validator';

export class CreateInfoLanguageDto {
  @IsUUID()
  @IsNotEmpty()
  languageId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  content: string;
}
