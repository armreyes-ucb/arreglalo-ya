#!/usr/bin/env node
/**
 * Smoke test contra una URL publica (Render + Neon).
 *
 * Uso:
 *   SMOKE_BASE_URL=https://arreglalo-ya-api.onrender.com npm run smoke:deploy
 *
 * Comprueba GET /health, el login de las 4 cuentas demo y una operacion de
 * lectura por rol. No imprime tokens ni datos personales.
 */
const BASE_URL = (
  process.env.SMOKE_BASE_URL ??
  process.env.API_URL ??
  ''
).replace(/\/$/, '');
const PASSWORD = process.env.SMOKE_PASSWORD ?? 'Demo-Arr3glo-2026!';

const CUENTAS = [
  { rol: 'cliente', telefono: '7225028655', ruta: '/solicitudes/mias' },
  {
    rol: 'trabajador',
    telefono: '7154344274',
    ruta: '/solicitudes/disponibles',
  },
  {
    rol: 'supervisor',
    telefono: '7302147771',
    ruta: '/verificacion/bandeja',
  },
  { rol: 'superadmin', telefono: '7854100849', ruta: '/admin/reportes' },
];

if (!BASE_URL) {
  console.error(
    'Falta SMOKE_BASE_URL. Ejemplo: SMOKE_BASE_URL=https://mi-api.onrender.com npm run smoke:deploy',
  );
  process.exit(1);
}

async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(`${BASE_URL}${ruta}`, {
    ...opciones,
    signal: AbortSignal.timeout(45_000),
  });
  return respuesta;
}

async function login(telefono) {
  const respuesta = await pedir('/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ telefono, password: PASSWORD }),
  });
  if (!respuesta.ok) {
    throw new Error(`login HTTP ${respuesta.status}`);
  }
  const cuerpo = await respuesta.json();
  if (!cuerpo.access_token) {
    throw new Error('login sin access_token');
  }
  return cuerpo.access_token;
}

async function main() {
  console.log(`Smoke test: ${BASE_URL}`);
  console.log('');

  const salud = await pedir('/health');
  const cuerpoSalud = await salud.json().catch(() => ({}));
  console.log(
    `[health] HTTP ${salud.status} status=${cuerpoSalud.status ?? '?'} db=${cuerpoSalud.checks?.database ?? '?'}`,
  );
  if (!salud.ok || cuerpoSalud.checks?.database !== 'up') {
    throw new Error('health check no esta en verde');
  }

  let fallos = 0;
  for (const cuenta of CUENTAS) {
    try {
      const token = await login(cuenta.telefono);
      const respuesta = await pedir(cuenta.ruta, {
        headers: { authorization: `Bearer ${token}` },
      });
      console.log(
        `[${cuenta.rol}] login OK, GET ${cuenta.ruta} -> HTTP ${respuesta.status}`,
      );
      if (!respuesta.ok) {
        fallos += 1;
      }
    } catch (error) {
      fallos += 1;
      console.log(`[${cuenta.rol}] ERROR: ${error.message}`);
    }
  }

  console.log('');
  if (fallos > 0) {
    throw new Error(`${fallos} verificacion(es) fallaron`);
  }
  console.log('Smoke test OK: 4 roles y 4 operaciones responden.');
}

main().catch((error) => {
  console.error(`\nSmoke test FALLIDO: ${error.message}`);
  process.exit(1);
});
