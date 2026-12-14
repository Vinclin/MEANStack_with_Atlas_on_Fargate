import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { Employee } from './employee';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private url = 'https://<DNS Name>:5200';
  private employees$: Subject<Employee[]> = new Subject();

  constructor(private httpClient: HttpClient) { }

  private refreshEmployees() {
    this.httpClient.get<Employee[]>(`${this.url}/employees`)
      .subscribe(employees => {
        this.employees$.next(employees);
      });
  }

  getEmployees(): Subject<Employee[]> {
    this.refreshEmployees();
    return this.employees$;
  }

  getEmployee(id: string): Observable<Employee> {
    return this.httpClient.get<Employee>(`${this.url}/employees/${id}`);
  }

  createEmployee(employee: Employee): Observable<{ message: string; id?: string }> {
    return this.httpClient.post<{ message: string; id?: string }>(`${this.url}/employees`, employee);
  }

  updateEmployee(id: string, employee: Employee): Observable<{ message: string; id?: string }> {
    return this.httpClient.put<{ message: string; id?: string }>(`${this.url}/employees/${id}`, employee);
  }

  deleteEmployee(id: string): Observable<{ message: string; id?: string }> {
    return this.httpClient.delete<{ message: string; id?: string }>(`${this.url}/employees/${id}`);
  }
}
