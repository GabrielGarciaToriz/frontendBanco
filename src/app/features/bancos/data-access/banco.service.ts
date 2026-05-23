import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {environment} from "../../../../env/enviroment";
import { Observable } from 'rxjs';
import { Result } from '../../../core/models/result.model';
import { Banco } from '../models/banco.model';
@Injectable({
  providedIn: 'root',
})
export class BancoService {
  private readonly http = inject(HttpClient);
  private readonly catalogoUrl = `${environment.apiUrl}/api/banco`;

  getBancos(): Observable<Result<Banco>>{
    return this.http.get<Result<Banco>>(`${this.catalogoUrl}`)
  }
}
