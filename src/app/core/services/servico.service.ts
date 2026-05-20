import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GenericService } from './generic.service';
import { Servico, ServicoDTO } from '../models/servico.model';

@Injectable({ providedIn: 'root' })
export class ServicoService extends GenericService<Servico, ServicoDTO> {
  constructor(http: HttpClient) {
    super(http, '/servicos');
  }
}
