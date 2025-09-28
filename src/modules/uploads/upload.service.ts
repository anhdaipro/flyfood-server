import { FileUploadRepository } from '@database/repositories/file.reposity';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { In } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as zlib from 'zlib';
@Injectable()
export class UploadService {
  private readonly uploadDir = path.join(__dirname, '../../uploads');
  private readonly tokens: { [key: string]: { filePath: string; expires: number } } = {};
  private readonly key: Buffer;
  private readonly iv: Buffer;
  private readonly algorithm = 'aes-256-cbc';
  constructor(
    private readonly fileTokenRepo: FileUploadRepository,
    private readonly configService: ConfigService,
  ) {
    const keyHex = this.configService.get<string>('AES_KEY')!;
    const ivHex = this.configService.get<string>('AES_IV')!;
    this.key = Buffer.from(keyHex, 'hex'); // chuyển từ hex sang buffer
    this.iv = Buffer.from(ivHex, 'hex');
  }

  async uploadFile(file: Express.Multer.File, userId: number): Promise<{ token: string; url: string, id: string }> {
    // Tạo hash SHA-256
    const fileSizeMB = file.size / (1024 * 1024); // size in MB
    let finalFileName = file.filename;
    let finalPath = path.join(this.uploadDir, finalFileName);

    // Nếu file > 2MB thì nén
    if (fileSizeMB > 2) {
      const fileBuffer = fs.readFileSync(file.path);
      const compressedBuffer = zlib.gzipSync(fileBuffer);

      finalFileName = file.filename + '.gz';
      finalPath = path.join(this.uploadDir, finalFileName);

      fs.writeFileSync(finalPath, compressedBuffer);
      fs.unlinkSync(file.path); // xóa file gốc
    }

    const serverUrl = process.env.SERVER_URL;
    const fileUrl = `${serverUrl}/uploads/${finalFileName}`;
    const token = randomUUID();
    const fileToken = this.fileTokenRepo.create({
        token,
        filePath: finalPath,
        owner_id: userId,
    });
    await this.fileTokenRepo.save(fileToken);
    return { token, url: fileUrl, id: fileToken.id };
  }

  getDownloadUrl(token: string): string | null {
    const tokenData = this.tokens[token];
    if (!tokenData || Date.now() > tokenData.expires) return null;
    const signature = this.generateSignature(token); // Tạo chữ ký đơn giản
    return `http://localhost:3000/download/${token}?expires=${tokenData.expires}&signature=${signature}`;
  }

  private generateSignature(token: string): string {
    // Mô phỏng chữ ký đơn giản (trong thực tế dùng HMAC)
    return Buffer.from(token).toString('base64');
  }
  // Soft Delete - Đánh dấu xóa logic
  async softDeleteFile(token: string, userId: number): Promise<{ message: string }> {
    const fileToken = await this.fileTokenRepo.findOne({ where: { token } });
    if (!fileToken) throw new NotFoundException('File not found');
    await this.fileTokenRepo.delete(fileToken);

    console.log(`[SOFT DELETE] File ${token} marked as deleted by user ${userId} at ${new Date().toISOString()}`);
    return { message: `File ${token} marked as deleted` };
  }

  // Hard Delete - Xóa vật lý file và record
  async hardDeleteFile(id: string, userId: number): Promise<{ message: string }> {
    const fileToken = await this.fileTokenRepo.findOneBy({id});
    if (!fileToken) throw new NotFoundException('File not found');
    // Xóa file vật lý
    if (fs.existsSync(fileToken.filePath)) {
      fs.unlinkSync(fileToken.filePath);
      console.log(`[HARD DELETE] Physical file removed: ${fileToken.filePath}`);
    }

    // Xóa record khỏi DB
    await this.fileTokenRepo.delete({ id: fileToken.id });

    console.log(`[HARD DELETE] Database record removed for token ${id} by user ${userId} at ${new Date().toISOString()}`);
    return { message: `File ${id} permanently deleted` };
  }

  // Batch Delete - Xóa nhiều file cùng lúc
  async batchDeleteFiles(ids: string[], userId: number): Promise<{ deleted: number; message: string }> {
    if (ids.length === 0) throw new BadRequestException('No tokens provided');

    const fileTokens = await this.fileTokenRepo.find({
      where: { id: In(ids)},
    });

    if (fileTokens.length === 0) throw new NotFoundException('No files found for the provided tokens');

    let deletedCount:number = 0;
    for (const fileToken of fileTokens) {
        await this.hardDeleteFile(fileToken.token, userId);
        deletedCount++;
    }

    console.log(`[BATCH ${deletedCount} files processed by user ${userId} at ${new Date().toISOString()}`);
    
    return { 
      deleted: deletedCount, 
      message: `${deletedCount} files` 
    };
  }
}