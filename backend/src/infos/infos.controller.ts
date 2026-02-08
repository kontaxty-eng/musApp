import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { InfosService } from './infos.service';
import { CreateInfoDto } from './dto/create-info.dto';
import { UpdateInfoDto } from './dto/update-info.dto';
import { CreateInfoLanguageDto } from './dto/create-info-language.dto';
import { UpdateInfoLanguageDto } from './dto/update-info-language.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

interface RequestWithUser extends Request {
  user: { userId: string; email: string };
}

@Controller('infos')
@UseGuards(JwtAuthGuard)
export class InfosController {
  constructor(private readonly infosService: InfosService) {}

  @Post()
  create(@Body() createInfoDto: CreateInfoDto, @Req() req: RequestWithUser) {
    return this.infosService.create(createInfoDto, req.user.userId);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.infosService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.infosService.findOne(id, req.user.userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateInfoDto: UpdateInfoDto,
    @Req() req: RequestWithUser,
  ) {
    return this.infosService.update(id, updateInfoDto, req.user.userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.infosService.remove(id, req.user.userId);
  }

  // Language endpoints
  @Post(':id/languages')
  addLanguage(
    @Param('id') id: string,
    @Body() createLanguageDto: CreateInfoLanguageDto,
    @Req() req: RequestWithUser,
  ) {
    return this.infosService.addLanguage(id, createLanguageDto, req.user.userId);
  }

  @Patch(':id/languages/:languageId')
  updateLanguage(
    @Param('id') id: string,
    @Param('languageId') languageId: string,
    @Body() updateLanguageDto: UpdateInfoLanguageDto,
    @Req() req: RequestWithUser,
  ) {
    return this.infosService.updateLanguage(id, languageId, updateLanguageDto, req.user.userId);
  }

  @Delete(':id/languages/:languageId')
  removeLanguage(
    @Param('id') id: string,
    @Param('languageId') languageId: string,
    @Req() req: RequestWithUser,
  ) {
    return this.infosService.removeLanguage(id, languageId, req.user.userId);
  }
}
