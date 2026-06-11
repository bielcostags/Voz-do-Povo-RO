import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DenunciaStatus } from '@prisma/client';

export class AnexoDto {
  @IsString()
  url: string;

  @IsString()
  publicId: string;

  @IsOptional()
  @IsBoolean()
  principal?: boolean;

  @IsOptional()
  @IsNumber()
  ordem?: number;
}

export class CreateDenunciaDto {
  @IsUUID()
  categoriaId: string;

  @IsString()
  @MinLength(10)
  descricao: string;

  @IsString()
  @IsNotEmpty()
  bairro: string;

  @IsOptional()
  @IsString()
  endereco?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsBoolean()
  anonima?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnexoDto)
  anexos: AnexoDto[];
}

export class UpdateDenunciaDto {
  @IsOptional()
  @IsUUID()
  categoriaId?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  descricao?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  endereco?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsBoolean()
  anonima?: boolean;
}

export class UpdateStatusDto {
  @IsEnum(DenunciaStatus)
  status: DenunciaStatus;

  @IsOptional()
  @IsString()
  observacao?: string;
}

export class SearchDenunciaDto {
  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsUUID()
  categoriaId?: string;

  @IsOptional()
  @IsEnum(DenunciaStatus)
  status?: DenunciaStatus;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  sort?: 'recent' | 'supports' | 'comments';

  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;
}
