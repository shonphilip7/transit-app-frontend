import { AfterViewInit, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import * as L from 'leaflet';
import { environment } from '../../environments/environment';
import { TransitService } from '../services/transit';
import { KmlPoint, Route } from '../models/transit.model';
@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class Tab2Page implements OnInit, AfterViewInit, ViewDidEnter, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly transitService = inject(TransitService);

  readonly routes = signal<Route[]>([]);
  readonly isLoadingRoutes = signal(false);
  readonly isLoadingMap = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly routeForm = this.fb.nonNullable.group({
    routeId: [{ value: '', disabled: true }, [Validators.required]],
  });

  private map?: L.Map;
  private routeLayer = L.layerGroup();

  ngOnInit(): void {
    this.loadRoutes();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ionViewDidEnter(): void {
    // Recalculates map dimensions after Ionic tab transition completes
    this.map?.invalidateSize();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  onSubmit(): void {
    if (this.routeForm.invalid) {
      this.routeForm.markAllAsTouched();
      return;
    }

    const { routeId } = this.routeForm.getRawValue();
    this.isLoadingMap.set(true);
    this.errorMessage.set(null);

    this.transitService.getRouteKml(routeId).subscribe({
      next: (points) => {
        this.isLoadingMap.set(false);
        this.drawRouteOnMap(points);
      },
      error: () => {
        this.isLoadingMap.set(false);
        this.errorMessage.set('Unable to load route track coordinates.');
      },
    });
  }

  private drawRouteOnMap(points: KmlPoint[]): void {
    if (!this.map) {
      return;
    }

    this.routeLayer.clearLayers();

    const latLngs: L.LatLngExpression[] = points
      .map((p) => [Number(p.lat), Number(p.lng)] as [number, number])
      .filter(([lat, lng]) => !Number.isNaN(lat) && !Number.isNaN(lng));

    if (latLngs.length === 0) {
      this.errorMessage.set('No track coordinates found for this route.');
      return;
    }

    const polyline = L.polyline(latLngs, {
      color: '#0070f3',
      weight: 5,
      opacity: 0.85,
    }).addTo(this.routeLayer);

    // Highlight start and end terminals
    L.circleMarker(latLngs[0], { radius: 7, color: '#10b981', fillOpacity: 1 })
      .bindPopup('Start Terminal')
      .addTo(this.routeLayer);

    L.circleMarker(latLngs[latLngs.length - 1], { radius: 7, color: '#ef4444', fillOpacity: 1 })
      .bindPopup('End Terminal')
      .addTo(this.routeLayer);

    this.map.fitBounds(polyline.getBounds(), { padding: [24, 24] });
  }

  private loadRoutes(): void {
    this.isLoadingRoutes.set(true);
    this.transitService.getRoutes().subscribe({
      next: (routes) => {
        this.routes.set(routes);
        this.isLoadingRoutes.set(false);
        this.routeForm.controls.routeId.enable();
      },
      error: () => {
        this.isLoadingRoutes.set(false);
        this.errorMessage.set('Unable to load routes.');
      },
    });
  }

  private initMap(): void {
    // Centered on Kochi (KMRL corridor) by default
    this.map = L.map('kml-map', {
      center: [9.9816, 76.2999],
      zoom: 12,
    });

    L.tileLayer(environment.tileUrl, {
      minZoom: 9,
      maxZoom: 15,
      attribution:
        '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).addTo(this.map);

    this.routeLayer.addTo(this.map);
  }
}
