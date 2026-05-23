import { inject, Injectable } from '@angular/core';
import { Result } from '../../../core/models/result.model';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/enviroment';
import { UsuarioCreateRequest } from '../models/usuario-create-request.model';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/usuario`;

  create(request: UsuarioCreateRequest): Observable<Result<Usuario>> {
    return this.http.post<Result<Usuario>>(this.apiUrl, request);
  }
}
