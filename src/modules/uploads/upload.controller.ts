import { Controller, Post, UseInterceptors, UploadedFile, Get, Param, Res, UseGuards, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { Response } from 'express';
import * as fs from 'fs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@guards/roles.guard';
import { UserId } from '@common/decorators';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UserId() userId: number,  @UploadedFile() file: Express.Multer.File) {
    const { token } = await this.uploadService.uploadFile(file, userId);
    const downloadUrl = this.uploadService.getDownloadUrl(token);
    return { token, downloadUrl };
  }

  @Get('download/:token')
  async downloadFile(@Param('token') token: string, @Res() res: Response) {
    const filePath = this.uploadService.getDownloadUrl(token);
    if (!filePath) return res.status(403).send('Token expired or invalid');

    const tokenData = this.uploadService['tokens'][token];
    const fileStream = fs.createReadStream(tokenData.filePath);
    res.setHeader('Content-Disposition', 'attachment; filename="file"');
    fileStream.pipe(res);
  }


  // Hard Delete - Xóa vĩnh viễn
  @Post('delete/:id')
  async hardDeleteFile(
    @Param('id') id: string,
    @UserId() userId: number,
  ) {
    return this.uploadService.hardDeleteFile(id, userId);
  }

  // Batch Delete
  @Post('batch-delete')
  async batchDeleteFiles(
    @Body() body: {aId:string[]},
    @UserId() userId: number,
  ) {
    return this.uploadService.batchDeleteFiles(body.aId, userId);
  }
}