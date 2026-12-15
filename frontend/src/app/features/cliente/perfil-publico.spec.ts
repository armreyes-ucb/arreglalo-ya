import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import type { TrabajadorPublico, Zona } from '../../core/models';
import { TrabajadoresService } from '../../core/trabajadores.service';
import { PerfilPublico } from './perfil-publico';

const ZONA: Zona = {
  id: 1,
  nombre: 'Centro',
  otb: 'OTB Centro',
  municipio: 'Cercado',
  zonas_vecinas: [],
  activa: true,
};

const PERFIL: TrabajadorPublico = {
  id: 'perfil-1',
  nombre_completo: 'Ana Pérez',
  especialidades: ['PLOMERIA'],
  horarios: 'Lunes a sábado de 08:00 a 18:00',
  precios_estimados: { PLOMERIA: 80 },
  promedio: 4.8,
  trabajos_completados: 12,
  nivel_verificacion: 3,
  antecedentes_vencidos: false,
  zonas: [ZONA],
  fotos_trabajos: [],
  rendimiento: {
    total_servicios: 5,
    completados: { cantidad: 2, porcentaje: 40 },
    cancelados: { cantidad: 1, porcentaje: 20 },
    pendientes: { cantidad: 2, porcentaje: 40 },
  },
};

describe('PerfilPublico', () => {
  async function crearComponente() {
    const trabajadores = {
      perfilPublico: vi.fn().mockResolvedValue(PERFIL),
    };
    const ruta = {
      snapshot: {
        paramMap: convertToParamMap({ id: 'perfil-1' }),
      },
    };

    await TestBed.configureTestingModule({
      imports: [PerfilPublico],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: TrabajadoresService, useValue: trabajadores },
        { provide: ActivatedRoute, useValue: ruta },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PerfilPublico);
    await fixture.whenStable();
    const componente = fixture.componentInstance as any;
    componente.trabajador.set(PERFIL);
    componente.cargando.set(false);
    fixture.detectChanges();
    return { componente, fixture, trabajadores };
  }

  it('muestra horarios, trabajos, precios y opiniones vacías', async () => {
    const { fixture } = await crearComponente();
    const texto = fixture.nativeElement.textContent;

    expect(texto).toContain('Lunes a sábado');
    expect(texto).toContain('Trabajos realizados');
    expect(texto).toContain('12 trabajo(s) completados');
    expect(texto).toContain('Bs 80,00');
    expect(texto).toContain('Opiniones');
    expect(texto).toContain('Aún no hay opiniones');
  });

  it('no muestra documentos ni datos privados', async () => {
    const { fixture } = await crearComponente();
    const texto = fixture.nativeElement.textContent;

    expect(texto).not.toContain('Carnet');
    expect(texto).not.toContain('REJAP');
    expect(texto).not.toContain('Cuenta bancaria');
  });

  it('muestra el resumen de rendimiento del técnico a los clientes', async () => {
    const { fixture } = await crearComponente();
    const raiz = fixture.nativeElement as HTMLElement;
    const texto = raiz.textContent ?? '';

    expect(texto).toContain('Resumen de rendimiento');
    expect(texto).toContain('Servicios asignados a este técnico según su estado.');
    expect(
      Array.from(raiz.querySelectorAll<HTMLElement>('.rendimiento__porcentaje')).map((el) =>
        el.textContent?.trim(),
      ),
    ).toEqual(['40%', '20%', '40%']);
    expect(raiz.querySelectorAll('.rendimiento__segmento')).toHaveLength(3);
  });

  it('muestra un mensaje claro si el técnico todavía no tiene servicios asignados', async () => {
    const { componente, fixture } = await crearComponente();
    componente.trabajador.set({
      ...PERFIL,
      rendimiento: {
        total_servicios: 0,
        completados: { cantidad: 0, porcentaje: 0 },
        cancelados: { cantidad: 0, porcentaje: 0 },
        pendientes: { cantidad: 0, porcentaje: 0 },
      },
    });
    fixture.detectChanges();
    const raiz = fixture.nativeElement as HTMLElement;

    expect(raiz.querySelector('.rendimiento__barra')).toBeNull();
    expect(raiz.textContent).toContain(
      'Este técnico aún no tiene servicios asignados para mostrar.',
    );
  });
});
