import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import QRCode from 'qrcode';
import { DataSource, In, type EntityManager } from 'typeorm';
import { EstadoDevolucion } from '../common/enums/estado-devolucion.enum.js';
import { EstadoClienteConflictivo } from '../common/enums/estado-cliente-conflictivo.enum.js';
import { EstadoOferta } from '../common/enums/estado-oferta.enum.js';
import { EstadoQr } from '../common/enums/estado-qr.enum.js';
import { EstadoReclamo } from '../common/enums/estado-reclamo.enum.js';
import { EstadoSolicitud } from '../common/enums/estado-solicitud.enum.js';
import { EstadoTransferencia } from '../common/enums/estado-transferencia.enum.js';
import { OrigenReclamo } from '../common/enums/origen-reclamo.enum.js';
import { Rol } from '../common/enums/rol.enum.js';
import {
  ESTADOS_SOLICITUD_EN_CURSO,
  LIMITE_SERVICIOS_ACTIVOS,
} from '../common/constants/estados.js';
import type { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface.js';
import { toPagoPublico } from '../common/mappers/pago-publico.mapper.js';
import { BusinessRulesService } from '../common/services/business-rules.service.js';
import {
  calcularSaldoDevoluciones,
  redondearMonto,
} from '../common/utils/devoluciones.js';
import { hoyISO } from '../common/utils/fechas.js';
import { ConfiguracionService } from '../configuracion/configuracion.service.js';
import { ClienteConflictivo } from '../entities/cliente-conflictivo.entity.js';
import { Devolucion } from '../entities/devolucion.entity.js';
import { HistorialEstado } from '../entities/historial-estado.entity.js';
import { Oferta } from '../entities/oferta.entity.js';
import { Pago } from '../entities/pago.entity.js';
import { PerfilTrabajador } from '../entities/perfil-trabajador.entity.js';
import { Reclamo } from '../entities/reclamo.entity.js';
import { Solicitud } from '../entities/solicitud.entity.js';
import { ConflictivosService } from '../reputacion/conflictivos.service.js';
import type { ActualizarTransferenciaDto } from './dto/actualizar-transferencia.dto.js';
import type { ConfirmarPago75Dto } from './dto/confirmar-pago-75.dto.js';
import type { PagoPublico } from './interfaces/pago-publico.interface.js';
import type {
  ReportePublico,
  ResolucionPagoFinal,
} from './interfaces/resolucion-pago-final.interface.js';
import type {
  EventoTransferencia,
  TransferenciaPublica,
} from './interfaces/transferencia.interface.js';
import {
  crearTransferenciaPendiente as crearRegistroTransferencia,
  guardarTransferencia,
  leerTransferencia,
  nuevoEvento,
} from './utils/transferencia.js';

const MS_POR_HORA = 3_600_000;
const ESTADOS_RECLAMO_ABIERTO = [
  EstadoReclamo.ABIERTO,
  EstadoReclamo.RESPONDIDO,
  EstadoReclamo.EN_REVISION_SUPERVISOR,
];

/**
 * Transiciones permitidas de la máquina de estados. COMPLETADA y FALLIDA
 * son terminales para garantizar que exista una sola transferencia por pago.
 */
const TRANSICIONES_TRANSFERENCIA: Record<
  EstadoTransferencia,
  EstadoTransferencia[]
> = {
  [EstadoTransferencia.PENDIENTE]: [EstadoTransferencia.EN_PROCESO],
  [EstadoTransferencia.EN_PROCESO]: [
    EstadoTransferencia.COMPLETADA,
    EstadoTransferencia.FALLIDA,
  ],
  [EstadoTransferencia.COMPLETADA]: [],
  [EstadoTransferencia.FALLIDA]: [],
};

@Injectable()
export class PagosService {
  private readonly logger = new Logger(PagosService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly reglas: BusinessRulesService,
    private readonly configuracion: ConfiguracionService,
    private readonly conflictivos: ConflictivosService,
  ) {}

  private get horasCierreAutomatico(): number {
    return this.configuracion.get().horas_cierre_automatico;
  }

  async crearPagoInicial(
    manager: EntityManager,
    solicitud: Solicitud,
    oferta: Oferta,
  ): Promise<Pago> {
    const ahora = new Date();
    let pago = await manager.findOne(Pago, {
      where: { solicitudId: solicitud.id },
      lock: { mode: 'pessimistic_write' },
    });

    if (pago?.estadoQr === EstadoQr.PAGADO) {
      throw new BadRequestException(
        'La solicitud ya tiene un pago confirmado',
      );
    }
    if (pago?.estadoQr === EstadoQr.DEVUELTO) {
      throw new BadRequestException(
        'La solicitud ya tiene un pago devuelto',
      );
    }
    if (
      pago?.estadoQr === EstadoQr.PENDIENTE &&
      pago.qrVenceEn !== null &&
      pago.qrVenceEn.getTime() > ahora.getTime()
    ) {
      throw new BadRequestException(
        'El QR vigente todavía no ha vencido',
      );
    }

    const configuracion = this.configuracion.get();
    const calculo = this.reglas.calcularPago(
      oferta.precioEstimado,
      solicitud.urgente,
      {
        comisionPct: configuracion.comision_pct,
        pagoInicialPct: configuracion.pago_inicial_pct,
        factorUrgente: configuracion.factor_urgente,
      },
    );
    const qrVenceEn = new Date(
      ahora.getTime() +
        configuracion.minutos_vigencia_qr * 60_000,
    );

    if (!pago) {
      pago = manager.create(Pago, {
        solicitudId: solicitud.id,
        precioTotalAcordado: calculo.total,
        pagoInicial25: calculo.pagoInicial25,
        parteTrabajador20: calculo.parteTrabajador20,
        comision5: calculo.comision5,
        saldo75: calculo.saldo75,
        codigoQrData: null,
        qrVenceEn,
        estadoQr: EstadoQr.PENDIENTE,
        yaPagueCliente: false,
        fechaYaPague: null,
        saldo75ConfirmadoTrabajador: false,
        fechaConfirmacionTrabajador: null,
        transferidoAlTrabajador: false,
        comprobanteTransferencia: null,
      });
    } else {
      // CP35: los montos ya generados no se recalculan al renovar el QR;
      // un cambio de porcentajes solo aplica a pagos nuevos.
      pago.codigoQrData = null;
      pago.qrVenceEn = qrVenceEn;
      pago.estadoQr = EstadoQr.PENDIENTE;
      pago.yaPagueCliente = false;
      pago.fechaYaPague = null;
    }

    await manager.save(Pago, pago);

    const payload = JSON.stringify({
      pago_id: pago.id,
      solicitud_id: solicitud.id,
      monto: pago.pagoInicial25,
      vence_en: qrVenceEn.toISOString(),
    });
    pago.codigoQrData = await QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
    });
    await manager.save(Pago, pago);

    return pago;
  }

  async confirmarPago(
    clienteId: string,
    pagoId: string,
  ): Promise<PagoPublico> {
    return this.dataSource.transaction(async (manager) => {
      const referencia = await manager.findOne(Pago, {
        where: { id: pagoId },
      });
      if (!referencia) {
        throw new NotFoundException('Pago no encontrado');
      }

      const solicitud = await manager.findOne(Solicitud, {
        where: { id: referencia.solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!solicitud || solicitud.clienteId !== clienteId) {
        throw new NotFoundException('Pago no encontrado');
      }

      const pago = await manager.findOne(Pago, {
        where: { id: pagoId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago) {
        throw new NotFoundException('Pago no encontrado');
      }

      if (pago.estadoQr === EstadoQr.PAGADO) {
        return toPagoPublico(pago);
      }
      if (pago.estadoQr !== EstadoQr.PENDIENTE) {
        throw new BadRequestException(
          'El QR no está pendiente de pago',
        );
      }
      if (
        pago.qrVenceEn === null ||
        pago.qrVenceEn.getTime() <= Date.now()
      ) {
        pago.estadoQr = EstadoQr.VENCIDO;
        await manager.save(Pago, pago);
        throw new BadRequestException('El QR ha vencido');
      }
      if (solicitud.estado !== EstadoSolicitud.PENDIENTE_PAGO) {
        throw new BadRequestException(
          'La solicitud no está pendiente de pago',
        );
      }

      const oferta = await manager.findOne(Oferta, {
        where: {
          solicitudId: solicitud.id,
          estado: EstadoOferta.ELEGIDA,
        },
      });
      if (!oferta) {
        throw new BadRequestException(
          'No hay una oferta elegida para confirmar',
        );
      }

      const serviciosActivos = await manager.count(Solicitud, {
        where: {
          trabajadorConfirmadoId: oferta.trabajadorId,
          estado: In(ESTADOS_SOLICITUD_EN_CURSO),
        },
      });
      if (serviciosActivos >= LIMITE_SERVICIOS_ACTIVOS) {
        throw new BadRequestException(
          `El trabajador alcanzó el límite de ${LIMITE_SERVICIOS_ACTIVOS} servicios activos`,
        );
      }

      pago.estadoQr = EstadoQr.PAGADO;
      await manager.save(Pago, pago);

      solicitud.trabajadorConfirmadoId = oferta.trabajadorId;
      solicitud.estado = EstadoSolicitud.CONFIRMADA;
      await manager.save(Solicitud, solicitud);

      await manager.update(
        Oferta,
        {
          solicitudId: solicitud.id,
          estado: EstadoOferta.ENVIADA,
        },
        { estado: EstadoOferta.CERRADA },
      );

      const historial = manager.create(HistorialEstado, {
        solicitudId: solicitud.id,
        estado: EstadoSolicitud.CONFIRMADA,
        usuarioId: clienteId,
      });
      await manager.save(HistorialEstado, historial);

      return toPagoPublico(pago);
    });
  }

  /**
   * El cliente marca que ya pagó el saldo del 75% en persona. Si el
   * trabajador ya lo había confirmado, o si ya pasaron 48 horas desde que
   * terminó el trabajo, la solicitud se finaliza en este mismo instante.
   */
  async marcarYaPague(
    clienteId: string,
    pagoId: string,
  ): Promise<ResolucionPagoFinal> {
    return this.dataSource.transaction(async (manager) => {
      const referencia = await manager.findOne(Pago, {
        where: { id: pagoId },
      });
      if (!referencia) {
        throw new NotFoundException('Pago no encontrado');
      }

      const solicitud = await manager.findOne(Solicitud, {
        where: { id: referencia.solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!solicitud || solicitud.clienteId !== clienteId) {
        throw new NotFoundException('Pago no encontrado');
      }

      const pago = await manager.findOne(Pago, {
        where: { id: pagoId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago) {
        throw new NotFoundException('Pago no encontrado');
      }
      if (pago.estadoQr !== EstadoQr.PAGADO) {
        throw new BadRequestException(
          'El pago inicial del 25% no está confirmado',
        );
      }

      if (solicitud.estado === EstadoSolicitud.FINALIZADA) {
        return this.construirResolucion(
          pago,
          solicitud,
          this.transferenciaRegistrada(pago),
        );
      }
      if (solicitud.estado !== EstadoSolicitud.TERMINADA_TRABAJADOR) {
        throw new BadRequestException(
          'La solicitud no está terminada por el trabajador',
        );
      }

      if (!pago.yaPagueCliente) {
        pago.yaPagueCliente = true;
        pago.fechaYaPague = new Date();
        await manager.save(Pago, pago);
      }

      const reporte = await this.obtenerReclamoAbierto(
        manager,
        solicitud.id,
      );
      if (reporte) {
        return this.construirResolucion(
          pago,
          solicitud,
          null,
          this.toReportePublico(reporte),
        );
      }

      const fechaTerminada = await this.obtenerFechaTerminada(
        manager,
        solicitud.id,
      );
      const vencieron48Horas =
        fechaTerminada !== null &&
        fechaTerminada.getTime() +
          this.horasCierreAutomatico * MS_POR_HORA <=
          Date.now();

      if (pago.saldo75ConfirmadoTrabajador || vencieron48Horas) {
        const transferencia = await this.finalizarSolicitud(
          manager,
          solicitud,
          pago,
          clienteId,
        );
        return this.construirResolucion(
          pago,
          solicitud,
          transferencia,
        );
      }

      return this.construirResolucion(pago, solicitud);
    });
  }

  /**
   * El trabajador confirma (o reporta) la recepción del saldo del 75%.
   * Si confirma antes de que el cliente marque "Ya pagué", la solicitud
   * queda a la espera de esa marca o del cierre automático de 48 horas.
   */
  async confirmarPago75(
    usuarioId: string,
    pagoId: string,
    dto: ConfirmarPago75Dto,
  ): Promise<ResolucionPagoFinal> {
    const seguimiento: { clienteId: string | null } = {
      clienteId: null,
    };
    const resultado = await this.dataSource.transaction(
      async (manager) => {
        const perfil = await manager.findOne(PerfilTrabajador, {
          where: { usuarioId },
        });
      if (!perfil) {
        throw new NotFoundException(
          'No existe un perfil de trabajador para este usuario',
        );
      }

      const referencia = await manager.findOne(Pago, {
        where: { id: pagoId },
      });
      if (!referencia) {
        throw new NotFoundException('Pago no encontrado');
      }

      const solicitud = await manager.findOne(Solicitud, {
        where: { id: referencia.solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !solicitud ||
        solicitud.trabajadorConfirmadoId !== perfil.id
      ) {
        throw new NotFoundException('Pago no encontrado');
      }

      const pago = await manager.findOne(Pago, {
        where: { id: pagoId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago) {
        throw new NotFoundException('Pago no encontrado');
      }
      if (pago.estadoQr !== EstadoQr.PAGADO) {
        throw new BadRequestException(
          'El pago inicial del 25% no está confirmado',
        );
      }

      if (solicitud.estado === EstadoSolicitud.FINALIZADA) {
        return this.construirResolucion(
          pago,
          solicitud,
          this.transferenciaRegistrada(pago),
        );
      }
      if (solicitud.estado !== EstadoSolicitud.TERMINADA_TRABAJADOR) {
        throw new BadRequestException(
          'La solicitud no está terminada por el trabajador',
        );
      }

      if (!dto.confirmado) {
        const motivo = dto.motivo?.trim();
        if (!motivo) {
          throw new BadRequestException(
            'El motivo es obligatorio cuando no se confirma el pago',
          );
        }
        const reclamo = await this.registrarReporte(
          manager,
          solicitud,
          usuarioId,
          motivo,
        );
        seguimiento.clienteId = solicitud.clienteId;
        return this.construirResolucion(
          pago,
          solicitud,
          null,
          this.toReportePublico(reclamo),
        );
      }

      if (!pago.saldo75ConfirmadoTrabajador) {
        pago.saldo75ConfirmadoTrabajador = true;
        pago.fechaConfirmacionTrabajador = new Date();
        await manager.save(Pago, pago);
      }

      const reporte = await this.obtenerReclamoAbierto(
        manager,
        solicitud.id,
      );
      if (reporte) {
        return this.construirResolucion(
          pago,
          solicitud,
          null,
          this.toReportePublico(reporte),
        );
      }

      if (pago.yaPagueCliente) {
        const transferencia = await this.finalizarSolicitud(
          manager,
          solicitud,
          pago,
          usuarioId,
        );
        return this.construirResolucion(
          pago,
          solicitud,
          transferencia,
        );
      }

      const fechaTerminada = await this.obtenerFechaTerminada(
        manager,
        solicitud.id,
      );
      if (
        fechaTerminada !== null &&
        fechaTerminada.getTime() +
          this.horasCierreAutomatico * MS_POR_HORA <=
          Date.now()
      ) {
        const transferencia = await this.finalizarSolicitud(
          manager,
          solicitud,
          pago,
          usuarioId,
        );
        return this.construirResolucion(
          pago,
          solicitud,
          transferencia,
        );
      }

      return this.construirResolucion(pago, solicitud);
      },
    );

    if (seguimiento.clienteId) {
      await this.conflictivos.refrescarCliente(seguimiento.clienteId);
    }
    return resultado;
  }

  /**
   * Cierre automático de trabajos terminados hace 48 horas o más cuando al
   * menos una de las partes confirmó el pago y no existe un reclamo abierto.
   */
  async cerrarPendientes48h(): Promise<number> {
    const candidatas = await this.dataSource
      .getRepository(Solicitud)
      .find({
        where: { estado: EstadoSolicitud.TERMINADA_TRABAJADOR },
      });

    let cerradas = 0;
    for (const candidata of candidatas) {
      const cerrada = await this.dataSource.transaction(
        async (manager) => {
          const solicitud = await manager.findOne(Solicitud, {
            where: { id: candidata.id },
            lock: { mode: 'pessimistic_write' },
          });
          if (
            !solicitud ||
            solicitud.estado !== EstadoSolicitud.TERMINADA_TRABAJADOR
          ) {
            return false;
          }

          const pago = await manager.findOne(Pago, {
            where: { solicitudId: solicitud.id },
            lock: { mode: 'pessimistic_write' },
          });
          if (!pago || pago.estadoQr !== EstadoQr.PAGADO) {
            return false;
          }
          if (
            !pago.yaPagueCliente &&
            !pago.saldo75ConfirmadoTrabajador
          ) {
            return false;
          }

          const reporte = await this.obtenerReclamoAbierto(
            manager,
            solicitud.id,
          );
          if (reporte) {
            return false;
          }

          const fechaTerminada = await this.obtenerFechaTerminada(
            manager,
            solicitud.id,
          );
          if (
            !fechaTerminada ||
            fechaTerminada.getTime() +
              this.horasCierreAutomatico * MS_POR_HORA >
              Date.now()
          ) {
            return false;
          }

          await this.finalizarSolicitud(
            manager,
            solicitud,
            pago,
            'SISTEMA',
          );
          return true;
        },
      );
      if (cerrada) {
        cerradas += 1;
      }
    }

    return cerradas;
  }

  @Cron(CronExpression.EVERY_HOUR)
  async cerrarPendientes48hProgramado(): Promise<void> {
    try {
      const cerradas = await this.cerrarPendientes48h();
      if (cerradas > 0) {
        this.logger.log(
          `Solicitudes finalizadas automáticamente: ${cerradas}`,
        );
      }
    } catch (error) {
      this.logger.error(
        'No se pudo ejecutar el cierre automático de 48 horas',
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  /**
   * Registra la devolución automática por cancelación. Si el pago ya tiene
   * devoluciones parciales, solo devuelve el saldo restante; si ya fue
   * devuelto por completo, retorna la última devolución sin crear otra.
   */
  async registrarDevolucion(
    manager: EntityManager,
    pago: Pago,
    motivo: string,
  ): Promise<Devolucion> {
    const devoluciones = await manager.find(Devolucion, {
      where: { pagoId: pago.id },
      order: { fechaLimite: 'ASC' },
    });
    const { saldoDisponible } = calcularSaldoDevoluciones(
      pago.pagoInicial25,
      devoluciones.map((devolucion) => devolucion.monto),
    );
    if (saldoDisponible <= 0) {
      const ultima = devoluciones[devoluciones.length - 1];
      if (!ultima) {
        throw new BadRequestException(
          'El pago no tiene un importe reembolsable',
        );
      }
      return ultima;
    }

    const fechaLimite =
      this.reglas.calcularFechaLimiteDevolucion(
        new Date(),
        this.configuracion.get().dias_habiles_devolucion,
      );
    const devolucion = manager.create(Devolucion, {
      pagoId: pago.id,
      motivo,
      monto: redondearMonto(saldoDisponible),
      fechaLimite: hoyISO(fechaLimite),
      estado: EstadoDevolucion.PENDIENTE,
    });
    await manager.save(Devolucion, devolucion);
    return devolucion;
  }

  /**
   * Crea el registro PENDIENTE si el pago todavía no tiene transferencia.
   * Es idempotente: si ya existe, devuelve el registro existente.
   */
  async crearTransferenciaPendiente(
    manager: EntityManager,
    pago: Pago,
    usuarioId = 'SISTEMA',
  ): Promise<TransferenciaPublica> {
    const existente = leerTransferencia(pago);
    if (existente) {
      return existente;
    }

    const configuracion = this.configuracion.get();
    const registro = crearRegistroTransferencia(
      pago,
      {
        comisionPct: configuracion.comision_pct,
        pagoInicialPct: configuracion.pago_inicial_pct,
      },
      usuarioId,
    );
    guardarTransferencia(pago, registro);
    await manager.save(Pago, pago);
    return registro;
  }

  /**
   * Ejecuta el ciclo completo de la transferencia del 25% al trabajador.
   *
   * La operación bancaria externa no está integrada, pero el registro pasa
   * por PENDIENTE -> EN_PROCESO -> COMPLETADA y guarda el desglose, la
   * referencia y la trazabilidad de quién la ejecutó. Si el pago ya tiene
   * una transferencia terminal (COMPLETADA o FALLIDA) no se duplica.
   */
  async registrarTransferencia(
    manager: EntityManager,
    pago: Pago,
    usuarioId = 'SISTEMA',
  ): Promise<TransferenciaPublica> {
    const existente = leerTransferencia(pago);
    if (
      existente &&
      (existente.estado === EstadoTransferencia.COMPLETADA ||
        existente.estado === EstadoTransferencia.FALLIDA)
    ) {
      return existente;
    }

    let registro =
      existente ??
      (await this.crearTransferenciaPendiente(
        manager,
        pago,
        usuarioId,
      ));

    if (registro.estado === EstadoTransferencia.PENDIENTE) {
      registro = this.transicionarTransferencia(
        registro,
        EstadoTransferencia.EN_PROCESO,
        usuarioId,
        'Transferencia en proceso',
      );
    }

    if (registro.estado === EstadoTransferencia.EN_PROCESO) {
      registro = this.transicionarTransferencia(
        registro,
        EstadoTransferencia.COMPLETADA,
        usuarioId,
        'Transferencia completada',
      );
    }

    guardarTransferencia(pago, registro);
    await manager.save(Pago, pago);
    return registro;
  }

  /** Devuelve la transferencia del pago si el usuario puede consultarla. */
  async obtenerTransferencia(
    usuario: AuthenticatedUser,
    pagoId: string,
  ): Promise<TransferenciaPublica | null> {
    const pago = await this.dataSource
      .getRepository(Pago)
      .findOne({ where: { id: pagoId } });
    if (!pago) {
      throw new NotFoundException('Pago no encontrado');
    }

    await this.validarAccesoTransferencia(usuario, pago);
    return leerTransferencia(pago);
  }

  /**
   * Inicia manualmente una transferencia PENDIENTE para un pago confirmado.
   * Pensado para supervisión: el flujo normal la ejecuta al finalizar.
   */
  async iniciarTransferencia(
    usuario: AuthenticatedUser,
    pagoId: string,
  ): Promise<TransferenciaPublica> {
    return this.dataSource.transaction(async (manager) => {
      const pago = await manager.findOne(Pago, {
        where: { id: pagoId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago) {
        throw new NotFoundException('Pago no encontrado');
      }
      if (pago.estadoQr !== EstadoQr.PAGADO) {
        throw new BadRequestException(
          'El pago inicial del 25% no está confirmado',
        );
      }

      return this.crearTransferenciaPendiente(
        manager,
        pago,
        usuario.id,
      );
    });
  }

  /**
   * Avanza la transferencia a EN_PROCESO, COMPLETADA o FALLIDA respetando
   * la máquina de estados. Una transición inválida devuelve 400.
   */
  async actualizarTransferencia(
    usuario: AuthenticatedUser,
    pagoId: string,
    dto: ActualizarTransferenciaDto,
  ): Promise<TransferenciaPublica> {
    return this.dataSource.transaction(async (manager) => {
      const pago = await manager.findOne(Pago, {
        where: { id: pagoId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago) {
        throw new NotFoundException('Pago no encontrado');
      }

      const transferencia = leerTransferencia(pago);
      if (!transferencia) {
        throw new BadRequestException(
          'No existe una transferencia para este pago',
        );
      }

      // Repetir el mismo estado es idempotente (no duplica la operación).
      if (transferencia.estado === dto.estado) {
        return transferencia;
      }

      if (
        dto.estado === EstadoTransferencia.FALLIDA &&
        !dto.motivo?.trim()
      ) {
        throw new BadRequestException(
          'El motivo es obligatorio para marcar la transferencia como fallida',
        );
      }

      const actualizada = this.transicionarTransferencia(
        transferencia,
        dto.estado,
        usuario.id,
        this.resultadoTransferencia(dto),
        {
          motivoFallo: dto.motivo,
          referencia: dto.referencia,
        },
      );
      guardarTransferencia(pago, actualizada);
      await manager.save(Pago, pago);
      return actualizada;
    });
  }

  private transicionarTransferencia(
    actual: TransferenciaPublica,
    nuevo: EstadoTransferencia,
    usuarioId: string,
    resultado: string,
    opciones: { motivoFallo?: string; referencia?: string } = {},
  ): TransferenciaPublica {
    const permitidas = TRANSICIONES_TRANSFERENCIA[actual.estado];
    if (!permitidas.includes(nuevo)) {
      throw new BadRequestException(
        `Transición de transferencia inválida: ${actual.estado} -> ${nuevo}`,
      );
    }

    const ahora = new Date();
    const evento: EventoTransferencia = nuevoEvento(
      nuevo,
      usuarioId,
      resultado,
      ahora,
    );

    return {
      ...actual,
      estado: nuevo,
      referencia: opciones.referencia ?? actual.referencia,
      ejecutado_por: usuarioId,
      ejecutado_en: ahora.toISOString(),
      resultado,
      motivo_fallo:
        nuevo === EstadoTransferencia.FALLIDA
          ? (opciones.motivoFallo ?? resultado)
          : actual.motivo_fallo,
      actualizada_en: ahora.toISOString(),
      eventos: [...actual.eventos, evento],
    };
  }

  private resultadoTransferencia(
    dto: ActualizarTransferenciaDto,
  ): string {
    switch (dto.estado) {
      case EstadoTransferencia.EN_PROCESO:
        return 'Transferencia en proceso';
      case EstadoTransferencia.COMPLETADA:
        return dto.referencia
          ? `Transferencia completada con referencia ${dto.referencia}`
          : 'Transferencia completada';
      case EstadoTransferencia.FALLIDA:
        return dto.motivo?.trim() ?? 'Transferencia fallida';
      default:
        return 'Transferencia pendiente';
    }
  }

  private async validarAccesoTransferencia(
    usuario: AuthenticatedUser,
    pago: Pago,
  ): Promise<void> {
    const esSupervision =
      usuario.rolActivo === Rol.SUPERVISOR ||
      usuario.rolActivo === Rol.SUPERADMIN ||
      (usuario.roles?.includes(Rol.SUPERADMIN) ?? false);
    if (esSupervision) {
      return;
    }

    const solicitud = await this.dataSource
      .getRepository(Solicitud)
      .findOne({ where: { id: pago.solicitudId } });
    if (!solicitud) {
      throw new NotFoundException('Pago no encontrado');
    }

    if (usuario.rolActivo === Rol.CLIENTE) {
      if (solicitud.clienteId !== usuario.id) {
        throw new NotFoundException('Pago no encontrado');
      }
      return;
    }

    if (usuario.rolActivo === Rol.TRABAJADOR) {
      const perfil = await this.dataSource
        .getRepository(PerfilTrabajador)
        .findOne({ where: { usuarioId: usuario.id } });
      if (
        !perfil ||
        solicitud.trabajadorConfirmadoId !== perfil.id
      ) {
        throw new NotFoundException('Pago no encontrado');
      }
      return;
    }

    throw new ForbiddenException(
      'No tienes permisos para consultar esta transferencia',
    );
  }

  private async finalizarSolicitud(
    manager: EntityManager,
    solicitud: Solicitud,
    pago: Pago,
    usuarioId: string,
  ): Promise<TransferenciaPublica> {
    const transferencia = await this.registrarTransferencia(
      manager,
      pago,
      usuarioId,
    );

    solicitud.estado = EstadoSolicitud.FINALIZADA;
    solicitud.cerradaEn = new Date();
    await manager.save(Solicitud, solicitud);

    if (solicitud.trabajadorConfirmadoId) {
      const perfil = await manager.findOne(PerfilTrabajador, {
        where: { id: solicitud.trabajadorConfirmadoId },
      });
      if (perfil) {
        perfil.trabajosCompletados += 1;
        await manager.save(PerfilTrabajador, perfil);
      }
    }

    const historial = manager.create(HistorialEstado, {
      solicitudId: solicitud.id,
      estado: EstadoSolicitud.FINALIZADA,
      usuarioId,
    });
    await manager.save(HistorialEstado, historial);

    return transferencia;
  }

  private async registrarReporte(
    manager: EntityManager,
    solicitud: Solicitud,
    usuarioId: string,
    motivo: string,
  ): Promise<Reclamo> {
    const existente = await manager.findOne(Reclamo, {
      where: { solicitudId: solicitud.id },
    });
    if (existente) {
      return existente;
    }

    const reclamo = manager.create(Reclamo, {
      solicitudId: solicitud.id,
      motivo,
      evidenciaFotos: [],
      respuestaTrabajador: null,
      estado: EstadoReclamo.EN_REVISION_SUPERVISOR,
      resolucionSupervisor: null,
      origen: OrigenReclamo.TRABAJADOR,
    });
    await manager.save(Reclamo, reclamo);

    await this.incrementarClienteConflictivo(
      manager,
      solicitud.clienteId,
      usuarioId,
      motivo,
    );

    return reclamo;
  }

  /**
   * RF32: un reporte automático de pagos queda como pendiente de revisión.
   * No cuenta como reporte comprobado ni advierte por sí solo al trabajador.
   */
  private async incrementarClienteConflictivo(
    manager: EntityManager,
    clienteId: string,
    registradoPorId: string,
    motivo: string,
  ): Promise<void> {
    const conflictivo = await manager.findOne(ClienteConflictivo, {
      where: { clienteId },
    });
    if (conflictivo) {
      conflictivo.reportesAcumulados += 1;
      conflictivo.reportesPendientes += 1;
      await manager.save(ClienteConflictivo, conflictivo);
      return;
    }

    const nuevo = manager.create(ClienteConflictivo, {
      clienteId,
      reportesAcumulados: 1,
      reportesComprobados: 0,
      reportesPendientes: 1,
      motivo,
      registradoPorId,
      estado: EstadoClienteConflictivo.POTENCIAL,
    });
    await manager.save(ClienteConflictivo, nuevo);
  }

  private obtenerReclamoAbierto(
    manager: EntityManager,
    solicitudId: string,
  ): Promise<Reclamo | null> {
    return manager.findOne(Reclamo, {
      where: {
        solicitudId,
        estado: In(ESTADOS_RECLAMO_ABIERTO),
      },
    });
  }

  private async obtenerFechaTerminada(
    manager: EntityManager,
    solicitudId: string,
  ): Promise<Date | null> {
    const historial = await manager.findOne(HistorialEstado, {
      where: {
        solicitudId,
        estado: EstadoSolicitud.TERMINADA_TRABAJADOR,
      },
      order: { fechaHora: 'ASC' },
    });
    return historial?.fechaHora ?? null;
  }

  private transferenciaRegistrada(
    pago: Pago,
  ): TransferenciaPublica | null {
    return leerTransferencia(pago);
  }

  private construirResolucion(
    pago: Pago,
    solicitud: Solicitud,
    transferencia: TransferenciaPublica | null = null,
    reporte: ReportePublico | null = null,
  ): ResolucionPagoFinal {
    return {
      pago: toPagoPublico(pago),
      estado_solicitud: solicitud.estado,
      transferencia,
      reporte,
    };
  }

  private toReportePublico(reclamo: Reclamo): ReportePublico {
    return { id: reclamo.id, estado: reclamo.estado };
  }
}
