import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EstadoTransferencia } from '../../common/enums/estado-transferencia.enum.js';

export class ActualizarTransferenciaDto {
  @IsEnum(EstadoTransferencia)
  estado: EstadoTransferencia;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  motivo?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  referencia?: string;
}
