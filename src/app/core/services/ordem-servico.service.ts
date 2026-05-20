import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GenericService } from './generic.service';
import { OrdemServico, OrdemServicoDTO } from '../models/ordem-servico.model';

@Injectable({ providedIn: 'root' })
export class OrdemServicoService extends GenericService<OrdemServico, OrdemServicoDTO> {
  constructor(http: HttpClient) {
    super(http, '/ordens-de-servico');
  }
}
