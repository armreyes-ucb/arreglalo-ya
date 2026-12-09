import { randomInt } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { debeMostrarCodigoOtp } from './otp-visibility.js';

const EXPIRACION_MS = 5 * 60 * 1000;
const MAX_INTENTOS = 3;
const LONGITUD_CODIGO = 6;

export type ResultadoEnvioOtp = 'ENVIADO' | 'ERROR';

/** Registro de cada envío simulado, usado como evidencia en pruebas y demo. */
export interface EnvioOtp {
  telefono: string;
  fecha: Date;
  resultado: ResultadoEnvioOtp;
  canal: 'SIMULADO';
}

interface CodigoVerificacion {
  codigo: string;
  expiraEn: number;
  intentos: number;
  creadoEn: number;
}

/**
 * OTP de 6 dígitos con almacenamiento temporal en memoria.
 *
 * Reglas:
 * - expira a los 5 minutos;
 * - admite 3 intentos por código;
 * - un nuevo código invalida el anterior del mismo teléfono;
 * - cada envío queda registrado con teléfono, fecha, resultado y canal.
 *
 * El envío por SMS sigue siendo simulado: no se integra un proveedor externo.
 */
@Injectable()
export class SmsVerificationService {
  private readonly logger = new Logger(SmsVerificationService.name);
  private readonly codigos = new Map<string, CodigoVerificacion>();
  private readonly envios: EnvioOtp[] = [];

  /**
   * Genera un código nuevo e invalida de inmediato el anterior del teléfono.
   */
  generarCodigo(telefono: string): {
    codigo: string;
    expiraEnSegundos: number;
  } {
    const ahora = Date.now();
    this.limpiarExpirados(ahora);

    // Invalidación explícita: solo puede existir un código vigente por teléfono.
    this.codigos.delete(telefono);

    const codigo = this.generarCodigoAleatorio();
    this.codigos.set(telefono, {
      codigo,
      expiraEn: ahora + EXPIRACION_MS,
      intentos: 0,
      creadoEn: ahora,
    });
    this.registrarEnvio(telefono, ahora, 'ENVIADO');

    this.logger.log(
      debeMostrarCodigoOtp()
        ? `OTP simulado enviado a ${telefono}: ${codigo} (vence en 5 min)`
        : `OTP simulado enviado a ${telefono} (vence en 5 min)`,
    );

    return {
      codigo,
      expiraEnSegundos: EXPIRACION_MS / 1000,
    };
  }

  validarCodigo(telefono: string, codigo: string): void {
    const registro = this.codigos.get(telefono);
    if (!registro) {
      throw new BadRequestException(
        'Solicita un código de verificación para este teléfono',
      );
    }
    if (Date.now() >= registro.expiraEn) {
      this.codigos.delete(telefono);
      throw new BadRequestException('El código de verificación expiró');
    }
    if (registro.intentos >= MAX_INTENTOS) {
      this.codigos.delete(telefono);
      throw new BadRequestException(
        'Se superó el máximo de intentos. Solicita un nuevo código',
      );
    }
    if (registro.codigo !== codigo) {
      registro.intentos += 1;
      if (registro.intentos >= MAX_INTENTOS) {
        this.codigos.delete(telefono);
        throw new BadRequestException(
          'Se superó el máximo de intentos. Solicita un nuevo código',
        );
      }
      throw new BadRequestException('Código de verificación incorrecto');
    }
    this.codigos.delete(telefono);
  }

  /** Devuelve una copia del registro de envíos para evidencia. */
  listarEnvios(): readonly EnvioOtp[] {
    return [...this.envios];
  }

  /** Aislado para poder sustituirlo en las pruebas de invalidación. */
  private generarCodigoAleatorio(): string {
    return randomInt(0, 10 ** LONGITUD_CODIGO)
      .toString()
      .padStart(LONGITUD_CODIGO, '0');
  }

  private registrarEnvio(
    telefono: string,
    ahora: number,
    resultado: ResultadoEnvioOtp,
  ): void {
    this.envios.push({
      telefono,
      fecha: new Date(ahora),
      resultado,
      canal: 'SIMULADO',
    });
  }

  private limpiarExpirados(ahora: number): void {
    for (const [telefono, registro] of this.codigos) {
      if (registro.expiraEn <= ahora) {
        this.codigos.delete(telefono);
      }
    }
  }
}
