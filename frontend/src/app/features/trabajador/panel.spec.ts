import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../core/auth.service';
import type { PerfilTrabajadorPropio } from '../../core/models';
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
  servicios_activos: 3,
  limite_servicios_activos: 5,
  carga_completa: false,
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

describe('PanelTrabajador', () => {
  async function crearComponente(perfil: PerfilTrabajadorPropio = PERFIL) {
    const auth = {
      usuario: vi.fn(() => ({ nombre_completo: 'Ana Pérez' })),
    };
    const trabajadores = {
      perfilPropio: vi.fn().mockResolvedValue(perfil),
    };
    const verificacion = { estado: vi.fn().mockResolvedValue(null) };
    const solicitudes = { misOfertas: vi.fn().mockResolvedValue([]) };

    await TestBed.configureTestingModule({
      imports: [PanelTrabajador],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: TrabajadoresService, useValue: trabajadores },
        { provide: VerificacionService, useValue: verificacion },
        { provide: SolicitudesService, useValue: solicitudes },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PanelTrabajador);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
    return { fixture };
  }

  it('muestra los servicios activos y cuántos más puede aceptar', async () => {
    const { fixture } = await crearComponente();
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Servicios activos');
    expect(texto.replace(/\s+/g, ' ')).toContain('3 / 5');
    expect(texto).toContain('Puedes aceptar 2 servicio(s) más');
    expect(fixture.nativeElement.querySelector('[data-testid="aviso-carga-completa"]')).toBeNull();
  });

  it('muestra 0 / 5 sin información de trabajos activos', async () => {
    const { fixture } = await crearComponente({
      ...PERFIL,
      servicios_activos: 0,
    });
    const texto = fixture.nativeElement.textContent.replace(/\s+/g, ' ');
    expect(texto).toContain('0 / 5');
    expect(texto).toContain('Puedes aceptar 5 servicio(s) más');
  });

  it('avisa cuando alcanza el límite de 5 servicios activos', async () => {
    const { fixture } = await crearComponente({
      ...PERFIL,
      servicios_activos: 5,
      carga_completa: true,
    });
    const texto = fixture.nativeElement.textContent.replace(/\s+/g, ' ');
    expect(texto).toContain('5 / 5');
    expect(texto).toContain('Límite alcanzado');
    expect(fixture.nativeElement.querySelector('[data-testid="aviso-carga-completa"]')).not.toBeNull();
  });
});
