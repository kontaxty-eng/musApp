import { IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class CreateLanguageDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  @Matches(/^[a-z]{2,10}$/, { message: 'Language code must be 2-10 lowercase letters' })
  code: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
