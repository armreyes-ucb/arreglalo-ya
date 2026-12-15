import { Component, computed, input } from '@angular/core';
import type { RendimientoTrabajador } from '../core/models';

type ClaveIndicador = 'completados' | 'cancelados' | 'pendientes';

interface IndicadorVista {
  clave: ClaveIndicador;
  etiqueta: string;
  cantidad: number;
  porcentaje: number;
}

/**
 * Indicadores visuales del resumen de rendimiento de un prestador.
 * Es un componente presentacional: recibe el resumen ya calculado por la API
 * y se reutiliza en el panel del trabajador y en su perfil público.
 */
@Component({
  selector: 'app-resumen-rendimiento',
  styles: [':host { display: block; }'],
  template: `
    <section class="tarjeta rendimiento" aria-label="Resumen de rendimiento">
      <div class="tarjeta__cabecera">
        <div>
          <h2>Resumen de rendimiento</h2>
          <p class="small muted rendimiento__subtitulo">{{ subtitulo() }}</p>
        </div>
        @if (total() > 0) {
          <span class="etiqueta-suave">{{ total() }} servicio(s)</span>
        }
      </div>

      @if (total() === 0) {
        <div class="vacio">
          <div class="vacio__icono" aria-hidden="true">%</div>
          <p>{{ mensajeVacio() }}</p>
        </div>
      } @else {
        <div class="rendimiento__barra" role="img" [attr.aria-label]="resumenAccesible()">
          @for (item of indicadores(); track item.clave) {
            @if (item.porcentaje > 0) {
              <span
                class="rendimiento__segmento"
                [class]="'rendimiento__segmento rendimiento__segmento--' + item.clave"
                [style.width.%]="item.porcentaje"
                [attr.title]="item.etiqueta + ': ' + item.porcentaje + '%'"
              ></span>
            }
          }
        </div>

        <div class="rejilla rejilla--3 mt-2">
          @for (item of indicadores(); track item.clave) {
            <div class="rendimiento__item">
              <div class="fila fila--separada">
                <span class="rendimiento__nombre">
                  <span
                    class="rendimiento__punto"
                    [class]="'rendimiento__punto rendimiento__punto--' + item.clave"
                    aria-hidden="true"
                  ></span>
                  {{ item.etiqueta }}
                </span>
                <strong class="rendimiento__porcentaje">{{ item.porcentaje }}%</strong>
              </div>
              <div
                class="rendimiento__pista"
                role="progressbar"
                [attr.aria-label]="item.etiqueta"
                aria-valuemin="0"
                aria-valuemax="100"
                [attr.aria-valuenow]="item.porcentaje"
              >
                <span
                  class="rendimiento__relleno"
                  [class]="'rendimiento__relleno rendimiento__relleno--' + item.clave"
                  [style.width.%]="item.porcentaje"
                ></span>
              </div>
              <span class="small muted"> {{ item.cantidad }} de {{ total() }} servicio(s) </span>
            </div>
          }
        </div>

        <p class="small muted mt-2 rendimiento__nota">
          Los pendientes incluyen servicios confirmados, en progreso o terminados por el técnico que
          aún no se finalizan.
        </p>
      }
    </section>
  `,
})
export class ResumenRendimiento {
  readonly rendimiento = input.required<RendimientoTrabajador>();
  readonly subtitulo = input('Porcentaje de servicios asignados según su estado.');
  readonly mensajeVacio = input('Aún no hay servicios asignados para mostrar.');

  protected readonly total = computed(() => this.rendimiento().total_servicios);

  protected readonly indicadores = computed<IndicadorVista[]>(() => {
    const r = this.rendimiento();
    return [
      {
        clave: 'completados',
        etiqueta: 'Completados',
        cantidad: r.completados.cantidad,
        porcentaje: r.completados.porcentaje,
      },
      {
        clave: 'cancelados',
        etiqueta: 'Cancelados',
        cantidad: r.cancelados.cantidad,
        porcentaje: r.cancelados.porcentaje,
      },
      {
        clave: 'pendientes',
        etiqueta: 'Pendientes',
        cantidad: r.pendientes.cantidad,
        porcentaje: r.pendientes.porcentaje,
      },
    ];
  });

  protected readonly resumenAccesible = computed(() => {
    const r = this.rendimiento();
    return (
      `Servicios del prestador: ${r.total_servicios} en total. ` +
      `Completados ${r.completados.porcentaje}%, ` +
      `cancelados ${r.cancelados.porcentaje}%, ` +
      `pendientes ${r.pendientes.porcentaje}%.`
    );
  });
}
