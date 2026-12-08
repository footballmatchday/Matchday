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
- Para mostrar archivos privados, la aplicación solicita enlaces firmados con una duración de una hora.

**[PENDIENTE: comprobar en el panel de Supabase la región del proyecto, la ubicación efectiva de los datos, los plazos de conservación, las condiciones contractuales/DPA, las subencargadas y las garantías aplicables a posibles transferencias internacionales.]**

## 5. Servicios externos y conexiones

La versión del código revisada conecta con los siguientes servicios:

- **Supabase** — autenticación, base de datos y almacenamiento de archivos.
- **TheSportsDB** — consultas de equipos, eventos, competiciones y datos deportivos.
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

La política definitiva debe explicar qué ocurre cuando el usuario cierra sesión, deja de utilizar la aplicación, solicita borrar su cuenta o elimina un partido o archivo. No debe prometerse la eliminación completa hasta verificar el procedimiento en Supabase y en el almacenamiento local.

## 8. Derechos de las personas usuarias

De acuerdo con la normativa de protección de datos aplicable, la persona usuaria puede ejercer, cuando proceda, sus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, así como retirar un consentimiento sin afectar a la licitud del tratamiento previo.

Para realizar una consulta o ejercer derechos, se puede escribir a **matchday.app30@gmail.com**. La solicitud debe gestionarse dentro de los plazos legales y puede ser necesario verificar la identidad de quien la presenta.

También puede presentarse una reclamación ante la Agencia Española de Protección de Datos (AEPD), si la normativa española resulta aplicable: https://www.aepd.es/.

**[PENDIENTE: establecer un procedimiento real para atender solicitudes, incluida la eliminación de cuentas y de archivos asociados.]**

## 9. Seguridad

MATCHDAY utiliza autenticación y reglas de acceso por usuario en la base de datos. Los archivos almacenados en Supabase se organizan bajo rutas asociadas al usuario y se muestran mediante enlaces firmados temporales.

Ningún sistema puede garantizar seguridad absoluta. Se revisarán las medidas técnicas y organizativas de forma periódica.

**[PENDIENTE: revisar las políticas RLS y Storage en producción, la protección contra contraseñas filtradas, los permisos del bucket y el proceso de respuesta ante incidentes.]**

## 10. Cambios en esta política

La política podrá actualizarse para reflejar cambios en las funciones, proveedores o requisitos legales. La versión vigente deberá mostrar su fecha de actualización y estar accesible antes de que se recopilen datos mediante nuevas finalidades.

---

## Lista de comprobación antes de publicar

- [ ] Completar y validar la identidad legal y los datos de contacto del responsable.
- [ ] Confirmar país de establecimiento y normativa aplicable.
- [ ] Revisar región de Supabase, DPA, subencargadas y transferencias internacionales.
- [ ] Verificar permisos RLS y políticas del bucket Storage en producción.
- [ ] Definir plazos de conservación y borrado de cuenta/datos/archivos.
- [ ] Establecer un canal y procedimiento para solicitudes RGPD.
- [ ] Confirmar si existen registros técnicos/logs de proveedores adicionales.
- [ ] Revisar los avisos de cookies/almacenamiento local y permisos en web y Android.
- [ ] Comprobar la lista de SDK, permisos y prácticas de datos de la compilación Android.
- [ ] Revisión jurídica final antes de enlazar la política públicamente.

**Nota de alcance:** este borrador se ha elaborado a partir de la inspección estática del código del repositorio. No equivale a una auditoría de la configuración de producción de Supabase, de los proveedores externos ni de la aplicación Android compilada.
