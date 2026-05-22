import { Banco } from "../../bancos/models/banco.model";

export interface Usuario {
    idUsuario: number;
    publicId: string;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    correo: string;
    numeroTarjeta: string;
    banco?: Banco;
}