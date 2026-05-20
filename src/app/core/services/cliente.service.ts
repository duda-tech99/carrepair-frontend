import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GenericService } from './generic.service';
import { Cliente, ClienteDTO } from '../models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClienteService extends GenericService<Cliente, ClienteDTO> {

  constructor(http: HttpClient) {
    super(http, '/clientes');
  }

  buscarPorCpf(cpf: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.baseUrl}/cpf/${cpf}`);
  }
}
