# MATCHDAY PREMIUM — auditoría y hoja de ruta técnica

Fecha de auditoría: 2026-12-09  
Repositorio: `footballmatchday/Matchday`  
Alcance: revisión inicial de frontend, modelo de datos Supabase, acceso Premium y Edge Functions.

## 1. Principios de trabajo

- Mantener la aplicación actual y ampliar sus funciones; no reiniciar el proyecto.
- No modificar ni borrar recuerdos, partidos, planes, fotos ni cuentas existentes.
- Mantener la separación de datos por usuario y las políticas RLS.
- Calcular estadísticas a partir de los datos guardados; no inventar valores ausentes.
- No conceder Premium desde el navegador ni confiar en un indicador local.
- Entregar cada fase mediante cambios pequeños, revisables y con comprobaciones antes de integrar.
- No conectar cobros reales hasta que Google Play Billing y la verificación de compra en servidor estén implementados y probados.

## 2. Inventario técnico observado

### Frontend

El archivo principal es `index.html`. Ya contiene implementaciones para:
- Estadísticas Premium (`renderPremiumStats`).
- Álbumes por temporada (`renderPremiumSeasonAlbums`).
- Informes de temporada (`renderPremiumSeasonReports`).
- Mapa y listado de estadios (`renderPremiumStadiumMap`).
- Pasaporte futbolístico (`renderPassport`).
- Resumen anual (`renderSeasonSummary`).
- Preferencias de tema con opciones Premium.

Los cálculos actuales se alimentan principalmente de `data.matches` y `data.plans`. La persistencia usa una copia local y sincronización con Supabase mediante `matches` y `plans`.

### Supabase

Tablas públicas observadas:
- `public.matches`: filas por usuario y una columna `data` JSONB, además de campos normalizados.
- `public.plans`: instantánea JSONB por usuario.
- `public.premium_entitlements`: una fila por usuario, estado, origen, producto, caducidad y última verificación.

RLS aparece habilitado en las tres tablas. Las tablas `matches` y `plans` referencian `auth.users`. No se deben cambiar las reglas existentes sin revisar primero sus políticas concretas y los flujos de sincronización.

### Acceso Premium

El frontend consulta `premium_entitlements` para el usuario autenticado y bloquea el acceso si la verificación falla, el estado no es `active` o `grace_period`, o la fecha de caducidad ya pasó.

La interfaz de selección mensual/anual es actualmente informativa. El código indica expresamente que el sistema de pagos todavía no está conectado. Por tanto, no hay que presentar la selección de tarifa como una compra real ni como un cobro realizado.

### Edge Functions

- `matchday-football-data`: activa, con JWT obligatorio. Usa el secreto `API_FOOTBALL_KEY`, valida acciones `fixtures` y `details`, y mantiene caché en memoria de 10 minutos. CORS permite actualmente cualquier origen y no se observó rate limiting.
- `delete-account`: activa y con JWT obligatorio. Su flujo de eliminación debe permanecer separado de los cambios Premium.

### Avisos de seguridad

La comprobación de Supabase devuelve el aviso `auth_leaked_password_protection`: la protección frente a contraseñas filtradas está desactivada. Debe revisarse y activarse desde la configuración Auth del proyecto si el plan y las opciones disponibles lo permiten.

## 3. Decisiones de arquitectura

1. **Primero reutilizar los datos existentes.** Wrapped, estadísticas, comparador de temporadas e informes deben derivarse de `data.matches` y `data.plans` en la primera versión.
2. **No crear tablas por anticipado.** Solo añadir tablas o columnas cuando una función necesite datos persistentes que no encajen de forma segura en el modelo actual.
3. **Datos de viaje.** Antes de ampliar el planificador, inspeccionar todos los campos reales de partidos y planes (costes, transporte, notas, coordenadas y adjuntos) y diseñar una migración compatible.
4. **Colección.** Reutilizar el almacenamiento privado de medios y sus URLs firmadas; no hacer públicos los recuerdos personales.
5. **Entitlements.** Mantener la lectura del derecho Premium en servidor. La futura compra de Google Play debe validarse en una función de servidor antes de actualizar `premium_entitlements`.
6. **Compartir/exportar.** Generar los informes desde datos del propio usuario, con revisión de privacidad y sin incluir identificadores internos ni secretos.
7. **CORS y límites.** Antes de restringir CORS de la función futbolística, comprobar los orígenes reales de GitHub Pages, PWA y posibles wrappers Android. CORS no sustituye autenticación ni rate limiting.

## 4. Fases de implementación

### Fase 0 — Base segura y pruebas
- Registrar contratos de datos existentes y reglas RLS.
- Añadir comprobaciones de regresión para inicio de sesión, carga, guardado, sincronización, cierre de sesión y acceso Premium.
- Revisar la configuración de contraseñas filtradas.
- Diseñar protección contra abuso para `matchday-football-data` sin romper los clientes existentes.
- Confirmar que no hay secretos de servidor en el frontend.
- Establecer una matriz de pruebas manuales en móvil y escritorio.

**Criterio de salida:** los flujos actuales pasan las pruebas y cualquier cambio de seguridad mantiene compatibilidad.

### Fase 1 — MATCHDAY Wrapped
- Selector de año.
- Resumen de partidos, estadios, equipos, competiciones, fotos, gastos y kilómetros cuando existan datos.
- Hitos y tarjetas visuales para compartir.
- Estados vacíos y etiquetas claras cuando falten datos.
- Exportación/compartición con consentimiento explícito.

### Fase 2 — Pasaporte avanzado
- Normalización de estadios y destinos sin fusionar registros ambiguos.
- Progreso de países, ciudades y estadios.
- Insignias y retos basados en visitas verificadas por los datos del usuario.
- Mapa con tratamiento de ubicaciones incompletas.
- Posibilidad de corregir datos desde el registro original.

### Fase 3 — Estadísticas y temporadas
- Comparación entre temporadas completas.
- Filtros por equipo, competición, estadio y rango temporal.
- Tendencias y récords personales.
- Reglas explícitas para marcadores parciales y valoraciones vacías.

### Fase 4 — Informes
- Informe anual y por temporada.
- Gráficos, resumen de gastos y visitas.
- Exportación PDF y vista imprimible.
- Comprobación de privacidad antes de compartir.

### Fase 5 — Planificador de viajes
- Presupuesto previsto frente a gasto real.
- Transporte, alojamiento y notas opcionales.
- Distancias y rutas solo cuando haya datos fiables.
- Enlace entre desplazamiento y partido planificado.
- Evitar duplicar información ya presente en los planes.

### Fase 6 — Colección exclusiva
- Álbumes de entradas, fotografías y recuerdos.
- Organización por temporada, partido y estadio.
- Almacenamiento privado, límites de tamaño y gestión de borrado.
- No convertir medios privados en enlaces públicos permanentes.

### Fase 7 — Personalización Premium
- Temas y portadas adicionales.
- Perfil visual y tarjetas configurables.
- Preferencias persistentes y compatibles entre dispositivos.

### Fase 8 — Compras y validación final
- Integración de Google Play Billing en el cliente Android.
- Verificación de compras y renovaciones en servidor.
- Gestión de cancelaciones, reembolsos, gracia y caducidad.
- Actualización segura de `premium_entitlements`.
- Pruebas de compra de prueba antes de publicar.

## 5. Matriz de pruebas mínima

- Usuario sin sesión: no puede ver datos privados ni acceder a pantallas protegidas.
- Usuario gratuito: conserva las funciones gratuitas y ve bloqueos Premium correctos.
- Usuario Premium válido: puede abrir todas las funciones incluidas.
- Entitlement caducado, revocado o no verificable: acceso Premium bloqueado de forma segura.
- Sin conexión: no se pierden datos locales pendientes de sincronización.
- Dos dispositivos: los cambios sincronizados no duplican ni sobrescriben recuerdos.
- Datos incompletos: estadísticas e informes muestran “sin datos” en lugar de inventar resultados.
- Fotos: permanecen privadas y las URLs firmadas se generan cuando corresponda.
- Móvil y escritorio: navegación, mapas, modales y exportaciones son utilizables.

## 6. Riesgos y tareas pendientes de confirmar

- Revisar las políticas RLS completas antes de cambiar tablas o permisos.
- Revisar todos los campos reales de los objetos de partidos y planes antes de definir nuevas estructuras.
- Verificar los orígenes usados por la web y el wrapper Android antes de cambiar CORS.
- Determinar si el plan Supabase ofrece la opción de protección de contraseñas filtradas.
- No se ha realizado ningún cambio en producción ni se ha alterado ningún dato de usuario durante esta auditoría.


## 7. Campos ya disponibles en los formularios actuales

La inspección del formulario de partidos confirma que ya existen estos campos: equipos local/visitante, goles, fecha y hora, competición, estadio, ciudad, país, latitud/longitud, valoración, precio de entrada, otros gastos, grada/sector, fila/asiento, punto de compra, acompañantes, favorito, escudos, foto del partido, foto de entrada, archivo de entrada, modo de viaje, kilómetros y recuerdo personal.

El planificador de partidos futuros ya incluye partido, fecha/hora, estadio, transporte previsto, alojamiento, presupuesto estimado, distancia prevista, detalles del viaje, notas y recordatorio. Por tanto, la fase de viajes será una ampliación de esta función existente, no un módulo paralelo.

El bucket `matchday-media` está configurado como privado, con límite de 1,5 MB y tipos permitidos `image/*` y `application/pdf`. Las políticas de `storage.objects` restringen lectura, alta, modificación y borrado a la carpeta cuyo primer segmento es el ID del usuario autenticado.

## 8. Implicaciones para el orden de desarrollo

- MATCHDAY Wrapped puede construirse inicialmente sin migraciones de base de datos, usando los campos actuales y mostrando solo métricas con datos disponibles.
- El Pasaporte avanzado debe mejorar la calidad y normalización de ciudad/país/coordenadas sin fusionar automáticamente estadios que puedan ser distintos.
- Los informes pueden aprovechar valoración, gastos, fotos, kilómetros y campos de viaje existentes.
- El planificador avanzado debe completar y presentar mejor los datos de viaje ya guardados, manteniendo compatibilidad con los planes existentes.
- La colección exclusiva debe reutilizar el bucket privado y sus políticas actuales; cualquier ampliación de tamaño o tipos requerirá revisar límites, seguridad y costes.


## 9. Revisión de continuidad — 2026-12-10

### Estado de la fase 0

- Las PR #226 y #227 están integradas en `main`: actualización de dependencias con auditoría de seguridad y pruebas de regresión para aislamiento de cuentas/sincronización/Premium.
- La PR #229 está integrada en `main`: protección de `matchday-football-data` con cuota persistente por usuario, validación JWT, límite de cuerpo y respuesta 429.
- **La protección de la API aún no está activa en Supabase**: su migración SQL y la nueva versión de la Edge Function siguen pendientes de despliegue coordinado.
- La comprobación de seguridad de Supabase sigue mostrando el aviso de protección frente a contraseñas filtradas desactivada. No se ha cambiado esa configuración.

### Auditoría Premium actualizada

- `premium_entitlements` existe en Supabase, tiene RLS habilitado y una clave primaria por usuario. El cliente solo tiene lectura; no se han concedido permisos de escritura al navegador.
- El frontend bloquea las funciones Premium cuando no hay sesión, no se ha cargado el entitlement, pertenece a otra cuenta, el estado no está permitido o la fecha de caducidad es inválida/pasada.
- Las pantallas Premium existentes incluyen estadísticas, álbumes, informes, mapa de estadios y temas. Se reutilizan datos ya guardados.
- Los botones de selección mensual/anual son actualmente demostrativos: `continuePremiumPlan()` solo informa de que el sistema de pagos no está conectado. No existe todavía una función de servidor para verificar compras de Google Play ni un flujo de notificaciones/renovaciones.
- En el proyecto Supabase se observan actualmente las Edge Functions `delete-account` y `matchday-football-data`; no hay una función de verificación de compras Premium.
- No se ha concedido Premium mediante cambios en el navegador ni se han realizado cobros.

### Orden de ejecución revisado

1. **Cerrar la fase 0 de forma segura:** revisar/desplegar coordinadamente la protección de API cuando se autorice; verificar en entorno real; revisar la opción de contraseñas filtradas.
2. **Auditar y completar Wrapped:** inspeccionar la función y sus datos actuales antes de crear duplicados. Priorizar año seleccionable, métricas fiables, estados vacíos y tarjeta compartible con privacidad.
3. **Pasaporte avanzado:** mejorar normalización y progreso sin fusionar registros ambiguos.
4. **Estadísticas/temporadas e informes:** filtros y comparativas basadas exclusivamente en datos disponibles.
5. **Planificador de viajes y colección:** ampliar lo existente, sin duplicar formularios ni hacer públicos los medios.
6. **Compras:** integrar Google Play Billing y verificación en servidor antes de activar pagos reales. El servidor debe validar producto, token, cuenta, estado, caducidad, renovación, cancelación y revocación antes de escribir el entitlement.

### Condiciones de seguridad adicionales

- Nunca aceptar del cliente un simple `isPremium=true`, precio o estado como prueba de compra.
- No almacenar tokens de compra en texto claro si no es imprescindible; limitar acceso y definir retención.
- Asociar cada compra a la cuenta MATCHDAY autenticada y evitar reutilizar un mismo token entre cuentas.
- Mantener idempotencia para notificaciones y reintentos de Google Play.
- No publicar ni activar cobros hasta completar pruebas de compra de prueba, renovación, cancelación, caducidad, reembolso y pérdida de conexión.
- Cualquier migración o despliegue en Supabase requiere revisión previa y autorización expresa; la integración en GitHub no activa por sí sola el cambio en producción.


### Avance de la fase 2 — Pasaporte avanzado

- La PR de pasaporte avanzado añade al mapa Premium un resumen derivado de los partidos existentes: países, destinos, kilómetros registrados, partidos con coordenadas y medios de desplazamiento.
- Los rankings muestran los cinco primeros elementos por número de partidos. Las ubicaciones incompletas se señalan, pero no se completan automáticamente ni se fusionan registros.
- No se añaden tablas, migraciones ni escrituras; el resumen solo lee `data.matches`.


### Avance de la fase 3 — Estadísticas avanzadas

- La pantalla de Estadísticas Premium incorpora filtros por equipo (local o visitante), competición, estadio y rango de fechas.
- Todas las métricas y rankings se recalculan con el subconjunto filtrado; se conserva el historial original sin modificar registros.
- Incluye limpieza de filtros y estado vacío cuando no hay coincidencias.
- No requiere migraciones ni cambios en Supabase.


### Comparativa de temporadas — en desarrollo

- Compara las dos temporadas más recientes con partidos registrados, usando el calendario futbolístico de julio a junio.
- Respeta los filtros activos de estadísticas.
- Incluye partidos, goles con marcador completo, estadios, fotos y valoración media cuando exista.
- Indica que una temporada puede estar incompleta y no inventa datos.
- Reutiliza datos locales existentes; no requiere cambios de Supabase.


### Récords personales Premium — en desarrollo

- Añade el partido mejor valorado, solo con notas válidas de 1 a 10.
- Añade el partido con más goles, solo cuando ambos marcadores estén completos y sean numéricos.
- Ambos récords respetan los filtros activos y muestran estados vacíos honestos.
- No modifica los registros ni requiere cambios de Supabase.
