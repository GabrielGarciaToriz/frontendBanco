export interface LoginRequest {
  numeroTarjeta: string;
  password: string;
}


export interface LoginResponse {
  token: string;
  nombreUsuario: string;
  numeroTarjeta: string;
  idUsuario: number;
  nombreBanco: string;
}