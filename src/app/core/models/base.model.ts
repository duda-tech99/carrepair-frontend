export interface BaseModel {
  id: string;
  ativo: boolean;
  dataHoraCriacao: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
