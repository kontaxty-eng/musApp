import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Info } from './info.entity';
import { Language } from '../../languages/entities/language.entity';

@Entity('info_languages')
@Unique(['infoId', 'languageId'])
export class InfoLanguage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  infoId: string;

  @Column({ type: 'uuid' })
  languageId: string;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @ManyToOne(() => Info, (info) => info.languages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'infoId' })
  info: Info;

  @ManyToOne(() => Language, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'languageId' })
  language: Language;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
