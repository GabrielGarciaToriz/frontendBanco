export interface UsuarioCreateRequest {
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    correo: string;
    password: string;
    idBanco: number;
}