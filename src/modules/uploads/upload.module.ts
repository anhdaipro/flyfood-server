import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { MulterModule } from '@nestjs/platform-express';
import { FileUploadRepository } from '@database/repositories/file.reposity';
import * as path from 'path';
@Module({
    imports: [
    MulterModule.register({ 
        storage:{
            destination: function (req, file, cb) {
                cb(null, './uploads')
            },
            filename: (req, file, cb) => {
            const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
                cb(null, uniqueName);
            },
            limits: {
                fileSize: 2 * 1024 * 1024, // 2MB
            },
        }
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService, FileUploadRepository],
})
export class UploadModule {}