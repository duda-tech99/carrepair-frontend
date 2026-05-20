import { BaseModel } from './base.model';

export interface Veiculo extends BaseModel {
  marca: string;
  modelo: string;
  anoFabric: number;
  anoModelo: number;
  placa: string;
  cor: string;
}

export interface VeiculoDTO {
  marca: string;
  modelo: string;
  anoFabric: number;
  anoModelo: number;
  placa: string;
  cor: string;
  clienteId?: string;
}
