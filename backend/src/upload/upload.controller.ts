import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UploadService } from './upload.service';
import { ConfigService } from '@nestjs/config';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(
    private uploadService: UploadService,
    private config: ConfigService,
  ) {}

  @Post('recipe-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => cb(null, UPLOAD_DIR),
        filename: (req, file, cb) => {
          const ext = path.extname(file.originalname) || '.jpg';
          const name = `recipe-${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`;
          cb(null, name);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadRecipeImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');
    this.uploadService.validateFile(file);
    const baseUrl = this.config.get<string>('BASE_URL', 'http://localhost:3000');
    const url = `${baseUrl}/uploads/${file.filename}`;
    return { url, filename: file.filename };
  }
}
