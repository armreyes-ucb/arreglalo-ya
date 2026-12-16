import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { claseTonoSolicitud, etiquetaEstadoSolicitud } from '../../core/catalogos';
import { mensajeDeError } from '../../core/errores';
import type { ResumenMensualCliente, Solicitud } from '../../core/models';
import { SolicitudesService } from '../../core/solicitudes.service';
import { FechaHoraPipe, MonedaPipe } from '../../shared/pipes';

function periodoActual(): string {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());
  const anio = partes.find((parte) => parte.type === 'year')?.value;
  const mes = partes.find((parte) => parte.type === 'month')?.value;
  return `${anio}-${mes}`;
}

@Component({
  selector: 'app-panel-cliente',
  imports: [RouterLink, FechaHoraPipe, MonedaPipe],
  template: `
    <section class="pagina">
      <div class="contenedor">
        <div class="cabecera-pagina">
          <div>
            <span class="migaja">Panel del cliente</span>
            <h1>
              Hola,
              {{ auth.usuario()?.nombre_completo?.split(' ')?.[0] }}
            </h1>
            <p>Publica lo que necesitas o revisa el estado de tus solicitudes.</p>
          </div>
          <div class="fila">
            <a routerLink="/cliente/publicar" class="btn btn--ambar"> Publicar solicitud </a>
            <a routerLink="/cliente/buscar" class="btn btn--contorno"> Buscar técnicos </a>
          </div>
        </div>

        <div class="rejilla rejilla--3 seccion">
          <div class="tarjeta">
            <span class="estadistica__texto">Solicitudes activas</span>
            <span class="estadistica__valor">{{ activas().length }}</span>
            <span class="small muted">En búsqueda de técnico o en ejecución</span>
          </div>
          <div class="tarjeta">
            <span class="estadistica__texto">Total publicadas</span>
            <span class="estadistica__valor">{{ solicitudes().length }}</span>
            <span class="small muted">Historial completo</span>
          </div>
          <div class="tarjeta">
            <span class="estadistica__texto">Rol activo</span>
            <span class="estadistica__valor" style="font-size: 1.2rem">Cliente</span>
            <span class="small muted"
              >Puedes activar el rol de trabajador desde tu perfil si ofreces servicios.</span
            >
          </div>
        </div>

        <div class="tarjeta seccion">
          <div class="tarjeta__cabecera">
            <div>
              <h2>Resumen mensual</h2>
              <p class="small muted" style="margin: 0">
                Actividad de tus servicios en el mes seleccionado.
              </p>
            </div>
            <div class="campo" style="max-width: 12rem">
              <label class="etiqueta" for="periodo-resumen">Periodo</label>
              <input
                id="periodo-resumen"
                type="month"
                class="input"
                [value]="periodo()"
                [max]="mesMaximo"
                (change)="cambiarPeriodo($event)"
              />
            </div>
          </div>

          @if (cargandoResumen()) {
            <div class="cargando">
              <span class="girador"></span>
              Cargando resumen mensual…
            </div>
          } @else if (errorResumen()) {
            <div class="alerta alerta--error">
              <span>{{ errorResumen() }}</span>
              <button type="button" class="btn btn--contorno" (click)="reintentarResumen()">
                Reintentar
              </button>
            </div>
          } @else if (resumen(); as r) {
            <div class="rejilla rejilla--3">
              <div class="estadistica">
                <span class="estadistica__texto">Servicios solicitados</span>
                <span class="estadistica__valor">{{ r.servicios_solicitados }}</span>
              </div>
              <div class="estadistica">
                <span class="estadistica__texto">Servicios completados</span>
                <span class="estadistica__valor">{{ r.servicios_completados }}</span>
              </div>
              <div class="estadistica">
                <span class="estadistica__texto">Total gastado</span>
                <span class="estadistica__valor">{{ r.total_gastado | moneda }}</span>
                <span class="small muted">Importe de servicios finalizados durante el mes.</span>
              </div>
            </div>
            @if (
              r.servicios_solicitados === 0 &&
              r.servicios_completados === 0 &&
              r.total_gastado === 0
            ) {
              <p class="small muted mt-1">Sin información para el periodo seleccionado.</p>
            }
          }
        </div>

        <div class="rejilla rejilla--2 seccion">
          <div class="tarjeta">
            <div class="tarjeta__cabecera">
              <h2>Solicitudes recientes</h2>
              <a routerLink="/cliente/mis-solicitudes" class="small">Ver todas</a>
            </div>

            @if (cargando()) {
              <div class="cargando">
                <span class="girador"></span>
                Cargando tus solicitudes…
              </div>
            } @else if (error()) {
              <div class="alerta alerta--error">
                <span>{{ error() }}</span>
              </div>
            } @else if (solicitudes().length === 0) {
              <div class="vacio">
                <div class="vacio__icono">+</div>
                <p>
                  Aún no publicaste ninguna solicitud. Cuéntanos qué necesitas y recibe ofertas de
                  técnicos de tu zona.
                </p>
                <a routerLink="/cliente/publicar" class="btn btn--primario">
                  Publicar mi primera solicitud
                </a>
              </div>
            } @else {
              <div class="pila">
                @for (solicitud of recientes(); track solicitud.id) {
                  <a
                    [routerLink]="['/cliente/mis-solicitudes', solicitud.id]"
                    class="tarjeta tarjeta--plana"
                    style="color: inherit"
                  >
                    <div class="fila fila--separada">
                      <strong>{{ solicitud.tipo_problema }}</strong>
                      <span class="insignia" [class]="'insignia ' + claseTono(solicitud.estado)">
                        {{ etiquetaEstado(solicitud.estado) }}
                      </span>
                    </div>
                    <div class="small muted mt-1">
                      {{ solicitud.zona?.nombre }} ·
                      {{ solicitud.fecha_cita_preferida | fechaHora }}
                    </div>
                  </a>
                }
              </div>
            }
          </div>

          <div class="pila">
            <div class="tarjeta">
              <h2>Acciones rápidas</h2>
              <div class="pila mt-2">
                <a
                  routerLink="/cliente/publicar"
                  class="tarjeta tarjeta--plana"
                  style="color: inherit"
                >
                  <strong>Publicar una solicitud</strong>
                  <p class="small muted" style="margin: 0">
                    Describe el problema, sube fotos y elige tu zona.
                  </p>
                </a>
                <a
                  routerLink="/cliente/buscar"
                  class="tarjeta tarjeta--plana"
                  style="color: inherit"
                >
                  <strong>Buscar un técnico</strong>
                  <p class="small muted" style="margin: 0">
                    Explora perfiles verificados por especialidad y zona.
                  </p>
                </a>
                <a
                  routerLink="/cliente/mis-solicitudes"
                  class="tarjeta tarjeta--plana"
                  style="color: inherit"
                >
                  <strong>Revisar mis solicitudes</strong>
                  <p class="small muted" style="margin: 0">
                    Consulta ofertas, estados e historial.
                  </p>
                </a>
                <a
                  routerLink="/activar-trabajador"
                  class="tarjeta tarjeta--plana"
                  style="color: inherit"
                >
                  <strong>Ofrecer mis servicios</strong>
                  <p class="small muted" style="margin: 0">
                    Activa el rol de trabajador y recibe solicitudes de tu zona.
                  </p>
                </a>
              </div>
            </div>

            <div class="tarjeta">
              <h3>Pago del 25%</h3>
              <p class="small muted">
                Confirma al técnico pagando el 25% por QR. La dirección exacta y el contacto se
                revelan recién cuando la solicitud está confirmada.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class PanelCliente implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly solicitudesService = inject(SolicitudesService);

  protected readonly solicitudes = signal<Solicitud[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly etiquetaEstado = etiquetaEstadoSolicitud;
  protected readonly claseTono = claseTonoSolicitud;

  protected readonly resumen = signal<ResumenMensualCliente | null>(null);
  protected readonly cargandoResumen = signal(true);
  protected readonly errorResumen = signal('');
  protected readonly periodo = signal(periodoActual());
  protected readonly mesMaximo = periodoActual();
  private peticionResumen = 0;

  protected readonly activas = computed(() =>
    this.solicitudes().filter(
      (solicitud) => !['FINALIZADA', 'ANULADA', 'CANCELADA'].includes(solicitud.estado),
    ),
  );

  protected readonly recientes = computed(() => this.solicitudes().slice(0, 4));

  ngOnInit(): void {
    void this.cargar();
    void this.cargarResumen();
  }

  protected cambiarPeriodo(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    const valor = entrada.value;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(valor)) {
      entrada.value = this.periodo();
      return;
    }
    this.periodo.set(valor);
    void this.cargarResumen();
  }

  protected reintentarResumen(): void {
    void this.cargarResumen();
  }

  private async cargarResumen(): Promise<void> {
    const [anio, mes] = this.periodo().split('-').map(Number);
    const peticion = ++this.peticionResumen;
    this.cargandoResumen.set(true);
    this.errorResumen.set('');
    try {
      const datos = await this.solicitudesService.resumenMensual(anio, mes);
      if (peticion !== this.peticionResumen) {
        return;
      }
      this.resumen.set(datos);
    } catch (error) {
      if (peticion !== this.peticionResumen) {
        return;
      }
      this.resumen.set(null);
      this.errorResumen.set(mensajeDeError(error));
    } finally {
      if (peticion === this.peticionResumen) {
        this.cargandoResumen.set(false);
      }
    }
  }

  private async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      this.solicitudes.set(await this.solicitudesService.mias());
    } catch (error) {
      this.error.set(mensajeDeError(error));
    } finally {
      this.cargando.set(false);
    }
  }
}
