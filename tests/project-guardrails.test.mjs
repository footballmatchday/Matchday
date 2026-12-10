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
  for (const token of ['--bg:', '--panel:', '--gold:', '@media(max-width:760px)']) {
    assert.ok(css.includes(token), `Falta el token o adaptación responsive: ${token}`);
  }
});


test('el acceso a cuentas mantiene separados los datos locales por usuario', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes("KEY='matchday_collection_v8_user_'+user.id"), 'La copia local debe usar una clave distinta por usuario');
  assert.ok(html.includes(".from('matches').select('id,data').eq('user_id',user.id)"), 'La lectura de partidos debe limitarse al usuario autenticado');
  assert.ok(html.includes(".from('plans').select('id,data').eq('user_id',user.id)"), 'La lectura de planes debe limitarse al usuario autenticado');
});

test('la carga de nube descarta respuestas tardías de otra cuenta', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('if(currentUser?.id!==user.id||activatingUserId!==user.id)return;'), 'Debe comprobarse que la cuenta activa sigue siendo la misma antes de combinar datos');
  assert.ok(html.includes("Never merge one user's response into the currently active user's data."), 'Debe documentarse la protección frente a respuestas de otra sesión');
});

test('la sincronización escribe partidos y planes asociados al usuario activo', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('async function saveTable(table,payload,userId)'), 'Falta la función de guardado de datos en nube');
  assert.ok(html.includes("const row={user_id:userId,data:payload}"), 'Cada fila sincronizada debe llevar el identificador de su propietario');
  assert.ok(html.includes("supabaseClient.from(table).upsert(row,{onConflict:'user_id'})"), 'La sincronización debe actualizar la fila del usuario sin crear duplicados');
});

test('Premium permanece bloqueado si no hay una autorización válida', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('if(!currentUser||!premiumEntitlementLoaded||premiumEntitlementUserId!==currentUser.id||!premiumEntitlement)return false;'), 'Sin usuario o sin verificación no debe existir acceso Premium');
  assert.ok(html.includes("premiumEntitlement.status!=='active'&&premiumEntitlement.status!=='grace_period'"), 'Solo deben aceptarse estados Premium autorizados');
  assert.ok(html.includes("if(!Number.isFinite(expiry)||expiry<=Date.now())return false;"), 'Una autorización caducada o con fecha inválida debe bloquear el acceso');
  assert.ok(html.includes('premiumEntitlement=null;premiumEntitlementLoaded=true;refreshPremiumUI();applyMatchdayPreferences();'), 'Si falla la consulta Premium, el acceso debe quedar cerrado');
});
