import { HttpErrorResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import type { Zona } from '../../core/models';
import { SolicitudesService } from '../../core/solicitudes.service';
import { ToastService } from '../../core/toast.service';
import { UploadsService } from '../../core/uploads.service';
import { ZonasService } from '../../core/zonas.service';
import { PublicarSolicitud } from './publicar';

const ZONA_ACTIVA: Zona = {
  id: 1,
  nombre: 'Centro',
  otb: 'OTB Centro',
  municipio: 'Cercado',
  zonas_vecinas: [],
  activa: true,
};

const ZONA_INACTIVA: Zona = {
  id: 2,
  nombre: 'Sur',
  otb: 'OTB Sur',
  municipio: 'Cercado',
  zonas_vecinas: [],
  activa: false,
};

const ZONAS: Zona[] = [ZONA_ACTIVA, ZONA_INACTIVA];

const DESCRIPCION = 'Hay una fuga de agua debajo del lavamanos de la cocina.';

const MENSAJE_DUPLICADA =
  'Ya tienes una solicitud activa de esta especialidad. Debes finalizarla o cancelarla antes de publicar otra.';

function errorDuplicado(): HttpErrorResponse {
  return new HttpErrorResponse({
    status: 409,
    statusText: 'Conflict',
    error: {
      statusCode: 409,
      message: MENSAJE_DUPLICADA,
      error: 'Conflict',
    },
  });
}

describe('PublicarSolicitud', () => {
  async function crearComponente() {
    const zonas = { listar: vi.fn().mockResolvedValue(ZONAS) };
    const solicitudes = { crear: vi.fn() };
    const uploads = { subirImagen: vi.fn() };
    const toast = {
      info: vi.fn(),
      exito: vi.fn(),
      error: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [PublicarSolicitud],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: ZonasService, useValue: zonas },
        { provide: SolicitudesService, useValue: solicitudes },
        { provide: UploadsService, useValue: uploads },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(PublicarSolicitud);
    await fixture.whenStable();
    return {
      componente: fixture.componentInstance as any,
      solicitudes,
      toast,
      fixture,
    };
  }

  function completarPasoUno(componente: any): void {
    componente.formulario.patchValue({
      especialidad: 'PLOMERIA',
      tipo_problema: 'Fuga de agua',
      descripcion: DESCRIPCION,
    });
  }

  function completarPasoDos(componente: any): void {
    componente.formulario.patchValue({
      zona_id: ZONA_ACTIVA.id,
      direccion_oculta: 'Calle Secreta 123',
      fecha_cita_preferida: '2030-01-01T10:00',
    });
  }

  it('bloquea el avance si falta la descripción mínima', async () => {
    const { componente } = await crearComponente();

    componente.siguiente();

    expect(componente.error()).toContain('Completa');
    expect(componente.paso()).toBe(1);
  });

  it('exige al menos una foto antes de confirmar', async () => {
    const { componente } = await crearComponente();
    completarPasoUno(componente);
    componente.siguiente();
    completarPasoDos(componente);

    componente.siguiente();

    expect(componente.paso()).toBe(2);
    expect(componente.error()).toContain('foto');

    componente.fotos.set(['https://fotos/1.jpg']);
    componente.siguiente();

    expect(componente.paso()).toBe(3);
  });

  it('muestra solo las zonas activas en el selector', async () => {
    const { componente, fixture } = await crearComponente();
    completarPasoUno(componente);
    componente.siguiente();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(componente.paso()).toBe(2);
    expect(componente.zonas()).toEqual([ZONA_ACTIVA]);
    const opciones = Array.from(
      fixture.nativeElement.querySelectorAll('#zona option'),
    ) as HTMLOptionElement[];
    expect(opciones.map((opcion) => opcion.value)).toEqual(['0', '1']);
    expect(opciones.map((opcion) => opcion.textContent?.trim())).toEqual([
      'Selecciona tu zona',
      'Centro · Cercado',
    ]);
  });

  it('envía el zona_id de la zona activa seleccionada con urgencia, fotos y datos ocultos', async () => {
    const { componente, solicitudes } = await crearComponente();
    completarPasoUno(componente);
    completarPasoDos(componente);
    componente.formulario.patchValue({ urgente: true });
    componente.fotos.set(['https://fotos/1.jpg']);
    solicitudes.crear.mockResolvedValue({
      id: 'solicitud-1',
      tipo_problema: 'Fuga de agua',
      zona: ZONA_ACTIVA,
    });

    await componente.publicar();

    expect(solicitudes.crear).toHaveBeenCalledWith({
      zona_id: ZONA_ACTIVA.id,
      especialidad: 'PLOMERIA',
      tipo_problema: 'Fuga de agua',
      descripcion: DESCRIPCION,
      fotos_urls: ['https://fotos/1.jpg'],
      direccion_oculta: 'Calle Secreta 123',
      fecha_cita_preferida: expect.any(String),
      urgente: true,
    });
    expect(componente.paso()).toBe(4);
  });

  async function llegarAlPasoConfirmar(componente: any): Promise<void> {
    completarPasoUno(componente);
    componente.siguiente();
    completarPasoDos(componente);
    componente.fotos.set(['https://fotos/1.jpg']);
    componente.siguiente();
  }

  it('muestra el mensaje del backend si la solicitud es duplicada y permanece en el formulario', async () => {
    const { componente, solicitudes, toast, fixture } = await crearComponente();
    await llegarAlPasoConfirmar(componente);
    solicitudes.crear.mockRejectedValue(errorDuplicado());

    await componente.publicar();
    fixture.detectChanges();

    expect(componente.paso()).toBe(3);
    expect(componente.creada()).toBeNull();
    expect(componente.error()).toBe(MENSAJE_DUPLICADA);
    expect(componente.solicitudDuplicada()).toBe(true);
    expect(componente.publicando()).toBe(false);
    expect(toast.exito).not.toHaveBeenCalled();

    const alerta = fixture.nativeElement.querySelector('.alerta--error') as HTMLElement | null;
    expect(alerta?.textContent).toContain(MENSAJE_DUPLICADA);
    const boton = alerta?.querySelector('button') as HTMLButtonElement | null;
    expect(boton?.textContent?.trim()).toBe('Cambiar especialidad');
  });

  it('el botón Cambiar especialidad vuelve al paso 1 conservando los datos y permite publicar otra especialidad', async () => {
    const { componente, solicitudes, fixture } = await crearComponente();
    await llegarAlPasoConfirmar(componente);
    componente.formulario.patchValue({
      urgente: true,
      tipo_problema: 'Fuga de agua',
      descripcion: DESCRIPCION,
    });
    solicitudes.crear.mockRejectedValueOnce(errorDuplicado());

    await componente.publicar();
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector(
      '.alerta--error button',
    ) as HTMLButtonElement | null;
    expect(boton).not.toBeNull();
    boton!.click();
    fixture.detectChanges();

    expect(componente.paso()).toBe(1);
    expect(componente.error()).toBe('');
    expect(componente.solicitudDuplicada()).toBe(false);
    expect(componente.formulario.getRawValue()).toMatchObject({
      especialidad: 'PLOMERIA',
      tipo_problema: 'Fuga de agua',
      descripcion: DESCRIPCION,
      zona_id: ZONA_ACTIVA.id,
      direccion_oculta: 'Calle Secreta 123',
      fecha_cita_preferida: '2030-01-01T10:00',
      urgente: true,
    });
    expect(componente.fotos()).toEqual(['https://fotos/1.jpg']);

    componente.formulario.patchValue({ especialidad: 'ELECTRICIDAD' });
    componente.siguiente();
    componente.siguiente();
    expect(componente.paso()).toBe(3);
    solicitudes.crear.mockResolvedValueOnce({
      id: 'solicitud-2',
      tipo_problema: 'Fuga de agua',
      zona: ZONA_ACTIVA,
    });

    await componente.publicar();

    expect(solicitudes.crear).toHaveBeenLastCalledWith(
      expect.objectContaining({ especialidad: 'ELECTRICIDAD' }),
    );
    expect(componente.paso()).toBe(4);
    expect(componente.creada()?.id).toBe('solicitud-2');
  });

  it('ignora un segundo envío mientras la publicación sigue en curso', async () => {
    const { componente, solicitudes } = await crearComponente();
    await llegarAlPasoConfirmar(componente);
    let resolver!: (valor: unknown) => void;
    solicitudes.crear.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolver = resolve;
        }),
    );

    const primera = componente.publicar();
    expect(componente.publicando()).toBe(true);
    await componente.publicar();
    expect(solicitudes.crear).toHaveBeenCalledTimes(1);

    resolver({
      id: 'solicitud-1',
      tipo_problema: 'Fuga de agua',
      zona: ZONA_ACTIVA,
    });
    await primera;
    expect(componente.paso()).toBe(4);
    expect(componente.publicando()).toBe(false);
  });
});
