import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GenericService } from './generic.service';
import { Veiculo, VeiculoDTO } from '../models/veiculo.model';

@Injectable({ providedIn: 'root' })
export class VeiculoService extends GenericService<Veiculo, VeiculoDTO> {

  constructor(http: HttpClient) {
    super(http, '/veiculos');
  }

  buscarPorPlaca(placa: string): Observable<Veiculo> {
    return this.http.get<Veiculo>(`${this.baseUrl}/placa/${placa}`);
  }
}
