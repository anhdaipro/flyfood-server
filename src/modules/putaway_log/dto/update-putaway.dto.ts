import { PartialType } from '@nestjs/swagger';
import { CreatePutawayDto } from './create-putaway.dto';

export class UpdatePutawayDto extends PartialType(CreatePutawayDto) {}
