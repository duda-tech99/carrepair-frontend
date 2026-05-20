import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseModel, PageResponse } from '../models/base.model';
import { environment } from '../../../environments/environment';

export abstract class GenericService<T extends BaseModel, D> {
  protected baseUrl: string;

  constructor(protected http: HttpClient, path: string) {
    this.baseUrl = `${environment.apiUrl}${path}`;
  }

  findAll(page = 0, size = 20, sort = 'dataHoraCriacao,desc'): Observable<PageResponse<T>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    return this.http.get<PageResponse<T>>(this.baseUrl, { params });
  }

  findById(id: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${id}`);
  }

  insert(dto: D): Observable<T> {
    return this.http.post<T>(this.baseUrl, dto);
  }

  update(id: string, dto: D): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: string): Observable<string> {
    return this.http.delete<string>(`${this.baseUrl}/${id}`);
  }
}
