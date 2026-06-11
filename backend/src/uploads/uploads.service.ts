import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class UploadsService {
  private maxSize: number;

  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.get('CLOUDINARY_API_KEY'),
      api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    });
    this.maxSize = +(this.config.get('MAX_FILE_SIZE') || 5242880);
  }

  async uploadImage(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Arquivo obrigatório');
    if (file.size > this.maxSize) {
      throw new BadRequestException('Arquivo excede 5MB');
    }
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Apenas imagens são permitidas');
    }

    const hasCloudinary = this.config.get('CLOUDINARY_CLOUD_NAME');
    if (!hasCloudinary) {
      const base64 = file.buffer.toString('base64');
      return {
        url: `data:${file.mimetype};base64,${base64}`,
        publicId: `local-${Date.now()}`,
      };
    }

    return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        {
          folder: 'voz-do-povo-ro',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (error, result) => {
          if (error || !result) return reject(error);
          resolve({ url: result.secure_url, publicId: result.public_id });
        },
      );
      Readable.from(file.buffer).pipe(upload);
    });
  }

  async deleteImage(publicId: string) {
    if (!publicId.startsWith('local-') && this.config.get('CLOUDINARY_CLOUD_NAME')) {
      await cloudinary.uploader.destroy(publicId);
    }
  }
}
