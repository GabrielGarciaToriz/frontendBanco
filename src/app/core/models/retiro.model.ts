export interface RetiroRequest {
  idUsuario:     number;
  numeroTarjeta: string;
  idCajero:      number;
  monto:         number;
}
 
export interface RetiroDetalleResponse {
  idRetiro:         number;
  idDenominacion:   number;
  tipo:             string;
  valorCentavos:    number;
  valor:            number;
  cantidad:         number;
  subtotalCentavos: number;
  subtotal:         number;
}
 
export interface RetiroResponse {
  idRetiro: number;
  estado:   string;   // 'APROBADO' | 'RECHAZADO'
  mensaje:  string;
  detalle:  RetiroDetalleResponse[];
}
 
