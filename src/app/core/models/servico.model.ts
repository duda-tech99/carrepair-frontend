import { BaseModel } from './base.model';

export interface Servico extends BaseModel {
  osId: string;
  descricao: string;
  dataHoraInicio: string;
  dataHoraTermino: string | null;
  mecanico: string;
  valor: number;
}

export interface ServicoDTO {
  osId: string;
  descricao: string;
  dataHoraInicio: string;
  dataHoraTermino?: string | null;
  mecanico: string;
  valor: number;
}
