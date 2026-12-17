import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { CompletitudPerfil } from '../core/models';

@Component({
  selector: 'app-completitud-perfil',
  imports: [RouterLink],
  styles: [
    `
      .completitud__cabecera {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        flex-wrap: wrap;
      }
      .completitud__porcentaje {
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--azul-900);
        line-height: 1;
      }
      .completitud__barra {
        height: 10px;
        border-radius: 999px;
        background: var(--borde);
        overflow: hidden;
        margin: 0.85rem 0 0.5rem;
      }
      .completitud__relleno {
        height: 100%;
        border-radius: inherit;
        transition: width 0.3s ease;
      }
      .completitud__relleno--alto {
        background: var(--verde-500);
      }
      .completitud__relleno--medio {
        background: var(--ambar-500);
      }
      .completitud__relleno--bajo {
        background: var(--rojo-500);
      }
      .completitud__lista {
        margin: 0.25rem 0 0;
        padding-left: 1.25rem;
      }
      .completitud__lista li {
        margin-bottom: 0.2rem;
      }
    `,
  ],
  template: `
    <div class="tarjeta">
      <div class="completitud__cabecera">
        <div>
          <h2 style="margin: 0">Perfil completo</h2>
          <p class="small muted" style="margin: 0.25rem 0 0">
            @if (completitud().completo) {
              Tu perfil tiene toda la información necesaria para que los clientes te encuentren.
            } @else {
              Completá los datos pendientes para mejorar tu perfil profesional.
            }
          </p>
        </div>
        <strong class="completitud__porcentaje">{{ completitud().porcentaje }}%</strong>
      </div>

      <div
        class="completitud__barra"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="completitud().porcentaje"
        [attr.aria-label]="'Completitud del perfil: ' + completitud().porcentaje + '%'"
      >
        <div
          [class]="'completitud__relleno ' + claseTono(completitud().porcentaje)"
          [style.width.%]="completitud().porcentaje"
        ></div>
      </div>

      @if (completitud().faltantes.length > 0) {
        <h3 class="small" style="margin-bottom: 0.25rem">Te falta registrar</h3>
        <ul class="small completitud__lista">
          @for (falta of completitud().faltantes; track falta) {
            <li>{{ falta }}</li>
          }
        </ul>
        @if (mostrarEnlaces()) {
          <div class="fila mt-1" style="gap: 0.5rem; flex-wrap: wrap">
            <a routerLink="/trabajador/perfil" class="btn btn--contorno btn--sm">
              Completar en mi perfil
            </a>
            <a routerLink="/trabajador/verificacion" class="btn btn--contorno btn--sm">
              Documentos y cuenta bancaria
            </a>
          </div>
        }
      } @else {
        <p class="small" style="color: var(--verde-700); margin: 0.5rem 0 0">
          No tienes información pendiente.
        </p>
      }
    </div>
  `,
})
export class CompletitudPerfilCard {
  readonly completitud = input.required<CompletitudPerfil>();
  readonly mostrarEnlaces = input(true);

  protected claseTono(porcentaje: number): string {
    if (porcentaje >= 80) {
      return 'completitud__relleno--alto';
    }
    if (porcentaje >= 50) {
      return 'completitud__relleno--medio';
    }
    return 'completitud__relleno--bajo';
  }
}
