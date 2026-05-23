export interface LoginRequest {
  numeroTarjeta: string;
  password: string;
}

export interface LoginResponse {
  idUsuario: number;
  idTarjeta: number;
  numeroTarjeta: string;
  nombreUsuario: string;
  idBanco: number;
  nombreBanco: string;
}