export const environment = {
  // URL base del API. Todos los servicios deben construir sus endpoints
  // a partir de esta propiedad para facilitar cambios de entorno
  // (dev → staging → producción) en un solo lugar.
  apiUrl: 'http://localhost:8080',

  // CORREGIDO: catalogoUrl y usuarioUrl eliminadas — eran redundantes ya que
  // se pueden derivar de apiUrl. Tener URLs duplicadas y hardcodeadas en
  // múltiples servicios es un punto de fallo cuando cambia el host o puerto.
  // Cada servicio construye su URL como: `${environment.apiUrl}/api/...`
};