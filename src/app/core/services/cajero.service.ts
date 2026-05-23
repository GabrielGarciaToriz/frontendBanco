import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import { CajeroResponse } from '../models/cajero.model';
import { InventarioCajeroResponse } from '../models/inventario.model';
import { RetiroRequest, RetiroResponse } from '../models/retiro.model';
import { Result } from '../models/result.model';
import { environment } from '../../../env/enviroment';

@Injectable({
  providedIn: 'root'
})
export class CajeroService {

  private readonly baseUrl = `${environment.apiUrl}/api/cajero`;
  private readonly retiroUrl = `${environment.apiUrl}/api/retiro`;

  constructor(private http: HttpClient) { }

  obtenerCajerosPorTarjeta(idUsuario: number, numeroTarjeta: string): Observable<CajeroResponse[]> {
    return this.http
      .get<Result<CajeroResponse[]>>(`${this.baseUrl}/tarjeta`, { params: { idUsuario, numeroTarjeta } })
      .pipe(
        map(result => {
          if (!result.correct || !result.objects) {
            throw new Error(result.errorMessage || 'No se pudieron obtener los cajeros.');
          }
          return result.objects;
        }),
        catchError(error =>
          throwError(() => new Error(this.obtenerMensajeError(error, 'No se pudieron obtener los cajeros.')))
        )
      );
  }

  obtenerInventario(idCajero: number): Observable<InventarioCajeroResponse[]> {
    return this.http
      .get<Result<InventarioCajeroResponse[]>>(`${this.baseUrl}/${idCajero}/inventario`)
      .pipe(
        map(result => {
          if (!result.correct || !result.objects) {
            throw new Error(result.errorMessage || 'No se pudo obtener el inventario del cajero.');
          }
          return result.objects;
        }),
        catchError(error =>
          throwError(() => new Error(this.obtenerMensajeError(error, 'No se pudo obtener el inventario del cajero.')))
        )
      );
  }

  retirar(request: RetiroRequest): Observable<RetiroResponse> {
    return this.http
      .post<Result<RetiroResponse>>(this.retiroUrl, request)
      .pipe(
        map(result => {
          if (!result.correct || !result.object) {
            throw new Error(result.errorMessage || 'No se pudo realizar el retiro.');
          }
          return result.object;
        }),
        catchError(error =>
          throwError(() => new Error(this.obtenerMensajeError(error, 'No se pudo realizar el retiro.')))
        )
      );
  }

  private obtenerMensajeError(error: unknown, mensajeDefault: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as Result<unknown>;
      if (body?.errorMessage) return body.errorMessage;
    }
    if (error instanceof Error) return error.message;
    return mensajeDefault;
  }
}