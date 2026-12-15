import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import type { PerfilTrabajadorPropio, RendimientoTrabajador } from '../../core/models';
import { SolicitudesService } from '../../core/solicitudes.service';
import { TrabajadoresService } from '../../core/trabajadores.service';
import { VerificacionService } from '../../core/verificacion.service';
import { PanelTrabajador } from './panel';

const PERFIL: PerfilTrabajadorPropio = {
  id: 'perfil-1',
  usuario_id: 'usuario-1',
  nombre_completo: 'Ana Pérez',
  telefono: '+59170000001',
  especialidades: ['PLOMERIA'],
  horarios: null,
  precios_estimados: {},
  promedio: 4.8,
  trabajos_completados: 12,
  estado: 'ACTIVO',
  nivel_verificacion: 3,
  acepto_contrato_digital: true,
  zonas: [],
  fotos_trabajos: [],
  vence_antecedentes: '2027-01-01',
  antecedentes_por_vencer: false,
  antecedentes_vencidos: false,
  puede_ofertar: true,
  motivo_bloqueo: null,
  pausa: {
    pausado: false,
    estado: null,
    inicio: null,
    vence_en: null,
    dias_restantes: null,
    aviso: false,
    baja_en: null,
  },
};

const RENDIMIENTO: RendimientoTrabajador = {
  total_servicios: 5,
  completados: { cantidad: 2, porcentaje: 40 },
  cancelados: { cantidad: 1, porcentaje: 20 },
  pendientes: { cantidad: 2, porcentaje: 40 },
};

describe('PanelTrabajador - resumen de rendimiento', () => {
  async function crearComponente(rendimiento: () => Promise<RendimientoTrabajador>) {
    const trabajadores = {
      perfilPropio: vi.fn().mockResolvedValue(PERFIL),
      rendimiento: vi.fn(rendimiento),
    };
    const verificacion = { estado: vi.fn().mockResolvedValue(null) };
    const solicitudes = { misOfertas: vi.fn().mockResolvedValue([]) };

    await TestBed.configureTestingModule({
      imports: [PanelTrabajador],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: TrabajadoresService, useValue: trabajadores },
        { provide: VerificacionService, useValue: verificacion },
        { provide: SolicitudesService, useValue: solicitudes },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PanelTrabajador);
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, trabajadores };
  }

  it('carga y muestra el resumen de rendimiento del trabajador autenticado', async () => {
    const { fixture, trabajadores } = await crearComponente(() => Promise.resolve(RENDIMIENTO));
    const raiz = fixture.nativeElement as HTMLElement;
    const texto = raiz.textContent ?? '';

    expect(trabajadores.rendimiento).toHaveBeenCalledTimes(1);
    expect(texto).toContain('Resumen de rendimiento');
    expect(texto).toContain('Completados');
    expect(texto).toContain('40%');
    expect(texto).toContain('2 de 5 servicio(s)');
  });

  it('muestra el estado vacío cuando el trabajador no tiene servicios asignados', async () => {
    const { fixture } = await crearComponente(() =>
      Promise.resolve({
        total_servicios: 0,
        completados: { cantidad: 0, porcentaje: 0 },
        cancelados: { cantidad: 0, porcentaje: 0 },
        pendientes: { cantidad: 0, porcentaje: 0 },
      }),
    );
    const raiz = fixture.nativeElement as HTMLElement;

    expect(raiz.querySelector('.rendimiento__barra')).toBeNull();
    expect(raiz.textContent).toContain('Aún no tienes servicios asignados');
  });

  it('muestra un error con opción de reintentar si falla la carga del rendimiento', async () => {
    const { fixture, trabajadores } = await crearComponente(() =>
      Promise.reject(new Error('No se pudo cargar el rendimiento')),
    );
    fixture.detectChanges();
    const raiz = fixture.nativeElement as HTMLElement;

    expect(raiz.textContent).toContain('No se pudo cargar el rendimiento');
    const boton = Array.from(raiz.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Reintentar'),
    );
    expect(boton).toBeTruthy();

    trabajadores.rendimiento.mockResolvedValueOnce(RENDIMIENTO);
    boton?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(trabajadores.rendimiento).toHaveBeenCalledTimes(2);
    expect(raiz.textContent).toContain('40%');
  });
});
