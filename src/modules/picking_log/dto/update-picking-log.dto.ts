import { PartialType } from '@nestjs/mapped-types';
import { CreatePickingLogDto } from './create-picking-log.dto';

export class UpdatePickingLogDto extends PartialType(CreatePickingLogDto) {}