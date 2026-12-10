# Actualización de seguridad de Capacitor 7.6.11

- Actualizados `@capacitor/core`, `@capacitor/cli` y `@capacitor/android` a 7.6.11.
- `package-lock.json` regenerado por npm y guardado en esta rama.
- La auditoría inicial eliminó los avisos críticos y los avisos previos de Capacitor.
- Se añadió un override de npm para `tar@8.1.5`, porque la rama 7.x usada transitivamente seguía afectada por avisos de seguridad.
- Pendiente: confirmar auditoría sin vulnerabilidades altas/críticas, pruebas, build web y compilación Android.
- No integrar ni publicar hasta que todas las comprobaciones terminen correctamente.
