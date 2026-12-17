import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import type { CompletitudPerfil } from '../core/models';
import { CompletitudPerfilCard } from './completitud-perfil';

const INCOMPLETO: CompletitudPerfil = {
  porcentaje: 43,
  completo: false,
  faltantes: [
    'Describe tus horarios de atención',
    'Registra tu cuenta bancaria para recibir pagos',
  ],
  items: [],
};

describe('CompletitudPerfilCard', () => {
  async function crear(completitud: CompletitudPerfil) {
    await TestBed.configureTestingModule({
      imports: [CompletitudPerfilCard],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(CompletitudPerfilCard);
    fixture.componentRef.setInput('completitud', completitud);
    await fixture.whenStable();
    return fixture;
  }

  it('muestra el porcentaje y la información faltante', async () => {
    const fixture = await crear(INCOMPLETO);
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('43%');
    expect(texto).toContain('Te falta registrar');
    expect(texto).toContain('Describe tus horarios de atención');
    const barra = fixture.nativeElement.querySelector('[role="progressbar"]');
    expect(barra.getAttribute('aria-valuenow')).toBe('43');
  });

  it('indica cuando el perfil está completo', async () => {
    const fixture = await crear({
      porcentaje: 100,
      completo: true,
      faltantes: [],
      items: [],
    });
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('100%');
    expect(texto).toContain('No tienes información pendiente.');
    expect(texto).not.toContain('Te falta registrar');
  });

  it('muestra 0% y faltantes cuando no hay información', async () => {
    const fixture = await crear({
      porcentaje: 0,
      completo: false,
      faltantes: ['Selecciona al menos una especialidad'],
      items: [],
    });
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('0%');
    expect(texto).toContain('Selecciona al menos una especialidad');
  });
});
