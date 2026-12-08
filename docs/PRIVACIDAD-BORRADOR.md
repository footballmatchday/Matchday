# MATCHDAY — Política de privacidad (BORRADOR INTERNO)

> **ESTADO: NO PUBLICAR.** Este documento es una base de trabajo, no una política legal definitiva. Antes de enlazarlo desde la aplicación o Google Play hay que completar los campos marcados como **[PENDIENTE]**, verificar la configuración real de los proveedores y revisar el texto conforme al RGPD/LOPDGDD con asesoramiento adecuado.

**Última revisión técnica del código:** 9 de diciembre de 2026  
**Aplicación:** MATCHDAY — https://footballmatchday.github.io/Matchday/  
**Contacto previsto para privacidad:** matchday.app30@gmail.com

## 1. Responsable del tratamiento

**[PENDIENTE: confirmar identidad legal completa y datos de contacto del responsable del tratamiento.]**

Nombre comercial del proyecto: MATCHDAY.  
Correo de contacto para consultas de privacidad: matchday.app30@gmail.com.

No debe publicarse esta política hasta completar la identidad del responsable y comprobar qué datos de contacto exige la normativa aplicable. MATCHDAY es el nombre del proyecto y no debe presentarse como una sociedad mercantil si no existe una entidad constituida.

## 2. Qué datos puede tratar MATCHDAY

Según la versión del código revisada, la aplicación puede tratar:

- **Datos de cuenta:** dirección de correo electrónico y credenciales de autenticación gestionadas por Supabase Auth. La contraseña se envía al servicio de autenticación; la aplicación no la guarda en su propio almacenamiento local.
- **Datos de perfil:** equipo favorito, categoría y escudo asociado, guardados como metadatos de la cuenta.
- **Datos de partidos y planes:** equipos, fecha y hora, competición, estadio, ciudad, país, resultado, coordenadas introducidas para el estadio, notas, valoración, acompañantes, desplazamientos, distancias, presupuesto y otros gastos.
- **Contenido que añade el usuario:** fotografías, escudos, imágenes de entradas y archivos adjuntos de entradas (incluidos documentos PDF), además de recuerdos y anotaciones.
- **Datos técnicos necesarios para el funcionamiento:** datos de sesión y almacenamiento local del navegador o dispositivo, preferencias de idioma, tema y moneda, y estado de permisos de notificación.
- **Datos de uso que el usuario decide aportar:** estadísticas y resúmenes se calculan a partir de los partidos y planes guardados; no se ha identificado un sistema independiente de analítica en el código revisado.

No se ha identificado en la versión revisada una integración de publicidad ni de analítica de terceros. Esta observación se limita al código inspeccionado y debe repetirse antes de cada lanzamiento relevante.

## 3. Para qué se utilizan

Los datos se utilizan para:

- crear y mantener la cuenta e iniciar/cerrar sesión;
- guardar y sincronizar partidos, planes, recuerdos, fotos y documentos entre dispositivos;
- mostrar estadísticas, álbumes, mapas y otras funciones de la aplicación a partir de la información guardada;
- permitir la recuperación de contraseña;
- mostrar información deportiva, equipos, eventos, escudos y ubicaciones solicitadas por el usuario;
- guardar preferencias y, si el usuario lo autoriza, mostrar recordatorios locales de partidos;
- mantener la seguridad, diagnosticar errores y prestar el servicio.

**[PENDIENTE: confirmar y documentar las bases jurídicas de cada finalidad —por ejemplo, ejecución del servicio solicitado, consentimiento para permisos opcionales e interés legítimo para seguridad— y comprobar que la configuración y los avisos de la aplicación coinciden.]**

## 4. Dónde se guardan los datos

### En el dispositivo

MATCHDAY utiliza el almacenamiento local del navegador o dispositivo para guardar datos de la colección, preferencias y cierta información necesaria para el funcionamiento. La aplicación también permite exportar una copia de seguridad JSON e importar una copia elegida por el usuario.

### En servicios de Supabase

El código utiliza Supabase para autenticación, base de datos y almacenamiento de archivos:

- Supabase Auth gestiona el registro, el inicio de sesión y la recuperación de contraseña.
- Las tablas `matches` y `plans` guardan registros asociados a la cuenta.
- El bucket `matchday-media` guarda archivos asociados al identificador de usuario y al partido.
- El bucket está configurado como **privado**, admite imágenes y PDF y tiene un límite configurado de 1,5 MB por archivo.
- Para mostrar archivos privados, la aplicación solicita enlaces firmados con una duración de una hora.

**Comprobación técnica realizada el 9 de diciembre de 2026:** el proyecto de Supabase está alojado en `eu-central-1` (Frankfurt, Unión Europea). Esta es la región del proyecto; no debe interpretarse como garantía de que todos los servicios auxiliares, subencargadas, registros o transferencias de proveedores externos permanezcan exclusivamente en la UE. **[PENDIENTE: revisar el DPA/Acuerdo de Tratamiento de Datos de Supabase, su lista vigente de subencargadas, las condiciones de retención y las garantías aplicables a transferencias internacionales.]**

## 5. Servicios externos y conexiones

La versión del código revisada conecta con los siguientes servicios:

- **Supabase** — autenticación, base de datos y almacenamiento de archivos.
- **TheSportsDB** — consultas de equipos, eventos, competiciones y datos deportivos.
- **API-Football / API-Sports** — consulta de partidos y detalles deportivos mediante una función de Supabase Edge Functions. La clave de API se mantiene en los secretos del servidor de Supabase y no se incluye en el cliente de la aplicación.
- **Wikidata** — búsquedas y consultas de información de entidades para completar datos de equipos o lugares.
- **Wikimedia Commons** — obtención de recursos gráficos mediante sus direcciones públicas de archivos.
- **OpenStreetMap y Nominatim** — visualización de mapas/teselas y búsqueda de ubicaciones o coordenadas.
- **Leaflet** — biblioteca de mapas cargada desde un CDN.
- **jsDelivr** — carga de la biblioteca cliente de Supabase.
- **unpkg** — carga de Leaflet y sus estilos.

Al utilizar las funciones correspondientes, el navegador puede conectarse directamente con estos proveedores y transmitirles datos técnicos de conexión (como la dirección IP) y los parámetros de búsqueda necesarios. Las políticas de privacidad y condiciones de cada proveedor también pueden ser aplicables.

La aplicación incluye enlaces que pueden abrir búsquedas en Google cuando el usuario decide seguirlos; no se ha identificado una integración de Google Analytics ni de Google Ads en el código revisado.

**[PENDIENTE: verificar las versiones, endpoints y proveedores activos en la compilación final, revisar sus políticas y determinar si actúan como encargados o responsables independientes.]**

## 6. Notificaciones

La aplicación puede solicitar permiso para mostrar notificaciones de recordatorio de partidos. La solicitud se inicia desde una acción del usuario. En el código revisado, los recordatorios se programan en el propio dispositivo/navegador; no se ha identificado un servicio de notificaciones push remoto.

El usuario puede retirar el permiso desde los ajustes del navegador o del dispositivo.

## 7. Conservación de los datos

**[PENDIENTE: definir plazos concretos o criterios de conservación para la cuenta, los registros, los archivos y las copias locales.]**

**Situación técnica comprobada el 9 de diciembre de 2026:** MATCHDAY ya incorpora en Herramientas una opción de autoservicio para solicitar la eliminación de la cuenta. La interfaz exige volver a introducir la contraseña de la cuenta y escribir `ELIMINAR`. La Edge Function `delete-account` está desplegada con verificación JWT activada y comprueba que la autenticación sea reciente. El servidor enumera y elimina mediante la API de Storage los archivos que están dentro de la carpeta UUID del usuario; solo después elimina el usuario de Supabase Auth. Las tablas `matches` y `plans` tienen claves foráneas con borrado en cascada respecto a `auth.users`.

La aplicación elimina también la copia local asociada a la cuenta activa después de recibir confirmación de éxito del servidor. Las copias JSON exportadas por el usuario y otros archivos guardados fuera de MATCHDAY no se eliminan; deben ser gestionados por la propia persona usuaria.

**[PENDIENTE: realizar una prueba integral con una cuenta de prueba desechable que contenga registros y archivos de ejemplo, verificar la eliminación en Auth, tablas, Storage y caché local, y documentar el resultado antes del lanzamiento público.]**

## 8. Derechos de las personas usuarias

De acuerdo con la normativa de protección de datos aplicable, la persona usuaria puede ejercer, cuando proceda, sus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, así como retirar un consentimiento sin afectar a la licitud del tratamiento previo.

Para realizar una consulta o ejercer derechos, se puede escribir a **matchday.app30@gmail.com**. La solicitud debe gestionarse dentro de los plazos legales y puede ser necesario verificar la identidad de quien la presenta.

También puede presentarse una reclamación ante la Agencia Española de Protección de Datos (AEPD), si la normativa española resulta aplicable: https://www.aepd.es/.

**[PENDIENTE: establecer y probar un procedimiento real para atender solicitudes, incluida la eliminación de cuentas y de archivos asociados. Actualmente no hay una función de autoservicio para borrar la cuenta.]**

## 9. Seguridad

MATCHDAY utiliza autenticación y reglas de acceso por usuario en la base de datos. En la comprobación de producción del 9 de diciembre de 2026, las tablas `matches` y `plans` tenían RLS activado con políticas que restringen lectura, inserción, modificación y borrado al `auth.uid()` correspondiente. El bucket privado `matchday-media` tenía políticas de Storage que limitan lectura, inserción, modificación y borrado a la carpeta cuyo primer segmento coincide con el identificador del usuario autenticado.

Ningún sistema puede garantizar seguridad absoluta. Se revisarán las medidas técnicas y organizativas de forma periódica.

**Aviso de seguridad pendiente:** el control de Supabase detecta que la protección contra contraseñas filtradas está desactivada. Debe revisarse y activarse desde los ajustes de seguridad de Auth antes del lanzamiento público.

**[PENDIENTE: revisar el DPA y las medidas contractuales, activar la protección contra contraseñas filtradas, mantener la revisión periódica de RLS/Storage y documentar el proceso de respuesta ante incidentes.]**

## 10. Cambios en esta política

La política podrá actualizarse para reflejar cambios en las funciones, proveedores o requisitos legales. La versión vigente deberá mostrar su fecha de actualización y estar accesible antes de que se recopilen datos mediante nuevas finalidades.

---

## Lista de comprobación antes de publicar

- [ ] Completar y validar la identidad legal y los datos de contacto del responsable.
- [ ] Confirmar país de establecimiento y normativa aplicable.
- [x] Confirmar región del proyecto Supabase: `eu-central-1` (Frankfurt, UE).
- [x] Comprobar RLS de `matches` y `plans` y políticas del bucket privado `matchday-media` en producción.
- [ ] Revisar DPA, subencargadas y transferencias internacionales de Supabase y de los proveedores externos.
- [x] Implementar el autoservicio de eliminación de cuenta y archivos con reautenticación y confirmación explícita.
- [ ] Probar de extremo a extremo con una cuenta desechable y comprobar Auth, tablas, Storage y caché local.
- [ ] Definir plazos de conservación y borrado de cuenta/datos/archivos y explicar las copias locales/exportadas.
- [ ] Establecer un canal y procedimiento para solicitudes RGPD.
- [ ] Confirmar si existen registros técnicos/logs de proveedores adicionales.
- [ ] Revisar los avisos de cookies/almacenamiento local y permisos en web y Android.
- [ ] Comprobar la lista de SDK, permisos y prácticas de datos de la compilación Android.
- [ ] Revisión jurídica final antes de enlazar la política públicamente.

**Nota de alcance:** este borrador combina inspección estática del código con comprobaciones de solo lectura de la configuración de producción de Supabase realizadas el 9 de diciembre de 2026. No equivale a una auditoría jurídica, contractual, de todos los proveedores externos ni de la aplicación Android compilada.
