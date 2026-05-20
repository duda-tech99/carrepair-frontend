import { BaseModel } from './base.model';

export type StatusOS = 'ABERTA' | 'EM_ANDAMENTO' | 'AGUARDANDO_PECA' | 'FINALIZADA' | 'CANCELADA';

export const STATUS_OS_LABELS: Record<StatusOS, string> = {
  ABERTA: 'Aberta',
  EM_ANDAMENTO: 'Em Andamento',
  AGUARDANDO_PECA: 'Aguardando Peça',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
};

export interface OrdemServico extends BaseModel {
  status: StatusOS;
  dataEntrada: string;
  dataSaida: string | null;
  problema: string;
  observacao: string | null;
  clienteId: string;
  veiculoId: string;
}

export interface OrdemServicoDTO {
  status: StatusOS;
  dataEntrada: string;
  dataSaida?: string | null;
  problema: string;
  observacao?: string | null;
  clienteId: string;
  veiculoId: string;
}
