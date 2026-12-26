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
  assert.ok(html.includes('matchday-redesign.css?v=2'), 'La aplicación no carga la nueva capa visual');
  assert.match(pkg.scripts.build, /matchday-redesign\.css/);
  assert.ok(sw.includes('./matchday-redesign.css?v=2'), 'La PWA no precarga la hoja visual');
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


test('la función de datos futbolísticos exige cuota persistente antes de consultar al proveedor', async () => {
  const fn = await read('../supabase/functions/matchday-football-data/index.ts');
  const migration = await read('../supabase/migrations/20261210190000_matchday_football_api_rate_limits.sql');
  assert.ok(fn.includes('consumeRateLimit(authorization, body.action === "details" ? 3 : 1)'), 'Las consultas de detalles deben contabilizar sus tres llamadas al proveedor');
  assert.ok(fn.includes('if (!quota?.allowed)'), 'Las peticiones por encima de la cuota deben bloquearse');
  assert.ok(fn.includes('"Retry-After"'), 'El cliente debe recibir cuándo puede reintentar');
  assert.ok(fn.includes('if (!authorization?.startsWith("Bearer "))'), 'La función debe exigir el JWT de sesión');
  assert.ok(fn.includes('const reader = req.body?.getReader()'), 'El tamaño del cuerpo debe limitarse también cuando no hay Content-Length');
  assert.ok(fn.includes('if (totalBytes > 4096)'), 'La lectura del cuerpo debe detenerse al superar el máximo permitido');
  assert.ok(migration.includes('auth.uid()'), 'La cuota debe asociarse al usuario autenticado en la base de datos');
  assert.ok(migration.includes('values (v_user_id, v_now, p_cost, v_now, p_cost, v_now)'), 'La primera consulta debe contabilizar el coste completo');
  assert.ok(migration.includes('then p_cost'), 'El reinicio de ventanas debe contabilizar el coste completo');
  assert.ok(migration.includes("interval '1 minute'"), 'Debe existir una ventana corta de control');
  assert.ok(migration.includes("interval '24 hours'"), 'Debe existir una cuota diaria');
  assert.ok(migration.includes('revoke all on table private.matchday_api_rate_limits from public, anon, authenticated'), 'La tabla de cuotas no debe ser accesible desde clientes');
  assert.ok(migration.includes('grant execute on function public.matchday_consume_api_rate_limit(integer) to authenticated'), 'Solo usuarios autenticados deben invocar el limitador');
});


test('los informes Premium permiten generar una tarjeta compartible sin modificar los datos guardados', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('async function sharePremiumSeasonCard(startYear,button)'), 'Falta el generador de tarjetas de temporada');
  assert.ok(html.includes("if(!hasPremiumAccess()){openPremiumFeature('reports');return;}"), 'La generación de tarjetas debe estar protegida por Premium');
  assert.ok(html.includes('navigator.canShare({files:[file]})'), 'Debe ofrecer compartir la imagen en dispositivos compatibles');
  assert.ok(html.includes('link.download=filename'), 'Debe existir una alternativa de descarga');
  assert.ok(html.includes('data-season-start="\'+season.startYear+\'"'), 'Cada tarjeta debe usar la temporada correspondiente');
});


test('el pasaporte Premium resume destinos y desplazamientos sin modificar registros', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('function renderPremiumTravelInsights()'), 'Falta el resumen avanzado del pasaporte');
  assert.ok(html.includes("metrics.innerHTML=[['PAÍSES',countries.size],['DESTINOS',destinations.size],['KM REGISTRADOS'"), 'Debe mostrar métricas derivadas de los partidos guardados');
  assert.ok(html.includes("countriesHost.innerHTML=rows(countries"), 'Debe mostrar el desglose de países');
  assert.ok(html.includes("destinationsHost.innerHTML=rows(destinations"), 'Debe mostrar el desglose de destinos');
  assert.ok(html.includes("modesHost.innerHTML=rows(modes"), 'Debe mostrar los medios de desplazamiento');
  assert.ok(html.includes('renderPremiumTravelInsights();'), 'El resumen debe actualizarse al abrir el mapa Premium');
});


test('las estadísticas Premium permiten filtrar por equipo, competición, estadio y rango de fechas', async () => {
  const html = await read('../index.html');
  for (const id of ['premiumStatsTeam','premiumStatsCompetition','premiumStatsStadium','premiumStatsFrom','premiumStatsTo']) {
    assert.ok(html.includes('id="'+id+'"'), 'Falta el filtro '+id);
  }
  assert.ok(html.includes('function clearPremiumStatsFilters()'), 'Debe existir una acción para limpiar los filtros');
  assert.ok(html.includes("filter(m=>m&&/^\\d{4}-\\d{2}-\\d{2}/.test(String(m.date||'')))"), 'La lista filtrable debe aceptar fechas ISO con la expresión regular correcta');
  assert.ok(html.includes("(!team||[m.homeTeam,m.awayTeam].some(v=>String(v||'').trim()===team))"), 'El filtro de equipo debe incluir partidos como local o visitante');
  assert.ok(html.includes("(!competition||String(m.competition||'').trim()===competition)"), 'El filtro de competición debe aplicarse a los datos');
  assert.ok(html.includes("(!stadium||String(m.stadium||'').trim()===stadium)"), 'El filtro de estadio debe aplicarse a los datos');
  assert.ok(html.includes("(!from||String(m.date).slice(0,10)>=from)&&(!to||String(m.date).slice(0,10)<=to)"), 'El rango de fechas debe limitar las estadísticas');
  assert.ok(html.includes('Mostrando \'+allMatches.length+\' de \'+source.length+\' partidos'), 'Debe indicar cuántos partidos cumplen los filtros');
});


test('las estadísticas Premium comparan las dos temporadas más recientes con datos registrados', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('Comparativa de temporadas'), 'Falta el bloque comparativo');
  assert.ok(html.includes('const seasonGroups=new Map()'), 'Las temporadas deben agruparse desde los partidos filtrados');
  assert.ok(html.includes('const seasonCompare=[...seasonGroups.values()]'), 'Deben seleccionarse las temporadas más recientes');
  assert.ok(html.includes('temporadas más recientes con partidos registrados'), 'Debe explicarse el criterio de comparación');
  assert.ok(html.includes('no presupone que una temporada esté completa'), 'Debe advertirse que los registros pueden ser parciales');
});


test('las estadísticas Premium identifican los récords de mejor valoración y más goles con datos completos', async () => {
  const html = await read('../index.html');
  assert.ok(html.includes('const ratedMatches=allMatches.filter'), 'El mejor partido debe usar solo valoraciones válidas y filtros activos');
  assert.ok(html.includes('const scoredMatches=allMatches.filter'), 'El récord de goles debe exigir ambos marcadores');
  assert.ok(html.includes('Partido mejor valorado'), 'Debe mostrarse el partido mejor valorado');
  assert.ok(html.includes('Partido con más goles'), 'Debe mostrarse el partido con más goles');
  assert.ok(html.includes('Aún sin marcadores completos'), 'Debe existir un estado vacío cuando no hay resultados completos');
});


test('el menú lateral móvil conserva un único estado visible y accesible', async () => {
  const html = await read('../index.html');
  const sw = await read('../sw.js');
  const stylesheetPosition = html.indexOf('matchday-redesign.css?v=2');
  const hotfixPosition = html.indexOf('id="matchday-sidebar-runtime-fix"');
  assert.ok(stylesheetPosition >= 0 && hotfixPosition > stylesheetPosition, 'El ajuste del menú debe cargarse después de la hoja visual');
  assert.ok(html.includes('body.authenticated.sidebar-open nav#nav{transform:translate3d(0,0,0)!important}'), 'Abrir el menú debe mostrar el panel lateral');
  assert.ok(html.includes('transform:translate3d(-105%,0,0)!important'), 'El menú debe quedar fuera de pantalla cuando está cerrado');
  assert.ok(html.includes('body.authenticated.sidebar-open .sidebar-backdrop{opacity:1!important;pointer-events:auto!important}'), 'El fondo debe activarse al abrir el menú');
  assert.ok(html.includes('aria-hidden="true"'), 'El menú debe empezar oculto para tecnologías de asistencia');
  assert.ok(html.includes("nav.setAttribute('aria-hidden',String(!open))"), 'El estado accesible debe sincronizarse con la apertura');
  assert.ok(html.includes("nav.setAttribute('aria-hidden','true')"), 'Cerrar el menú debe ocultarlo también a tecnologías de asistencia');
  assert.ok(sw.includes('matchday-pwa-v176'), 'La PWA debe renovar su caché para recibir el arreglo');
});
