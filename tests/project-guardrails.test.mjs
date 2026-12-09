import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('el proyecto mantiene una configuración Capacitor válida', async () => {
  const pkg = JSON.parse(await read('../package.json'));
  const config = JSON.parse(await read('../capacitor.config.json'));
  assert.equal(pkg.name, 'matchday');
  assert.equal(config.appId, 'com.matchday.football');
  assert.equal(config.appName, 'MATCHDAY');
  assert.equal(config.webDir, 'www');
});

test('la aplicación conserva los módulos principales existentes', async () => {
  const html = await read('../index.html');
  for (const symbol of [
    'renderPremiumStats',
    'renderPremiumSeasonAlbums',
    'renderPremiumSeasonReports',
    'renderPremiumStadiumMap',
    'renderPassport',
    'renderSeasonSummary',
    'scheduleCloudSync',
    'syncCloud',
    'saveTable'
  ]) {
    assert.ok(html.includes(symbol), `Falta el módulo o punto de integración: ${symbol}`);
  }
});

test('la integración de datos mantiene sus controles de seguridad visibles', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('premium_entitlements'), 'No se encuentra la integración de permisos Premium');
  assert.ok(html.includes('matchday-media'), 'No se encuentra la integración del almacenamiento privado');
  assert.doesNotMatch(html, /SUPABASE_SERVICE_ROLE_KEY|service_role/i, 'No debe incluirse una clave service_role en el frontend');
});

test('el proceso de compilación prepara la aplicación web', async () => {
  const pkg = JSON.parse(await read('../package.json'));
  assert.match(pkg.scripts.build, /cp index\.html data-merge\.js matchday-redesign\.css www\//);
  const html = await read('../index.html');
  assert.ok(html.includes('<script src="./data-merge.js"></script>'));
});

test('la capa visual nueva se carga en web, PWA y compilación Android', async () => {
  const html = await read('../index.html');
  const pkg = JSON.parse(await read('../package.json'));
  const sw = await read('../sw.js');
  const css = await read('../matchday-redesign.css');
  assert.ok(html.includes('matchday-redesign.css?v=1'), 'La aplicación no carga la nueva capa visual');
  assert.match(pkg.scripts.build, /matchday-redesign\.css/);
  assert.ok(sw.includes('./matchday-redesign.css?v=1'), 'La PWA no precarga la hoja visual');
  for (const token of ['--md-bg:', '--md-surface:', '--md-gold:', '@media(max-width:760px)']) {
    assert.ok(css.includes(token), `Falta el token o adaptación responsive: ${token}`);
  }
});
