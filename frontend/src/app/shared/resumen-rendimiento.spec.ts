import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { RendimientoTrabajador } from '../core/models';
import { ResumenRendimiento } from './resumen-rendimiento';

const RENDIMIENTO: RendimientoTrabajador = {
  total_servicios: 5,
  completados: { cantidad: 2, porcentaje: 40 },
  cancelados: { cantidad: 1, porcentaje: 20 },
  pendientes: { cantidad: 2, porcentaje: 40 },
};

const RENDIMIENTO_VACIO: RendimientoTrabajador = {
  total_servicios: 0,
  completados: { cantidad: 0, porcentaje: 0 },
  cancelados: { cantidad: 0, porcentaje: 0 },
  pendientes: { cantidad: 0, porcentaje: 0 },
};

async function crearComponente(rendimiento: RendimientoTrabajador, mensajeVacio?: string) {
  await TestBed.configureTestingModule({
    imports: [ResumenRendimiento],
    providers: [provideZonelessChangeDetection()],
  }).compileComponents();

  const fixture = TestBed.createComponent(ResumenRendimiento);
  fixture.componentRef.setInput('rendimiento', rendimiento);
  if (mensajeVacio !== undefined) {
    fixture.componentRef.setInput('mensajeVacio', mensajeVacio);
  }
  fixture.detectChanges();
  return fixture;
}

describe('ResumenRendimiento', () => {
  it('muestra porcentajes, cantidades y barras para completados, cancelados y pendientes', async () => {
    const fixture = await crearComponente(RENDIMIENTO);
    const raiz = fixture.nativeElement as HTMLElement;

    const porcentajes = Array.from(
      raiz.querySelectorAll<HTMLElement>('.rendimiento__porcentaje'),
    ).map((el) => el.textContent?.trim());
    expect(porcentajes).toEqual(['40%', '20%', '40%']);

    const barras = Array.from(raiz.querySelectorAll<HTMLElement>('.rendimiento__pista'));
    expect(barras.map((el) => el.getAttribute('aria-valuenow'))).toEqual(['40', '20', '40']);
    expect(
      barras.map((el) => el.querySelector<HTMLElement>('.rendimiento__relleno')?.style.width),
    ).toEqual(['40%', '20%', '40%']);

    const segmentos = Array.from(raiz.querySelectorAll<HTMLElement>('.rendimiento__segmento'));
    expect(segmentos.map((el) => el.style.width)).toEqual(['40%', '20%', '40%']);

    const barra = raiz.querySelector<HTMLElement>('.rendimiento__barra');
    expect(barra?.getAttribute('role')).toBe('img');
    expect(barra?.getAttribute('aria-label')).toContain('Completados 40%');
    expect(barra?.getAttribute('aria-label')).toContain('cancelados 20%');
    expect(barra?.getAttribute('aria-label')).toContain('pendientes 40%');

    const texto = raiz.textContent ?? '';
    expect(texto).toContain('Resumen de rendimiento');
    expect(texto).toContain('5 servicio(s)');
    expect(texto).toContain('2 de 5 servicio(s)');
    expect(texto).toContain('1 de 5 servicio(s)');
  });

  it('muestra el estado vacío cuando el prestador no tiene servicios asignados', async () => {
    const fixture = await crearComponente(RENDIMIENTO_VACIO, 'Todavía no hay servicios.');
    const raiz = fixture.nativeElement as HTMLElement;

    expect(raiz.querySelector('.rendimiento__barra')).toBeNull();
    expect(raiz.querySelector('.vacio')?.textContent).toContain('Todavía no hay servicios.');
    expect(raiz.querySelectorAll('.rendimiento__item')).toHaveLength(0);
    expect(raiz.querySelectorAll('.rendimiento__porcentaje')).toHaveLength(0);
    expect(raiz.textContent).not.toContain('NaN');
  });

  it('dibuja un solo segmento cuando todos los servicios están en una categoría', async () => {
    const fixture = await crearComponente({
      total_servicios: 3,
      completados: { cantidad: 3, porcentaje: 100 },
      cancelados: { cantidad: 0, porcentaje: 0 },
      pendientes: { cantidad: 0, porcentaje: 0 },
    });
    const raiz = fixture.nativeElement as HTMLElement;

    const segmentos = Array.from(raiz.querySelectorAll<HTMLElement>('.rendimiento__segmento'));
    expect(segmentos).toHaveLength(1);
    expect(segmentos[0].className).toContain('rendimiento__segmento--completados');
    expect(segmentos[0].style.width).toBe('100%');
    expect(
      Array.from(raiz.querySelectorAll<HTMLElement>('.rendimiento__porcentaje')).map((el) =>
        el.textContent?.trim(),
      ),
    ).toEqual(['100%', '0%', '0%']);
  });
});
