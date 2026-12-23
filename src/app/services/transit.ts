import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Route, Stop, TrainViewResponse, KmlPoint } from '../models/transit.model';

@Injectable({
  providedIn: 'root',
})
export class TransitService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getRoutes(): Observable<Route[]> {
    return this.http.get<Route[]>(`${this.apiUrl}/routes`);
  }

  getStopsByRoute(routeId: string): Observable<Stop[]> {
    return this.http
      .get<Record<string, Stop> | Stop[]>(`${this.apiUrl}/${encodeURIComponent(routeId)}/stops`)
      .pipe(map((res) => this.toArray(res))); //Data received from Laravel is an object, so need to convert it into array
  }

  getTrainView(routeId: string, stopId: string): Observable<TrainViewResponse> {
    return this.http.get<TrainViewResponse>(
      `${this.apiUrl}/trainview/${encodeURIComponent(routeId)}/${encodeURIComponent(stopId)}`,
    );
  }

  getRouteKml(routeId: string, direction: 0 | 1 = 1): Observable<KmlPoint[]> {
    return this.http
      .get<Record<string, KmlPoint> | KmlPoint[]>(
        `${this.apiUrl}/kml/${encodeURIComponent(routeId)}/${direction}`,
      )
      .pipe(map((res) => this.toArray(res)));
  }

  private toArray<T>(data: Record<string, T> | T[] | null | undefined): T[] {
    if (!data) {
      return [];
    }
    return Array.isArray(data) ? data : Object.values(data);
  }
}
