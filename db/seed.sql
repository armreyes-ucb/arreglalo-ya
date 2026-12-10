-- ============================================================================
-- Arréglalo Ya · Datos demo reproducibles
-- ============================================================================
-- Crea las 4 cuentas demo, zonas, perfil de trabajador, solicitudes, oferta,
-- pago, historial y una calificación. Está pensado para ejecutarse después de
-- db/schema.sql sobre una base vacía. Es idempotente: puede re-ejecutarse.
--
-- Cuentas (contraseña: Demo-Arr3glo-2026!):
--   cliente    7225028655
--   trabajador 7154344274
--   supervisor 7302147771
--   superadmin 7854100849
--
-- El hash bcrypt fue generado con costo 12, igual que AuthService.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- Zonas
-- ----------------------------------------------------------------------------
INSERT INTO public.zona (id, nombre, otb, municipio, zonas_vecinas) VALUES
  (1, 'Centro', 'San Pedro', 'Cochabamba', ARRAY['Norte', 'Sur']),
  (2, 'Norte', 'Alto Cochabamba', 'Cochabamba', ARRAY['Centro', 'Sur']),
  (3, 'Sur', 'Valle Hermoso', 'Cochabamba', ARRAY['Centro', 'Norte'])
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  otb = EXCLUDED.otb,
  municipio = EXCLUDED.municipio,
  zonas_vecinas = EXCLUDED.zonas_vecinas;

SELECT setval('public.zona_id_seq', (SELECT MAX(id) FROM public.zona), true);

-- ----------------------------------------------------------------------------
-- Usuarios demo
-- El rol CLIENTE nunca se mezcla con TRABAJADOR: AuthService elige CLIENTE
-- cuando está presente y los e2e del trabajador necesitan rolActivo TRABAJADOR.
-- ----------------------------------------------------------------------------
INSERT INTO public.usuario (
  id, nombre_completo, telefono, password_hash, roles, estado,
  intentos_fallidos, bloqueado_hasta, acepto_terminos, fecha_registro
) VALUES
  (
    '11111111-1111-4111-8111-111111111111',
    'Cliente Demo',
    '7225028655',
    '$2b$12$KxWArXE6ChyPEr/umsJkEeyJ7LGhckJR5xho9zW97zt/bIu3qf3TO',
    ARRAY['CLIENTE']::text[],
    'ACTIVO', 0, NULL, true, NOW() - INTERVAL '60 days'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'Trabajador Demo',
    '7154344274',
    '$2b$12$KxWArXE6ChyPEr/umsJkEeyJ7LGhckJR5xho9zW97zt/bIu3qf3TO',
    ARRAY['TRABAJADOR']::text[],
    'ACTIVO', 0, NULL, true, NOW() - INTERVAL '50 days'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'Supervisor Demo',
    '7302147771',
    '$2b$12$KxWArXE6ChyPEr/umsJkEeyJ7LGhckJR5xho9zW97zt/bIu3qf3TO',
    ARRAY['SUPERVISOR']::text[],
    'ACTIVO', 0, NULL, true, NOW() - INTERVAL '45 days'
  ),
  (
    '44444444-4444-4444-8444-444444444444',
    'Superadmin Demo',
    '7854100849',
    '$2b$12$KxWArXE6ChyPEr/umsJkEeyJ7LGhckJR5xho9zW97zt/bIu3qf3TO',
    ARRAY['SUPERADMIN']::text[],
    'ACTIVO', 0, NULL, true, NOW() - INTERVAL '45 days'
  )
ON CONFLICT (id) DO UPDATE SET
  nombre_completo = EXCLUDED.nombre_completo,
  telefono = EXCLUDED.telefono,
  password_hash = EXCLUDED.password_hash,
  roles = EXCLUDED.roles,
  estado = EXCLUDED.estado,
  intentos_fallidos = EXCLUDED.intentos_fallidos,
  bloqueado_hasta = EXCLUDED.bloqueado_hasta,
  acepto_terminos = EXCLUDED.acepto_terminos;

-- ----------------------------------------------------------------------------
-- Perfil de trabajador
-- ----------------------------------------------------------------------------
INSERT INTO public.perfil_trabajador (
  id, usuario_id, especialidades, horarios, precios_estimados,
  nivel_verificacion, promedio, trabajos_completados,
  acepto_contrato_digital, estado, fecha_pausa, vence_antecedentes
) VALUES (
  '22222222-2222-4222-8222-222222222201',
  '22222222-2222-4222-8222-222222222222',
  ARRAY['PLOMERIA', 'ELECTRICIDAD']::public.perfil_trabajador_especialidades_enum[],
  'Lun a Sáb 08:00-18:00',
  '{"PLOMERIA": 80, "ELECTRICIDAD": 100}'::jsonb,
  2,
  5.00,
  1,
  true,
  'ACTIVO',
  NULL,
  (CURRENT_DATE + INTERVAL '180 days')::date
)
ON CONFLICT (id) DO UPDATE SET
  usuario_id = EXCLUDED.usuario_id,
  especialidades = EXCLUDED.especialidades,
  horarios = EXCLUDED.horarios,
  precios_estimados = EXCLUDED.precios_estimados,
  nivel_verificacion = EXCLUDED.nivel_verificacion,
  promedio = EXCLUDED.promedio,
  trabajos_completados = EXCLUDED.trabajos_completados,
  acepto_contrato_digital = EXCLUDED.acepto_contrato_digital,
  estado = EXCLUDED.estado,
  fecha_pausa = EXCLUDED.fecha_pausa,
  vence_antecedentes = EXCLUDED.vence_antecedentes;

-- Cuenta bancaria de demostración. El número va cifrado con AES-256-GCM en
-- producción; aquí se usa un valor identificable como demo y no se descifra.
INSERT INTO public.cuenta_bancaria (
  id, usuario_id, banco, numero_cuenta_cifrado, titular
) VALUES (
  '22222222-2222-4222-8222-2222222222b1',
  '22222222-2222-4222-8222-222222222222',
  'Banco Demo',
  'demo-cifrado-no-real',
  'Trabajador Demo'
)
ON CONFLICT (id) DO UPDATE SET
  usuario_id = EXCLUDED.usuario_id,
  banco = EXCLUDED.banco,
  numero_cuenta_cifrado = EXCLUDED.numero_cuenta_cifrado,
  titular = EXCLUDED.titular;

-- Zonas cubiertas por el trabajador
INSERT INTO public.trabajador_zona (trabajador_id, zona_id) VALUES
  ('22222222-2222-4222-8222-222222222201', 1),
  ('22222222-2222-4222-8222-222222222201', 2)
ON CONFLICT (trabajador_id, zona_id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- Solicitudes de ejemplo
--   1) PUBLICADA      -> visible en /solicitudes/disponibles
--   2) CON_OFERTAS    -> visible en /solicitudes/mis-ofertas
--   3) FINALIZADA     -> permite ver pago, calificación e historial
-- ----------------------------------------------------------------------------
INSERT INTO public.solicitud (
  id, cliente_id, trabajador_confirmado_id, zona_id, especialidad,
  tipo_problema, descripcion, fotos_urls, direccion_oculta,
  fecha_cita_preferida, urgente, estado, creada_en, vence_en,
  entro_al_tope, cerrada_en
) VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    1,
    'PLOMERIA',
    'Fuga en la llave del lavabo',
    'La llave del lavabo gotea desde ayer y necesito revisarla.',
    ARRAY[]::text[],
    'Av. Siempre Viva 123, Zona Centro',
    NOW() + INTERVAL '2 days',
    false,
    'PUBLICADA',
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '29 days',
    NULL,
    NULL
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    2,
    'ELECTRICIDAD',
    'Cortocircuito en la cocina',
    'Salta el disyuntor al encender la cocina. Es urgente.',
    ARRAY[]::text[],
    'Calle Los Álamos 45, Zona Norte',
    NOW() + INTERVAL '1 day',
    true,
    'CON_OFERTAS',
    NOW() - INTERVAL '2 days',
    NOW() + INTERVAL '28 days',
    NOW() - INTERVAL '2 days',
    NULL
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222201',
    1,
    'PLOMERIA',
    'Reparación de tubería',
    'Se reemplazó un tramo de tubería y se probó sin fugas.',
    ARRAY[]::text[],
    'Av. Siempre Viva 123, Zona Centro',
    NOW() - INTERVAL '5 days',
    false,
    'FINALIZADA',
    NOW() - INTERVAL '6 days',
    NOW() + INTERVAL '24 days',
    NULL,
    NOW() - INTERVAL '1 day'
  )
ON CONFLICT (id) DO UPDATE SET
  cliente_id = EXCLUDED.cliente_id,
  trabajador_confirmado_id = EXCLUDED.trabajador_confirmado_id,
  zona_id = EXCLUDED.zona_id,
  especialidad = EXCLUDED.especialidad,
  tipo_problema = EXCLUDED.tipo_problema,
  descripcion = EXCLUDED.descripcion,
  fotos_urls = EXCLUDED.fotos_urls,
  direccion_oculta = EXCLUDED.direccion_oculta,
  fecha_cita_preferida = EXCLUDED.fecha_cita_preferida,
  urgente = EXCLUDED.urgente,
  estado = EXCLUDED.estado,
  vence_en = EXCLUDED.vence_en,
  entro_al_tope = EXCLUDED.entro_al_tope,
  cerrada_en = EXCLUDED.cerrada_en;

-- Oferta del trabajador para la solicitud 2
INSERT INTO public.oferta (
  id, solicitud_id, trabajador_id, precio_estimado, costo_transporte,
  fecha_propuesta, mensaje, estado, creada_en
) VALUES (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
  '22222222-2222-4222-8222-222222222201',
  350.00,
  20.00,
  NOW() + INTERVAL '1 day',
  'Puedo revisar el circuito y dejar la cocina funcionando.',
  'ENVIADA',
  NOW() - INTERVAL '1 day'
)
ON CONFLICT (id) DO UPDATE SET
  solicitud_id = EXCLUDED.solicitud_id,
  trabajador_id = EXCLUDED.trabajador_id,
  precio_estimado = EXCLUDED.precio_estimado,
  costo_transporte = EXCLUDED.costo_transporte,
  fecha_propuesta = EXCLUDED.fecha_propuesta,
  mensaje = EXCLUDED.mensaje,
  estado = EXCLUDED.estado;

-- Historial de estados
INSERT INTO public.historial_estado (id, solicitud_id, estado, usuario_id, fecha_hora) VALUES
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'PUBLICADA', '11111111-1111-4111-8111-111111111111', NOW() - INTERVAL '1 day'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee02', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'PUBLICADA', '11111111-1111-4111-8111-111111111111', NOW() - INTERVAL '2 days'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee03', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'CON_OFERTAS', '22222222-2222-4222-8222-222222222222', NOW() - INTERVAL '1 day'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee04', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'PUBLICADA', '11111111-1111-4111-8111-111111111111', NOW() - INTERVAL '6 days'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee05', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'CON_OFERTAS', '22222222-2222-4222-8222-222222222222', NOW() - INTERVAL '5 days'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee06', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'CONFIRMADA', '11111111-1111-4111-8111-111111111111', NOW() - INTERVAL '5 days'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee07', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'EN_PROGRESO', '22222222-2222-4222-8222-222222222222', NOW() - INTERVAL '4 days'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee08', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'TERMINADA_TRABAJADOR', '22222222-2222-4222-8222-222222222222', NOW() - INTERVAL '2 days'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeee09', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'FINALIZADA', '11111111-1111-4111-8111-111111111111', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO UPDATE SET
  solicitud_id = EXCLUDED.solicitud_id,
  estado = EXCLUDED.estado,
  usuario_id = EXCLUDED.usuario_id,
  fecha_hora = EXCLUDED.fecha_hora;

-- ----------------------------------------------------------------------------
-- Pago de la solicitud finalizada (total Bs 400)
--   pago inicial 25% = 100, comisión 5% = 20, neto trabajador = 80
-- ----------------------------------------------------------------------------
INSERT INTO public.pago (
  id, solicitud_id, precio_total_acordado, pago_inicial_25,
  parte_trabajador_20, comision_5, saldo_75, codigo_qr_data,
  qr_vence_en, estado_qr, ya_pague_cliente, fecha_ya_pague,
  saldo_75_confirmado_trabajador, fecha_confirmacion_trabajador,
  transferido_al_trabajador, comprobante_transferencia
) VALUES (
  'cccccccc-cccc-4ccc-8ccc-ccccccccccc3',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
  400.00,
  100.00,
  80.00,
  20.00,
  300.00,
  NULL,
  NOW() - INTERVAL '4 days',
  'PAGADO',
  true,
  NOW() - INTERVAL '4 days',
  true,
  NOW() - INTERVAL '2 days',
  true,
  '{"id":"ffffffff-ffff-4fff-8fff-ffffffffffff","pago_id":"cccccccc-cccc-4ccc-8ccc-ccccccccccc3","estado":"COMPLETADA","monto_bruto":100,"comision_pct":5,"comision":20,"monto_neto":80,"referencia":"TRF-CCCCCCCCCCCC-DEMO","ejecutado_por":"33333333-3333-4333-8333-333333333333","ejecutado_en":"2026-12-01T15:00:00.000Z","resultado":"Transferencia completada","motivo_fallo":null,"creada_en":"2026-12-01T14:59:00.000Z","actualizada_en":"2026-12-01T15:00:00.000Z","eventos":[{"estado":"PENDIENTE","fecha":"2026-12-01T14:59:00.000Z","usuario_id":"SISTEMA","resultado":"Transferencia creada"},{"estado":"EN_PROCESO","fecha":"2026-12-01T14:59:30.000Z","usuario_id":"33333333-3333-4333-8333-333333333333","resultado":"Transferencia en proceso"},{"estado":"COMPLETADA","fecha":"2026-12-01T15:00:00.000Z","usuario_id":"33333333-3333-4333-8333-333333333333","resultado":"Transferencia completada"}]}'
)
ON CONFLICT (id) DO UPDATE SET
  solicitud_id = EXCLUDED.solicitud_id,
  precio_total_acordado = EXCLUDED.precio_total_acordado,
  pago_inicial_25 = EXCLUDED.pago_inicial_25,
  parte_trabajador_20 = EXCLUDED.parte_trabajador_20,
  comision_5 = EXCLUDED.comision_5,
  saldo_75 = EXCLUDED.saldo_75,
  estado_qr = EXCLUDED.estado_qr,
  ya_pague_cliente = EXCLUDED.ya_pague_cliente,
  fecha_ya_pague = EXCLUDED.fecha_ya_pague,
  saldo_75_confirmado_trabajador = EXCLUDED.saldo_75_confirmado_trabajador,
  fecha_confirmacion_trabajador = EXCLUDED.fecha_confirmacion_trabajador,
  transferido_al_trabajador = EXCLUDED.transferido_al_trabajador,
  comprobante_transferencia = EXCLUDED.comprobante_transferencia;

-- ----------------------------------------------------------------------------
-- Calificación del trabajo finalizado
-- ----------------------------------------------------------------------------
INSERT INTO public.calificacion (
  id, solicitud_id, autor_id, destinatario_id, estrellas,
  calidad, puntualidad, trato, precio_justo, comentario,
  respuesta_trabajador, fecha
) VALUES (
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd3',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222',
  5,
  5, 5, 5, 5,
  'Excelente trabajo: puntual, ordenado y dejó todo funcionando.',
  NULL,
  CURRENT_DATE
)
ON CONFLICT (id) DO UPDATE SET
  solicitud_id = EXCLUDED.solicitud_id,
  autor_id = EXCLUDED.autor_id,
  destinatario_id = EXCLUDED.destinatario_id,
  estrellas = EXCLUDED.estrellas,
  calidad = EXCLUDED.calidad,
  puntualidad = EXCLUDED.puntualidad,
  trato = EXCLUDED.trato,
  precio_justo = EXCLUDED.precio_justo,
  comentario = EXCLUDED.comentario,
  respuesta_trabajador = EXCLUDED.respuesta_trabajador,
  fecha = EXCLUDED.fecha;

COMMIT;
