import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BloodTest } from '../../domain/models/blood-test.model';

@Injectable({ providedIn: 'root' })
export class BloodTestApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/blood-tests';

  extract(file: File): Observable<BloodTest> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<BloodTest>(`${this.url}/extract`, form);
  }
}
