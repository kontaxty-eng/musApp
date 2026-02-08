import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfosService } from './infos.service';
import { InfosController } from './infos.controller';
import { Info } from './entities/info.entity';
import { InfoLanguage } from './entities/info-language.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Info, InfoLanguage]), AuthModule],
  controllers: [InfosController],
  providers: [InfosService],
})
export class InfosModule {}
