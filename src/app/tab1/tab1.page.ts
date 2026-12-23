import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonItem,
  IonList,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { TransitService } from '../services/transit';
import { Route, Stop, TrainViewResponse } from '../models/transit.model';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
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
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
  ],
})
export class Tab1Page implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly transitService = inject(TransitService);

  // Dropdown options & loading signals
  readonly routes = signal<Route[]>([]);
  readonly stops = signal<Stop[]>([]);
  readonly isLoadingRoutes = signal(false);
  readonly isLoadingStops = signal(false);
  readonly isSearching = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // TrainView API result signal
  readonly trainViewResult = signal<TrainViewResponse | null>(null);

  readonly searchForm = this.fb.nonNullable.group({
    routeId: ['', [Validators.required]],
    stopId: [{ value: '', disabled: true }, [Validators.required]],
  });

  // Automatically extracts Inbound & Outbound trips for the currently selected route
  readonly activeDirectionGroup = computed(() => {
    const result = this.trainViewResult();
    const selectedRoute = this.searchForm.controls.routeId.value;
    if (!result || !selectedRoute) {
      return null;
    }
    return result[selectedRoute] ?? null;
  });

  ngOnInit(): void {
    this.loadRoutes();
  }

  onRouteChange(routeId: string): void {
    // Reset stops & previous results whenever the route changes
    this.stops.set([]);
    this.trainViewResult.set(null);
    this.errorMessage.set(null);
    this.searchForm.controls.stopId.setValue('');
    this.searchForm.controls.stopId.disable();

    if (!routeId) {
      return;
    }

    this.isLoadingStops.set(true);
    this.transitService.getStopsByRoute(routeId).subscribe({
      next: (stops) => {
        this.stops.set(stops);
        this.isLoadingStops.set(false);
        this.searchForm.controls.stopId.enable();
      },
      error: () => {
        this.isLoadingStops.set(false);
        this.errorMessage.set('Unable to load stops for the selected route.');
      },
    });
  }

  onSubmit(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }

    const { routeId, stopId } = this.searchForm.getRawValue();
    this.isSearching.set(true);
    this.errorMessage.set(null);

    this.transitService.getTrainView(routeId, stopId).subscribe({
      next: (response) => {
        this.trainViewResult.set(response);
        this.isSearching.set(false);
      },
      error: () => {
        this.isSearching.set(false);
        this.errorMessage.set('Unable to fetch upcoming trains. Please try again.');
      },
    });
  }

  private loadRoutes(): void {
    this.isLoadingRoutes.set(true);
    this.transitService.getRoutes().subscribe({
      next: (routes) => {
        this.routes.set(routes);
        this.isLoadingRoutes.set(false);
      },
      error: () => {
        this.isLoadingRoutes.set(false);
        this.errorMessage.set('Unable to load routes.');
      },
    });
  }
}
