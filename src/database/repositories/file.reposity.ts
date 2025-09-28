import { FileUploadEntity } from '@database/entities/files.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class FileUploadRepository extends Repository<FileUploadEntity> {
  constructor(readonly dataSource: DataSource) {
    super(FileUploadEntity, dataSource.createEntityManager());
  }

}