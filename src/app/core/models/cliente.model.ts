import { BaseModel } from './base.model';

export interface Cliente extends BaseModel {
  nome: string;
  telefone: string;
  cpf: string;
  endereco: string;
  setor: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface ClienteDTO {
  nome: string;
  telefone: string;
  cpf: string;
  endereco: string;
  setor: string;
  cidade: string;
  estado: string;
  cep: string;
}
