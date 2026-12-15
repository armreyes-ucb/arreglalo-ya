import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  In,
  IsNull,
  LessThanOrEqual,
  MoreThan,
  Repository,
  type EntityManager,
  type FindOptionsRelations,
} from 'typeorm';
import { EstadoOferta } from '../common/enums/estado-oferta.enum.js';
import { EstadoQr } from '../common/enums/estado-qr.enum.js';
import { EstadoReclamo } from '../common/enums/estado-reclamo.enum.js';
import { EstadoSolicitud } from '../common/enums/estado-solicitud.enum.js';
import { Rol } from '../common/enums/rol.enum.js';
import { TipoPrecio } from '../common/enums/tipo-precio.enum.js';
import { toDevolucionPublica } from '../common/mappers/devolucion-publica.mapper.js';
import { toOfertaConTrabajador } from '../common/mappers/oferta-con-trabajador.mapper.js';
import { toOfertaPublica } from '../common/mappers/oferta-publica.mapper.js';
import { toPagoPublico } from '../common/mappers/pago-publico.mapper.js';
import { toPrecioPublico } from '../common/mappers/precio-publico.mapper.js';
import {
  toOfertaConSolicitud,
  toSolicitudDetalle,
} from '../common/mappers/solicitud-detalle.mapper.js';
import { toSolicitudDisponible } from '../common/mappers/solicitud-disponible.mapper.js';
import { toSolicitudPublica } from '../common/mappers/solicitud-publica.mapper.js';
import { toSuspensionPublica } from '../common/mappers/suspension-publica.mapper.js';
import { BusinessRulesService } from '../common/services/business-rules.service.js';
import { SancionesService } from '../common/services/sanciones.service.js';
import {
  mesActualBolivia,
  rangoMesBolivia,
  sumarDias,
  type PeriodoMensual,
} from '../common/utils/fechas.js';
import { evaluarCobertura } from '../common/utils/cobertura.js';
import { evaluarTrabajadorParaOferta } from '../common/utils/rn10.js';
import { generarEnlaceWhatsApp } from '../common/utils/whatsapp.js';
import { ConfiguracionConflictivosService } from '../configuracion/configuracion-conflictivos.service.js';
import { ConfiguracionService } from '../configuracion/configuracion.service.js';
import { construirClientesAdvertidos, debeAdvertirCliente } from '../reputacion/utils/advertencia-conflictivo.js';
import { ConflictivosService } from '../reputacion/conflictivos.service.js';
import { ClienteConflictivo } from '../entities/cliente-conflictivo.entity.js';
import { Devolucion } from '../entities/devolucion.entity.js';
import { HistorialEstado } from '../entities/historial-estado.entity.js';
import { Oferta } from '../entities/oferta.entity.js';
import { Pago } from '../entities/pago.entity.js';
import { PerfilTrabajador } from '../entities/perfil-trabajador.entity.js';
import { Precio } from '../entities/precio.entity.js';
import { Reclamo } from '../entities/reclamo.entity.js';
import { Solicitud } from '../entities/solicitud.entity.js';
import { Suspension } from '../entities/suspension.entity.js';
import { TrabajadorZona } from '../entities/trabajador-zona.entity.js';
import { Zona } from '../entities/zona.entity.js';
import type { PagoPublico } from '../pagos/interfaces/pago-publico.interface.js';
import type { TransferenciaPublica } from '../pagos/interfaces/transferencia.interface.js';
import { PagosService } from '../pagos/pagos.service.js';
import type { CancelarSolicitudDto } from './dto/cancelar-solicitud.dto.js';
import type { CrearIncrementoDto } from './dto/crear-incremento.dto.js';
import type { CrearOfertaDto } from './dto/crear-oferta.dto.js';
import type { CrearPrecioFinalDto } from './dto/crear-precio-final.dto.js';
import type { CrearSolicitudDto } from './dto/crear-solicitud.dto.js';
import type { ElegirOfertaDto } from './dto/elegir-oferta.dto.js';
import type { ListarDisponiblesQueryDto } from './dto/listar-disponibles-query.dto.js';
import type { ResponderPrecioDto } from './dto/responder-precio.dto.js';
import type { OfertaConSolicitud } from './interfaces/oferta-con-solicitud.interface.js';
import type { OfertaConTrabajador } from './interfaces/oferta-con-trabajador.interface.js';
import type { OfertaPublica } from './interfaces/oferta-publica.interface.js';
import type { PagoSolicitudPublico } from './interfaces/pago-solicitud.interface.js';
import type { ResolucionCancelacion } from './interfaces/resolucion-cancelacion.interface.js';
import type {
  PrecioPublico,
  ResolucionPrecio,
} from './interfaces/precio-publico.interface.js';
import type { ResumenMensualCliente } from './interfaces/resumen-mensual-cliente.interface.js';
import type { SolicitudDetalle } from './interfaces/solicitud-detalle.interface.js';
import type { SolicitudDisponible } from './interfaces/solicitud-disponible.interface.js';
import type { SolicitudPublica } from './interfaces/solicitud-publica.interface.js';

const ESTADOS_CON_CONTACTO = [
  EstadoSolicitud.CONFIRMADA,
  EstadoSolicitud.EN_PROGRESO,
  EstadoSolicitud.TERMINADA_TRABAJADOR,
];

const ESTADOS_TRABAJADOR_ASIGNADO = [
  ...ESTADOS_CON_CONTACTO,
  EstadoSolicitud.FINALIZADA,
  EstadoSolicitud.ANULADA,
  EstadoSolicitud.CANCELADA,
];

const ESTADOS_RECLAMO_ABIERTO = [
  EstadoReclamo.ABIERTO,
  EstadoReclamo.RESPONDIDO,
  EstadoReclamo.EN_REVISION_SUPERVISOR,
];

const ESTADOS_ANULABLES_RN06 = [
  EstadoSolicitud.PUBLICADA,
  EstadoSolicitud.CON_OFERTAS,
  EstadoSolicitud.PENDIENTE_PAGO,
];

const ESTADOS_SIN_TOMAR_RN06 = [
  EstadoSolicitud.PUBLICADA,
  EstadoSolicitud.CON_OFERTAS,
];

const MS_POR_DIA = 24 * 60 * 60 * 1000;

interface FilaResumenMensual {
  solicitados: number | string;
  completados: number | string;
  total_gastado: number | string | null;
}

/**
 * Una sola consulta agregada: `pago.solicitud_id` es único, por lo que el
 * LEFT JOIN no duplica solicitudes ni importes. Los límites se convierten a
 * la zona de sesión de PostgreSQL, que es la misma con la que se escribieron
 * los `timestamp` existentes, y así el rango respeta el calendario de Bolivia
 * sin depender de la zona horaria del servidor.
 */
const SQL_RESUMEN_MENSUAL = `
  SELECT
    COUNT(*) FILTER (
      WHERE s.creada_en >= $1::timestamptz AT TIME ZONE current_setting('TimeZone')
        AND s.creada_en < $2::timestamptz AT TIME ZONE current_setting('TimeZone')
    )::int AS solicitados,
    COUNT(*) FILTER (
      WHERE s.estado = '${EstadoSolicitud.FINALIZADA}'
        AND s.cerrada_en >= $1::timestamptz AT TIME ZONE current_setting('TimeZone')
        AND s.cerrada_en < $2::timestamptz AT TIME ZONE current_setting('TimeZone')
    )::int AS completados,
    COALESCE(
      SUM(p.precio_total_acordado) FILTER (
        WHERE s.estado = '${EstadoSolicitud.FINALIZADA}'
          AND p.estado_qr = '${EstadoQr.PAGADO}'
          AND s.cerrada_en >= $1::timestamptz AT TIME ZONE current_setting('TimeZone')
          AND s.cerrada_en < $2::timestamptz AT TIME ZONE current_setting('TimeZone')
      ),
      0
    )::text AS total_gastado
  FROM solicitud s
  LEFT JOIN pago p ON p.solicitud_id = s.id
  WHERE s.cliente_id = $3
`;

@Injectable()
export class SolicitudesService {
  private readonly logger = new Logger(SolicitudesService.name);

  constructor(
    @InjectRepository(Solicitud)
    private readonly solicitudRepository: Repository<Solicitud>,
    @InjectRepository(Oferta)
    private readonly ofertaRepository: Repository<Oferta>,
    @InjectRepository(HistorialEstado)
    private readonly historialRepository: Repository<HistorialEstado>,
    @InjectRepository(Pago)
    private readonly pagoRepository: Repository<Pago>,
    @InjectRepository(Precio)
    private readonly precioRepository: Repository<Precio>,
    @InjectRepository(Reclamo)
    private readonly reclamoRepository: Repository<Reclamo>,
    @InjectRepository(ClienteConflictivo)
    private readonly conflictivoRepository: Repository<ClienteConflictivo>,
    @InjectRepository(PerfilTrabajador)
    private readonly perfilRepository: Repository<PerfilTrabajador>,
    @InjectRepository(TrabajadorZona)
    private readonly trabajadorZonaRepository: Repository<TrabajadorZona>,
    @InjectRepository(Zona)
    private readonly zonaRepository: Repository<Zona>,
    private readonly pagosService: PagosService,
    private readonly reglas: BusinessRulesService,
    private readonly sanciones: SancionesService,
    private readonly dataSource: DataSource,
    private readonly configuracion: ConfiguracionService,
    private readonly configuracionConflictivos: ConfiguracionConflictivosService,
    private readonly conflictivos: ConflictivosService,
  ) {}

  async crearSolicitud(
    clienteId: string,
    dto: CrearSolicitudDto,
  ): Promise<SolicitudPublica> {
    const zona = await this.zonaRepository.findOne({
      where: { id: dto.zona_id },
    });
    if (!zona) {
      throw new NotFoundException('Zona no encontrada');
    }
    if (!zona.activa) {
      throw new BadRequestException(
        'La zona seleccionada está desactivada y no admite nuevas solicitudes',
      );
    }

    const fechaCita = new Date(dto.fecha_cita_preferida);
    if (fechaCita.getTime() <= Date.now()) {
      throw new BadRequestException(
        'La fecha de cita preferida debe ser futura',
      );
    }

    const ahora = new Date();
    const urgente = dto.urgente ?? false;
    const configuracion = this.configuracion.get();
    const solicitud = this.solicitudRepository.create({
      clienteId,
      trabajadorConfirmadoId: null,
      zonaId: dto.zona_id,
      especialidad: dto.especialidad,
      tipoProblema: dto.tipo_problema,
      descripcion: dto.descripcion,
      fotosUrls: dto.fotos_urls,
      direccionOculta: dto.direccion_oculta,
      fechaCitaPreferida: fechaCita,
      urgente,
      estado: EstadoSolicitud.PUBLICADA,
      venceEn: sumarDias(
        ahora,
        configuracion.dias_caducidad_solicitud,
      ),
      entroAlTope: urgente ? ahora : null,
      cerradaEn: null,
    });

    await this.dataSource.transaction(async (manager) => {
      await manager.save(Solicitud, solicitud);
      await this.registrarHistorial(
        manager,
        solicitud.id,
        EstadoSolicitud.PUBLICADA,
        clienteId,
      );
    });

    return toSolicitudPublica(solicitud, zona);
  }

  /**
   * RN06 / RF15 / CP07 / CP08: anula las solicitudes sin trabajador
   * confirmado a los 30 días o, si son urgentes, tras permanecer en el
   * tope de prioridad el plazo configurado. Las solicitudes en
   * `PENDIENTE_PAGO` solo se anulan por la regla de 30 días y cuando el
   * QR ya venció, para no cortar un pago en curso.
   */
  async anularVencidas(ahora: Date = new Date()): Promise<number> {
    const configuracion = this.configuracion.get();
    const limiteTope = new Date(
      ahora.getTime() -
        configuracion.dias_tope_urgente * MS_POR_DIA,
    );

    const candidatas = await this.solicitudRepository.find({
      where: [
        {
          trabajadorConfirmadoId: IsNull(),
          estado: In(ESTADOS_ANULABLES_RN06),
          venceEn: LessThanOrEqual(ahora),
        },
        {
          trabajadorConfirmadoId: IsNull(),
          estado: In(ESTADOS_SIN_TOMAR_RN06),
          urgente: true,
          entroAlTope: LessThanOrEqual(limiteTope),
        },
      ],
    });

    let anuladas = 0;
    for (const candidata of candidatas) {
      const anulada = await this.dataSource.transaction(
        async (manager) => {
          const solicitud = await manager.findOne(Solicitud, {
            where: { id: candidata.id },
            lock: { mode: 'pessimistic_write' },
          });
          if (
            !solicitud ||
            solicitud.trabajadorConfirmadoId !== null ||
            !ESTADOS_ANULABLES_RN06.includes(solicitud.estado)
          ) {
            return false;
          }

          const vencidaPorPlazo =
            solicitud.venceEn.getTime() <= ahora.getTime();
          const vencidaEnTope =
            solicitud.urgente &&
            ESTADOS_SIN_TOMAR_RN06.includes(solicitud.estado) &&
            solicitud.entroAlTope !== null &&
            solicitud.entroAlTope.getTime() <=
              limiteTope.getTime();
          if (!vencidaPorPlazo && !vencidaEnTope) {
            return false;
          }

          if (
            solicitud.estado === EstadoSolicitud.PENDIENTE_PAGO
          ) {
            const pago = await manager.findOne(Pago, {
              where: { solicitudId: solicitud.id },
              lock: { mode: 'pessimistic_write' },
            });
            if (
              pago &&
              pago.estadoQr === EstadoQr.PENDIENTE &&
              pago.qrVenceEn !== null &&
              pago.qrVenceEn.getTime() > ahora.getTime()
            ) {
              return false;
            }
          }

          await manager.update(
            Oferta,
            {
              solicitudId: solicitud.id,
              estado: In([
                EstadoOferta.ENVIADA,
                EstadoOferta.ELEGIDA,
              ]),
            },
            { estado: EstadoOferta.CERRADA },
          );
          await manager.update(
            Pago,
            {
              solicitudId: solicitud.id,
              estadoQr: EstadoQr.PENDIENTE,
            },
            {
              estadoQr: EstadoQr.VENCIDO,
              codigoQrData: null,
              qrVenceEn: null,
            },
          );

          solicitud.estado = EstadoSolicitud.ANULADA;
          await manager.save(Solicitud, solicitud);
          await this.registrarHistorial(
            manager,
            solicitud.id,
            EstadoSolicitud.ANULADA,
            solicitud.clienteId,
          );
          return true;
        },
      );
      if (anulada) {
        anuladas += 1;
      }
    }

    return anuladas;
  }

  @Cron(CronExpression.EVERY_HOUR)
  async anularVencidasProgramado(): Promise<void> {
    try {
      const anuladas = await this.anularVencidas();
      if (anuladas > 0) {
        this.logger.log(
          `Solicitudes anuladas por caducidad: ${anuladas}`,
        );
      }
    } catch (error) {
      this.logger.error(
        'No se pudo anular las solicitudes vencidas',
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  async listarDisponibles(
    usuarioId: string,
    query: ListarDisponiblesQueryDto,
  ): Promise<SolicitudDisponible[]> {
    const perfil = await this.perfilRepository.findOne({
      where: { usuarioId },
    });
    if (!perfil) {
      throw new NotFoundException(
        'No existe un perfil de trabajador para este usuario',
      );
    }
    if (perfil.especialidades.length === 0) {
      return [];
    }
    if (
      query.especialidad &&
      !perfil.especialidades.includes(query.especialidad)
    ) {
      return [];
    }

    const relaciones = await this.trabajadorZonaRepository.find({
      where: { trabajadorId: perfil.id },
    });
    if (relaciones.length === 0) {
      return [];
    }

    const idsZonasTrabajador = relaciones.map(
      (relacion) => relacion.zonaId,
    );
    const especialidades = query.especialidad
      ? [query.especialidad]
      : perfil.especialidades;

    const solicitudes = await this.solicitudRepository.find({
      where: {
        ...(query.zona_id !== undefined
          ? { zonaId: query.zona_id }
          : {}),
        especialidad: In(especialidades),
        estado: In([
          EstadoSolicitud.PUBLICADA,
          EstadoSolicitud.CON_OFERTAS,
        ]),
        venceEn: MoreThan(new Date()),
      },
      order: {
        urgente: 'DESC',
        creadaEn: 'DESC',
      },
    });
    if (solicitudes.length === 0) {
      return [];
    }

    const idsZonas = [
      ...new Set([
        ...idsZonasTrabajador,
        ...solicitudes.map((solicitud) => solicitud.zonaId),
      ]),
    ];
    const [zonas, conflictivos] = await Promise.all([
      this.zonaRepository.find({
        where: { id: In(idsZonas) },
      }),
      this.conflictivoRepository.find({
        where: {
          clienteId: In([
            ...new Set(solicitudes.map((solicitud) => solicitud.clienteId)),
          ]),
        },
      }),
    ]);
    const zonasPorId = new Map(zonas.map((zona) => [zona.id, zona]));
    const zonasActivasTrabajador = idsZonasTrabajador
      .map((zonaId) => zonasPorId.get(zonaId))
      .filter((zona): zona is Zona => Boolean(zona?.activa));
    if (zonasActivasTrabajador.length === 0) {
      return [];
    }

    const clientesConflictivos = construirClientesAdvertidos(
      conflictivos,
      this.configuracionConflictivos.get().min_reportes,
    );

    return solicitudes.flatMap((solicitud) => {
      const zona = zonasPorId.get(solicitud.zonaId);
      if (!zona?.activa) {
        return [];
      }
      const { distancia } = evaluarCobertura(
        zona,
        zonasActivasTrabajador,
      );
      const fueraDeZona = distancia === null;
      if (fueraDeZona && query.incluir_fuera_de_zona !== true) {
        return [];
      }
      return [
        toSolicitudDisponible(
          solicitud,
          zona,
          clientesConflictivos.has(solicitud.clienteId),
          { distancia, fueraDeZona },
        ),
      ];
    });
  }

  async listarMias(clienteId: string): Promise<SolicitudPublica[]> {
    const solicitudes = await this.solicitudRepository.find({
      where: { clienteId },
      order: { creadaEn: 'DESC' },
    });
    if (solicitudes.length === 0) {
      return [];
    }
    const zonas = await this.zonaRepository.find({
      where: {
        id: In([...new Set(solicitudes.map((solicitud) => solicitud.zonaId))]),
      },
    });
    const zonasPorId = new Map(zonas.map((zona) => [zona.id, zona]));
    return solicitudes.map((solicitud) =>
      toSolicitudPublica(
        solicitud,
        zonasPorId.get(solicitud.zonaId) ?? null,
      ),
    );
  }

  /**
   * Resumen mensual del cliente autenticado. El mes se interpreta con el
   * calendario de Bolivia (`America/La_Paz`) en el intervalo semiabierto
   * `[inicio, fin)`.
   */
  async resumenMensual(
    clienteId: string,
    anio?: number,
    mes?: number,
  ): Promise<ResumenMensualCliente> {
    const periodo = this.resolverPeriodoMensual(anio, mes);
    const { inicio, fin } = rangoMesBolivia(
      periodo.anio,
      periodo.mes,
    );
    const filas = await this.dataSource.query<FilaResumenMensual[]>(
      SQL_RESUMEN_MENSUAL,
      [inicio.toISOString(), fin.toISOString(), clienteId],
    );
    const fila = filas[0];
    return {
      anio: periodo.anio,
      mes: periodo.mes,
      servicios_solicitados: Number(fila?.solicitados ?? 0),
      servicios_completados: Number(fila?.completados ?? 0),
      total_gastado:
        Math.round(Number(fila?.total_gastado ?? 0) * 100) / 100,
    };
  }

  private resolverPeriodoMensual(
    anio?: number,
    mes?: number,
  ): PeriodoMensual {
    if ((anio === undefined) !== (mes === undefined)) {
      throw new BadRequestException(
        'Debe indicar el año y el mes juntos',
      );
    }
    const periodo =
      anio === undefined || mes === undefined
        ? mesActualBolivia()
        : { anio, mes };
    const actual = mesActualBolivia();
    if (
      periodo.anio > actual.anio ||
      (periodo.anio === actual.anio && periodo.mes > actual.mes)
    ) {
      throw new BadRequestException(
        'No se puede consultar un periodo futuro',
      );
    }
    return periodo;
  }

  async obtenerDetalle(
    usuarioId: string,
    solicitudId: string,
    rolActivo: Rol = Rol.CLIENTE,
  ): Promise<SolicitudDetalle> {
    const solicitud = await this.cargarSolicitudConAcceso(
      usuarioId,
      solicitudId,
      rolActivo,
      {
        cliente: true,
        trabajadorConfirmado: {
          usuario: true,
        },
      },
    );
    const esCliente = solicitud.clienteId === usuarioId;

    const [zona, historial, totalOfertas, conflictivo] =
      await Promise.all([
        this.zonaRepository.findOne({ where: { id: solicitud.zonaId } }),
        this.historialRepository.find({
          where: { solicitudId },
          relations: { usuario: true },
          order: { fechaHora: 'ASC' },
        }),
        this.ofertaRepository.count({ where: { solicitudId } }),
        this.conflictivoRepository.findOne({
          where: { clienteId: solicitud.clienteId },
        }),
      ]);

    const puedeVerContacto = ESTADOS_CON_CONTACTO.includes(
      solicitud.estado,
    );
    const direccionOculta = esCliente
      ? solicitud.direccionOculta
      : puedeVerContacto
        ? solicitud.direccionOculta
        : null;
    const telefonoContraparte = esCliente
      ? solicitud.trabajadorConfirmado?.usuario?.telefono
      : solicitud.cliente?.telefono;
    const whatsappUrl = puedeVerContacto
      ? generarEnlaceWhatsApp(telefonoContraparte, solicitud.id)
      : null;

    return toSolicitudDetalle(
      solicitud,
      zona,
      historial,
      totalOfertas,
      {
        direccionOculta,
        whatsappUrl,
        advertirClienteConflictivo: conflictivo
          ? debeAdvertirCliente(
              {
                estado: conflictivo.estado,
                reportesComprobados: conflictivo.reportesComprobados,
              },
              this.configuracionConflictivos.get().min_reportes,
            )
          : false,
      },
    );
  }

  async listarOfertasSolicitud(
    usuarioId: string,
    solicitudId: string,
  ): Promise<OfertaConTrabajador[]> {
    const solicitud = await this.solicitudRepository.findOne({
      where: { id: solicitudId },
    });
    if (!solicitud || solicitud.clienteId !== usuarioId) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    const ofertas = await this.ofertaRepository.find({
      where: { solicitudId },
      relations: {
        trabajador: {
          usuario: true,
          trabajadorZonas: { zona: true },
        },
      },
      order: { creadaEn: 'ASC' },
    });

    return ofertas.map((oferta) => {
      const zonas = (oferta.trabajador?.trabajadorZonas ?? [])
        .map((trabajadorZona) => trabajadorZona.zona)
        .filter((zona): zona is Zona => Boolean(zona));
      return toOfertaConTrabajador(
        oferta,
        oferta.trabajador,
        zonas,
      );
    });
  }

  async obtenerPagoSolicitud(
    usuarioId: string,
    solicitudId: string,
    rolActivo: Rol = Rol.CLIENTE,
  ): Promise<PagoSolicitudPublico> {
    await this.cargarSolicitudConAcceso(
      usuarioId,
      solicitudId,
      rolActivo,
    );

    const pago = await this.pagoRepository.findOne({
      where: { solicitudId },
    });
    if (!pago) {
      throw new NotFoundException(
        'La solicitud no tiene un pago registrado',
      );
    }

    const reporte = await this.reclamoRepository.findOne({
      where: {
        solicitudId,
        estado: In(ESTADOS_RECLAMO_ABIERTO),
      },
      order: { fechaApertura: 'DESC' },
    });

    return {
      pago: toPagoPublico(pago),
      reporte_abierto: reporte
        ? { id: reporte.id, estado: reporte.estado }
        : null,
    };
  }

  async listarPreciosSolicitud(
    usuarioId: string,
    solicitudId: string,
    rolActivo: Rol = Rol.CLIENTE,
  ): Promise<PrecioPublico[]> {
    await this.cargarSolicitudConAcceso(
      usuarioId,
      solicitudId,
      rolActivo,
    );

    const precios = await this.precioRepository.find({
      where: { solicitudId },
      order: { fecha: 'ASC' },
    });
    return precios.map(toPrecioPublico);
  }

  async listarMisOfertas(
    usuarioId: string,
  ): Promise<OfertaConSolicitud[]> {
    const perfil = await this.perfilRepository.findOne({
      where: { usuarioId },
    });
    if (!perfil) {
      throw new NotFoundException(
        'No existe un perfil de trabajador para este usuario',
      );
    }

    const ofertas = await this.ofertaRepository.find({
      where: { trabajadorId: perfil.id },
      order: { creadaEn: 'DESC' },
    });
    if (ofertas.length === 0) {
      return [];
    }

    const solicitudes = await this.solicitudRepository.find({
      where: {
        id: In([...new Set(ofertas.map((oferta) => oferta.solicitudId))]),
      },
    });
    const zonas = await this.zonaRepository.find({
      where: {
        id: In([
          ...new Set(solicitudes.map((solicitud) => solicitud.zonaId)),
        ]),
      },
    });
    const conflictivos = await this.conflictivoRepository.find({
      where: {
        clienteId: In([
          ...new Set(solicitudes.map((solicitud) => solicitud.clienteId)),
        ]),
      },
    });
    const clientesAdvertidos = construirClientesAdvertidos(
      conflictivos,
      this.configuracionConflictivos.get().min_reportes,
    );
    const solicitudesPorId = new Map(
      solicitudes.map((solicitud) => [solicitud.id, solicitud]),
    );
    const zonasPorId = new Map(zonas.map((zona) => [zona.id, zona]));

    return ofertas.flatMap((oferta) => {
      const solicitud = solicitudesPorId.get(oferta.solicitudId);
      if (!solicitud) {
        return [];
      }
      return [
        toOfertaConSolicitud(
          oferta,
          solicitud,
          zonasPorId.get(solicitud.zonaId) ?? null,
          clientesAdvertidos.has(solicitud.clienteId),
        ),
      ];
    });
  }

  async crearOferta(
    usuarioId: string,
    solicitudId: string,
    dto: CrearOfertaDto,
  ): Promise<OfertaPublica> {
    const perfil = await this.perfilRepository.findOne({
      where: { usuarioId },
      relations: {
        usuario: {
          cuentaBancaria: true,
        },
      },
    });
    if (!perfil || !perfil.usuario) {
      throw new NotFoundException(
        'No existe un perfil de trabajador para este usuario',
      );
    }

    const evaluacion = evaluarTrabajadorParaOferta(
      perfil,
      Boolean(perfil.usuario.cuentaBancaria),
    );
    if (!evaluacion.puedeOfertar) {
      throw new ForbiddenException(
        evaluacion.motivo ?? 'No está habilitado para ofertar',
      );
    }

    const solicitud = await this.solicitudRepository.findOne({
      where: { id: solicitudId },
    });
    if (!solicitud) {
      throw new NotFoundException('Solicitud no encontrada');
    }
    if (solicitud.clienteId === usuarioId) {
      throw new ForbiddenException(
        'No puedes ofertar en tu propia solicitud',
      );
    }
    if (
      solicitud.estado !== EstadoSolicitud.PUBLICADA &&
      solicitud.estado !== EstadoSolicitud.CON_OFERTAS
    ) {
      throw new BadRequestException(
        'La solicitud ya no acepta ofertas',
      );
    }
    if (solicitud.venceEn.getTime() <= Date.now()) {
      throw new BadRequestException('La solicitud está vencida');
    }
    if (!perfil.especialidades.includes(solicitud.especialidad)) {
      throw new ForbiddenException(
        'La especialidad de la solicitud no coincide con tu perfil',
      );
    }

    const zona = await this.zonaRepository.findOne({
      where: { id: solicitud.zonaId },
    });
    if (!zona) {
      throw new NotFoundException('Zona de la solicitud no encontrada');
    }
    if (!zona.activa) {
      throw new BadRequestException(
        'La zona de esta solicitud está desactivada y no acepta nuevas ofertas',
      );
    }

    const relaciones = await this.trabajadorZonaRepository.find({
      where: { trabajadorId: perfil.id },
    });
    const zonasTrabajador =
      relaciones.length === 0
        ? []
        : await this.zonaRepository.find({
            where: {
              id: In(relaciones.map((relacion) => relacion.zonaId)),
            },
          });
    const zonasActivas = zonasTrabajador.filter(
      (zonaTrabajador) => zonaTrabajador.activa,
    );
    if (zonasActivas.length === 0) {
      throw new ForbiddenException(
        'No tienes zonas de atención activas para ofertar',
      );
    }

    const { distancia } = evaluarCobertura(zona, zonasActivas);
    const fueraDeZona = distancia === null;
    const justificacion = dto.justificacion_fuera_de_zona?.trim() ?? '';
    if (
      fueraDeZona &&
      (justificacion.length < 15 || justificacion.length > 500)
    ) {
      throw new BadRequestException(
        'Debes justificar la oferta fuera de tu cobertura (entre 15 y 500 caracteres)',
      );
    }

    const existente = await this.ofertaRepository.findOne({
      where: {
        solicitudId,
        trabajadorId: perfil.id,
      },
    });
    if (existente) {
      throw new BadRequestException(
        'Ya enviaste una oferta para esta solicitud',
      );
    }

    const fechaPropuesta = new Date(dto.fecha_propuesta);
    const oferta = this.ofertaRepository.create({
      solicitudId,
      trabajadorId: perfil.id,
      precioEstimado: dto.precio_estimado,
      costoTransporte: dto.costo_transporte,
      fechaPropuesta,
      mensaje: dto.mensaje ?? null,
      estado: EstadoOferta.ENVIADA,
      fueraDeZona,
      distanciaZona: distancia,
      justificacionFueraZona: fueraDeZona ? justificacion : null,
    });

    try {
      await this.dataSource.transaction(async (manager) => {
        const solicitudActual = await manager.findOne(Solicitud, {
          where: { id: solicitudId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!solicitudActual) {
          throw new NotFoundException('Solicitud no encontrada');
        }
        if (
          solicitudActual.estado !== EstadoSolicitud.PUBLICADA &&
          solicitudActual.estado !== EstadoSolicitud.CON_OFERTAS
        ) {
          throw new BadRequestException(
            'La solicitud ya no acepta ofertas',
          );
        }

        const zonaActual = await manager.findOne(Zona, {
          where: { id: solicitudActual.zonaId },
        });
        if (!zonaActual?.activa) {
          throw new BadRequestException(
            'La zona de esta solicitud está desactivada y no acepta nuevas ofertas',
          );
        }

        await manager.save(Oferta, oferta);
        if (solicitudActual.estado === EstadoSolicitud.PUBLICADA) {
          solicitudActual.estado = EstadoSolicitud.CON_OFERTAS;
          await manager.save(Solicitud, solicitudActual);
          await this.registrarHistorial(
            manager,
            solicitudActual.id,
            EstadoSolicitud.CON_OFERTAS,
            usuarioId,
          );
        }
      });
    } catch (error) {
      if (this.esOfertaDuplicada(error)) {
        throw new BadRequestException(
          'Ya enviaste una oferta para esta solicitud',
        );
      }
      throw error;
    }

    return toOfertaPublica(oferta);
  }

  private esOfertaDuplicada(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) {
      return false;
    }
    const driverError = (
      error as { driverError?: { code?: string } }
    ).driverError;
    return driverError?.code === '23505';
  }

  async elegirOferta(
    clienteId: string,
    solicitudId: string,
    dto: ElegirOfertaDto,
  ): Promise<PagoPublico> {
    return this.dataSource.transaction(async (manager) => {
      const solicitud = await manager.findOne(Solicitud, {
        where: { id: solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!solicitud || solicitud.clienteId !== clienteId) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      if (
        solicitud.estado !== EstadoSolicitud.PUBLICADA &&
        solicitud.estado !== EstadoSolicitud.CON_OFERTAS &&
        solicitud.estado !== EstadoSolicitud.PENDIENTE_PAGO
      ) {
        throw new BadRequestException(
          'La solicitud no está disponible para elegir una oferta',
        );
      }
      if (solicitud.venceEn.getTime() <= Date.now()) {
        throw new BadRequestException('La solicitud está vencida');
      }

      const oferta = await manager.findOne(Oferta, {
        where: {
          id: dto.oferta_id,
          solicitudId,
        },
        lock: { mode: 'pessimistic_write' },
      });
      if (!oferta) {
        throw new NotFoundException('Oferta no encontrada');
      }

      const esRenovacion =
        solicitud.estado === EstadoSolicitud.PENDIENTE_PAGO;
      if (esRenovacion) {
        if (oferta.estado !== EstadoOferta.ELEGIDA) {
          throw new BadRequestException(
            'Solo puede renovar el QR de la oferta elegida',
          );
        }
      } else if (oferta.estado !== EstadoOferta.ENVIADA) {
        throw new BadRequestException(
          'La oferta no está disponible para ser elegida',
        );
      }

      const pago = await this.pagosService.crearPagoInicial(
        manager,
        solicitud,
        oferta,
      );

      if (!esRenovacion) {
        oferta.estado = EstadoOferta.ELEGIDA;
        await manager.save(Oferta, oferta);

        const precio = manager.create(Precio, {
          solicitudId,
          tipo: TipoPrecio.PREVIO,
          monto: pago.precioTotalAcordado,
          motivo: null,
          fotoEvidenciaUrl: null,
          aprobadoCliente: true,
        });
        await manager.save(Precio, precio);

        solicitud.estado = EstadoSolicitud.PENDIENTE_PAGO;
        await manager.save(Solicitud, solicitud);
        await this.registrarHistorial(
          manager,
          solicitud.id,
          EstadoSolicitud.PENDIENTE_PAGO,
          clienteId,
        );
      }

      return toPagoPublico(pago);
    });
  }

  async registrarPrecioFinal(
    usuarioId: string,
    solicitudId: string,
    dto: CrearPrecioFinalDto,
  ): Promise<PrecioPublico> {
    const perfil = await this.obtenerPerfilTrabajador(usuarioId);

    return this.dataSource.transaction(async (manager) => {
      const solicitud = await manager.findOne(Solicitud, {
        where: { id: solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !solicitud ||
        solicitud.trabajadorConfirmadoId !== perfil.id
      ) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      if (solicitud.estado !== EstadoSolicitud.CONFIRMADA) {
        throw new BadRequestException(
          'La solicitud no está confirmada',
        );
      }

      const pago = await manager.findOne(Pago, {
        where: { solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago || pago.estadoQr !== EstadoQr.PAGADO) {
        throw new BadRequestException(
          'La solicitud no tiene el pago inicial confirmado',
        );
      }

      const existente = await manager.findOne(Precio, {
        where: {
          solicitudId,
          tipo: TipoPrecio.FINAL,
        },
      });
      if (existente) {
        throw new BadRequestException(
          'Ya existe un precio final para esta solicitud',
        );
      }

      const calculo = this.reglas.calcularPrecioFinal(
        dto.monto,
        pago.pagoInicial25,
      );
      const precio = manager.create(Precio, {
        solicitudId,
        tipo: TipoPrecio.FINAL,
        monto: calculo.total,
        motivo: null,
        fotoEvidenciaUrl: null,
        aprobadoCliente: null,
      });
      await manager.save(Precio, precio);

      return toPrecioPublico(precio);
    });
  }

  async responderPrecioFinal(
    clienteId: string,
    solicitudId: string,
    dto: ResponderPrecioDto,
  ): Promise<ResolucionPrecio> {
    return this.dataSource.transaction(async (manager) => {
      const solicitud = await manager.findOne(Solicitud, {
        where: { id: solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!solicitud || solicitud.clienteId !== clienteId) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      if (solicitud.estado !== EstadoSolicitud.CONFIRMADA) {
        throw new BadRequestException(
          'La solicitud no está pendiente de precio final',
        );
      }

      const precio = await manager.findOne(Precio, {
        where: {
          solicitudId,
          tipo: TipoPrecio.FINAL,
        },
      });
      if (!precio || precio.aprobadoCliente !== null) {
        throw new BadRequestException(
          'No hay un precio final pendiente de respuesta',
        );
      }

      const pago = await manager.findOne(Pago, {
        where: { solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago || pago.estadoQr !== EstadoQr.PAGADO) {
        throw new BadRequestException(
          'La solicitud no tiene el pago inicial confirmado',
        );
      }

      if (dto.aprobado) {
        if (precio.monto < pago.pagoInicial25) {
          throw new BadRequestException(
            'El precio final no puede ser menor al pago inicial del 25%',
          );
        }
        precio.aprobadoCliente = true;
        await manager.save(Precio, precio);

        pago.precioTotalAcordado = precio.monto;
        pago.saldo75 = this.reglas.redondearBs(
          precio.monto - pago.pagoInicial25,
        );
        pago.comision5 = this.reglas.redondearBs(
          precio.monto *
            (this.configuracion.get().comision_pct / 100),
        );
        pago.parteTrabajador20 =
          pago.pagoInicial25 - pago.comision5;
        if (pago.parteTrabajador20 < 0) {
          throw new BadRequestException(
            'El precio final no permite cubrir la comisión con el pago inicial del 25%',
          );
        }
        await manager.save(Pago, pago);

        solicitud.estado = EstadoSolicitud.EN_PROGRESO;
        await manager.save(Solicitud, solicitud);
        await this.registrarHistorial(
          manager,
          solicitud.id,
          EstadoSolicitud.EN_PROGRESO,
          clienteId,
        );

        return {
          precio: toPrecioPublico(precio),
          pago: toPagoPublico(pago),
          devolucion: null,
          estado_solicitud: solicitud.estado,
        };
      }

      precio.aprobadoCliente = false;
      await manager.save(Precio, precio);

      solicitud.estado = EstadoSolicitud.ANULADA;
      solicitud.cerradaEn = new Date();
      await manager.save(Solicitud, solicitud);
      await this.cerrarOfertas(manager, solicitud.id);

      const devolucion =
        await this.pagosService.registrarDevolucion(
          manager,
          pago,
          'Rechazo del precio final',
        );
      await this.registrarHistorial(
        manager,
        solicitud.id,
        EstadoSolicitud.ANULADA,
        clienteId,
      );

      return {
        precio: toPrecioPublico(precio),
        pago: toPagoPublico(pago),
        devolucion: toDevolucionPublica(devolucion),
        estado_solicitud: solicitud.estado,
      };
    });
  }

  async registrarIncremento(
    usuarioId: string,
    solicitudId: string,
    dto: CrearIncrementoDto,
  ): Promise<PrecioPublico> {
    const perfil = await this.obtenerPerfilTrabajador(usuarioId);

    return this.dataSource.transaction(async (manager) => {
      const solicitud = await manager.findOne(Solicitud, {
        where: { id: solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !solicitud ||
        solicitud.trabajadorConfirmadoId !== perfil.id
      ) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      if (solicitud.estado !== EstadoSolicitud.EN_PROGRESO) {
        throw new BadRequestException(
          'La solicitud no está en progreso',
        );
      }

      const pendiente = await manager.findOne(Precio, {
        where: {
          solicitudId,
          tipo: TipoPrecio.INCREMENTO,
          aprobadoCliente: IsNull(),
        },
      });
      if (pendiente) {
        throw new BadRequestException(
          'Ya hay un incremento pendiente de respuesta',
        );
      }

      const monto = this.reglas.redondearBs(dto.monto);
      if (monto <= 0) {
        throw new BadRequestException(
          'El monto del incremento debe ser mayor a 0',
        );
      }

      const precio = manager.create(Precio, {
        solicitudId,
        tipo: TipoPrecio.INCREMENTO,
        monto,
        motivo: dto.motivo,
        fotoEvidenciaUrl: dto.foto_evidencia_url,
        aprobadoCliente: null,
      });
      await manager.save(Precio, precio);

      return toPrecioPublico(precio);
    });
  }

  async responderIncremento(
    clienteId: string,
    solicitudId: string,
    precioId: string,
    dto: ResponderPrecioDto,
  ): Promise<ResolucionPrecio> {
    return this.dataSource.transaction(async (manager) => {
      const solicitud = await manager.findOne(Solicitud, {
        where: { id: solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!solicitud || solicitud.clienteId !== clienteId) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      if (solicitud.estado !== EstadoSolicitud.EN_PROGRESO) {
        throw new BadRequestException(
          'La solicitud no está en progreso',
        );
      }

      const precio = await manager.findOne(Precio, {
        where: {
          id: precioId,
          solicitudId,
          tipo: TipoPrecio.INCREMENTO,
        },
      });
      if (!precio) {
        throw new NotFoundException('Incremento no encontrado');
      }
      if (precio.aprobadoCliente !== null) {
        throw new BadRequestException(
          'El incremento ya fue respondido',
        );
      }

      const pago = await manager.findOne(Pago, {
        where: { solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!pago || pago.estadoQr !== EstadoQr.PAGADO) {
        throw new BadRequestException(
          'La solicitud no tiene el pago inicial confirmado',
        );
      }

      if (dto.aprobado) {
        precio.aprobadoCliente = true;
        await manager.save(Precio, precio);

        pago.precioTotalAcordado = this.reglas.redondearBs(
          pago.precioTotalAcordado + precio.monto,
        );
        pago.saldo75 = this.reglas.redondearBs(
          pago.saldo75 + precio.monto,
        );
        await manager.save(Pago, pago);

        return {
          precio: toPrecioPublico(precio),
          pago: toPagoPublico(pago),
          devolucion: null,
          estado_solicitud: solicitud.estado,
        };
      }

      precio.aprobadoCliente = false;
      await manager.save(Precio, precio);

      solicitud.estado = EstadoSolicitud.ANULADA;
      solicitud.cerradaEn = new Date();
      await manager.save(Solicitud, solicitud);
      await this.cerrarOfertas(manager, solicitud.id);

      const devolucion =
        await this.pagosService.registrarDevolucion(
          manager,
          pago,
          'Rechazo de incremento',
        );
      await this.registrarHistorial(
        manager,
        solicitud.id,
        EstadoSolicitud.ANULADA,
        clienteId,
      );

      return {
        precio: toPrecioPublico(precio),
        pago: toPagoPublico(pago),
        devolucion: toDevolucionPublica(devolucion),
        estado_solicitud: solicitud.estado,
      };
    });
  }

  async terminarTrabajo(
    usuarioId: string,
    solicitudId: string,
  ): Promise<SolicitudPublica> {
    const perfil = await this.obtenerPerfilTrabajador(usuarioId);

    return this.dataSource.transaction(async (manager) => {
      const solicitud = await manager.findOne(Solicitud, {
        where: { id: solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !solicitud ||
        solicitud.trabajadorConfirmadoId !== perfil.id
      ) {
        throw new NotFoundException('Solicitud no encontrada');
      }

      const zona = await manager.findOne(Zona, {
        where: { id: solicitud.zonaId },
      });

      if (
        solicitud.estado === EstadoSolicitud.TERMINADA_TRABAJADOR
      ) {
        return toSolicitudPublica(solicitud, zona);
      }
      if (solicitud.estado !== EstadoSolicitud.EN_PROGRESO) {
        throw new BadRequestException(
          'La solicitud no está en progreso',
        );
      }

      solicitud.estado = EstadoSolicitud.TERMINADA_TRABAJADOR;
      await manager.save(Solicitud, solicitud);
      await this.registrarHistorial(
        manager,
        solicitud.id,
        EstadoSolicitud.TERMINADA_TRABAJADOR,
        usuarioId,
      );

      return toSolicitudPublica(solicitud, zona);
    });
  }

  async cancelar(
    usuarioId: string,
    rolActivo: Rol,
    solicitudId: string,
    dto: CancelarSolicitudDto,
  ): Promise<ResolucionCancelacion> {
    const seguimiento: { clienteId: string | null } = {
      clienteId: null,
    };
    const resultado = await this.dataSource.transaction(
      async (manager) => {
        const solicitud = await manager.findOne(Solicitud, {
          where: { id: solicitudId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!solicitud) {
          throw new NotFoundException('Solicitud no encontrada');
        }

        const esCliente = solicitud.clienteId === usuarioId;
        if (esCliente) {
          seguimiento.clienteId = solicitud.clienteId;
        }
        let perfilTrabajador: PerfilTrabajador | null = null;
      if (!esCliente) {
        if (
          rolActivo !== Rol.TRABAJADOR ||
          solicitud.trabajadorConfirmadoId === null
        ) {
          throw new NotFoundException('Solicitud no encontrada');
        }
        perfilTrabajador = await manager.findOne(
          PerfilTrabajador,
          { where: { usuarioId } },
        );
        if (
          !perfilTrabajador ||
          perfilTrabajador.id !==
            solicitud.trabajadorConfirmadoId
        ) {
          throw new NotFoundException('Solicitud no encontrada');
        }
      }

      if (
        solicitud.estado === EstadoSolicitud.FINALIZADA ||
        solicitud.estado === EstadoSolicitud.CANCELADA ||
        solicitud.estado === EstadoSolicitud.ANULADA
      ) {
        throw new BadRequestException(
          'La solicitud ya está cerrada',
        );
      }

      const ahora = new Date();
      const actor = esCliente ? 'CLIENTE' : 'TRABAJADOR';

      let numeroFalta: number | undefined;
      if (actor === 'TRABAJADOR' && perfilTrabajador) {
        const faltas = await manager.count(Suspension, {
          where: { trabajadorId: perfilTrabajador.id },
        });
        numeroFalta = faltas + 1;
      }

      const evaluacion = this.reglas.evaluarCancelacion(
        actor,
        solicitud.fechaCitaPreferida,
        ahora,
        numeroFalta,
        {
          horasSinPenalidad:
            this.configuracion.get()
              .horas_cancelacion_sin_penalidad,
          diasHabilesDevolucion:
            this.configuracion.get().dias_habiles_devolucion,
        },
      );

      const pago = await manager.findOne(Pago, {
        where: { solicitudId },
        lock: { mode: 'pessimistic_write' },
      });
      const pagoConfirmado = pago?.estadoQr === EstadoQr.PAGADO;

      let devolucion: Devolucion | null = null;
      let suspension: Suspension | null = null;
      let transferencia: TransferenciaPublica | null = null;

      if (pago && pago.estadoQr === EstadoQr.PENDIENTE) {
        pago.estadoQr = EstadoQr.VENCIDO;
        await manager.save(Pago, pago);
      }

      if (pago && pagoConfirmado) {
        if (evaluacion.devolverPagoInicial) {
          devolucion =
            await this.pagosService.registrarDevolucion(
              manager,
              pago,
              `Cancelación: ${dto.motivo}`,
            );
        } else if (actor === 'CLIENTE') {
          transferencia =
            await this.pagosService.registrarTransferencia(
              manager,
              pago,
              usuarioId,
            );
        }
      }

      if (evaluacion.suspenderTrabajador && perfilTrabajador) {
        suspension = await this.sanciones.aplicarFalta(
          manager,
          perfilTrabajador.id,
          `Cancelación con menos de 2 horas: ${dto.motivo}`,
          usuarioId,
          ahora,
          {
            perfil: perfilTrabajador,
            numeroFalta: evaluacion.numeroFalta ?? undefined,
          },
        );
      }

      solicitud.estado = EstadoSolicitud.CANCELADA;
      solicitud.cerradaEn = ahora;
      await manager.save(Solicitud, solicitud);
      await this.cerrarOfertas(manager, solicitud.id);
      await this.registrarHistorial(
        manager,
        solicitud.id,
        EstadoSolicitud.CANCELADA,
        usuarioId,
      );

      const zona = await manager.findOne(Zona, {
        where: { id: solicitud.zonaId },
      });

      return {
        solicitud: toSolicitudPublica(solicitud, zona),
        pago: pago ? toPagoPublico(pago) : null,
        devolucion: devolucion
          ? toDevolucionPublica(devolucion)
          : null,
        suspension: suspension
          ? toSuspensionPublica(suspension)
          : null,
        transferencia,
      };
      },
    );

    if (seguimiento.clienteId) {
      await this.conflictivos.refrescarCliente(seguimiento.clienteId);
    }
    return resultado;
  }

  private async cargarSolicitudConAcceso(
    usuarioId: string,
    solicitudId: string,
    rolActivo: Rol,
    relations: FindOptionsRelations<Solicitud> = {},
  ): Promise<Solicitud> {
    const solicitud = await this.solicitudRepository.findOne({
      where: { id: solicitudId },
      relations,
    });
    if (!solicitud) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    if (solicitud.clienteId === usuarioId) {
      return solicitud;
    }

    if (rolActivo !== Rol.TRABAJADOR) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    const perfil = await this.perfilRepository.findOne({
      where: { usuarioId },
    });
    if (
      !perfil ||
      solicitud.trabajadorConfirmadoId !== perfil.id ||
      !ESTADOS_TRABAJADOR_ASIGNADO.includes(solicitud.estado)
    ) {
      throw new ForbiddenException(
        'No tienes acceso a esta solicitud',
      );
    }

    return solicitud;
  }

  private async obtenerPerfilTrabajador(
    usuarioId: string,
  ): Promise<PerfilTrabajador> {
    const perfil = await this.perfilRepository.findOne({
      where: { usuarioId },
    });
    if (!perfil) {
      throw new NotFoundException(
        'No existe un perfil de trabajador para este usuario',
      );
    }
    return perfil;
  }

  private async cerrarOfertas(
    manager: EntityManager,
    solicitudId: string,
  ): Promise<void> {
    await manager.update(
      Oferta,
      {
        solicitudId,
        estado: In([
          EstadoOferta.ENVIADA,
          EstadoOferta.ELEGIDA,
        ]),
      },
      { estado: EstadoOferta.CERRADA },
    );
  }

  private async registrarHistorial(
    manager: EntityManager,
    solicitudId: string,
    estado: EstadoSolicitud,
    usuarioId: string,
  ): Promise<void> {
    const historial = manager.create(HistorialEstado, {
      solicitudId,
      estado,
      usuarioId,
    });
    await manager.save(HistorialEstado, historial);
  }
}

