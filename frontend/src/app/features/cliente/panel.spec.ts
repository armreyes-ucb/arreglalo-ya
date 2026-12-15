import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../core/auth.service';
import { formatearBs } from '../../core/formato';
import type { ResumenMensualCliente, Solicitud } from '../../core/models';
import { SolicitudesService } from '../../core/solicitudes.service';
import { PanelCliente } from './panel';

const SOLICITUD: Solicitud = {
  id: 'solicitud-1',
  cliente_id: 'cliente-1',
  trabajador_confirmado_id: null,
  zona_id: 1,
  zona: null,
  especialidad: 'PLOMERIA',
  tipo_problema: 'Fuga de agua',
  descripcion: 'Fuga debajo del lavamanos',
  fotos_urls: [],
  direccion_oculta: 'Calle 1',
  fecha_cita_preferida: '2026-12-20T10:00:00.000Z',
  urgente: false,
  estado: 'PUBLICADA',
  creada_en: '2026-12-10T10:00:00.000Z',
  vence_en: '2027-01-10T10:00:00.000Z',
  entro_al_tope: null,
  cerrada_en: null,
};

const RESUMEN: ResumenMensualCliente = {
  anio: 2026,
  mes: 12,
  servicios_solicitados: 8,
  servicios_completados: 5,
  total_gastado: 1250.5,
};

function periodoActual(): { anio: number; mes: number } {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());
  return {
    anio: Number(partes.find((parte) => parte.type === 'year')?.value),
    mes: Number(partes.find((parte) => parte.type === 'month')?.value),
  };
}

function diferido<T>() {
  let resolver!: (valor: T) => void;
  const promesa = new Promise<T>((resolverPromesa) => {
    resolver = resolverPromesa;
  });
  return { promesa, resolver };
}

describe('PanelCliente', () => {
  async function crearPanel(
    respuesta: (
      anio: number,
      mes: number,
    ) => Promise<ResumenMensualCliente> = () =>
      Promise.resolve(RESUMEN),
  ) {
    const solicitudes = {
      mias: vi.fn().mockResolvedValue([SOLICITUD]),
      resumenMensual: vi.fn().mockImplementation(respuesta),
    };
    const auth = {
      usuario: () => ({ nombre_completo: 'Ana Pérez' }),
    };

    await TestBed.configureTestingModule({
      imports: [PanelCliente],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: SolicitudesService, useValue: solicitudes },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PanelCliente);
    await fixture.whenStable();
    await new Promise((resolver) => setTimeout(resolver, 0));
    fixture.detectChanges();
    return {
      fixture,
      componente: fixture.componentInstance as any,
      solicitudes,
    };
  }

  it('carga el mes actual y muestra los tres indicadores', async () => {
    const { fixture, solicitudes } = await crearPanel();
    const actual = periodoActual();

    expect(solicitudes.resumenMensual).toHaveBeenCalledWith(
      actual.anio,
      actual.mes,
    );
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('Servicios solicitados');
    expect(texto).toContain('Servicios completados');
    expect(texto).toContain('Total gastado');
    expect(texto).toContain(formatearBs(RESUMEN.total_gastado));
    expect(texto).toContain(
      'Importe de servicios finalizados durante el mes.',
    );
    fixture.destroy();
  });

  it('conserva las estadísticas previas del panel', async () => {
    const { fixture } = await crearPanel();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('Solicitudes activas');
    expect(texto).toContain('Total publicadas');
    expect(texto).toContain('Acciones rápidas');
    fixture.destroy();
  });

  it('permite consultar un periodo anterior', async () => {
    const { fixture, componente, solicitudes } = await crearPanel();
    const input = fixture.nativeElement.querySelector(
      '#periodo-resumen',
    ) as HTMLInputElement;
    input.value = '2026-11';

    componente.cambiarPeriodo({ target: input });
    await fixture.whenStable();
    await new Promise((resolver) => setTimeout(resolver, 0));

    expect(solicitudes.resumenMensual).toHaveBeenLastCalledWith(
      2026,
      11,
    );
    expect(componente.periodo()).toBe('2026-11');
    fixture.destroy();
  });

  it('muestra un aviso cuando no hay información', async () => {
    const { fixture } = await crearPanel(() =>
      Promise.resolve({
        anio: 2026,
        mes: 12,
        servicios_solicitados: 0,
        servicios_completados: 0,
        total_gastado: 0,
      }),
    );
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('Sin información para el periodo seleccionado.');
    expect(texto).toContain(formatearBs(0));
    fixture.destroy();
  });

  it('no presenta un error del backend como gasto cero', async () => {
    let intentos = 0;
    const { fixture, componente } = await crearPanel(() => {
      intentos += 1;
      return intentos === 1
        ? Promise.reject(new Error('Servicio no disponible'))
        : Promise.resolve(RESUMEN);
    });
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.textContent).toContain('Servicio no disponible');
    expect(elemento.textContent).not.toContain(formatearBs(0));
    expect(elemento.querySelector('.alerta--error')).not.toBeNull();

    componente.reintentarResumen();
    await fixture.whenStable();
    await new Promise((resolver) => setTimeout(resolver, 0));
    fixture.detectChanges();

    expect(elemento.textContent).toContain('Servicios solicitados');
    expect(elemento.textContent).not.toContain('Servicio no disponible');
    fixture.destroy();
  });

  it('ignora la respuesta obsoleta al cambiar de periodo rápido', async () => {
    const diciembre = diferido<ResumenMensualCliente>();
    const noviembre = diferido<ResumenMensualCliente>();
    const { fixture, componente } = await crearPanel((_anio, mes) =>
      mes === 11 ? noviembre.promesa : diciembre.promesa,
    );
    const input = fixture.nativeElement.querySelector(
      '#periodo-resumen',
    ) as HTMLInputElement;
    input.value = '2026-11';

    componente.cambiarPeriodo({ target: input });

    noviembre.resolver({
      anio: 2026,
      mes: 11,
      servicios_solicitados: 2,
      servicios_completados: 1,
      total_gastado: 20,
    });
    await new Promise((resolver) => setTimeout(resolver, 0));
    diciembre.resolver({
      anio: 2026,
      mes: 12,
      servicios_solicitados: 9,
      servicios_completados: 9,
      total_gastado: 999,
    });
    await new Promise((resolver) => setTimeout(resolver, 0));
    fixture.detectChanges();

    expect(componente.resumen()).toEqual({
      anio: 2026,
      mes: 11,
      servicios_solicitados: 2,
      servicios_completados: 1,
      total_gastado: 20,
    });
    fixture.destroy();
  });
});
