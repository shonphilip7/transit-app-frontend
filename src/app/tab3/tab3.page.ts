import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonSpinner,
  ],
})
export class Tab3Page {
  protected readonly authService = inject(Auth);
  private readonly router = inject(Router);

  readonly isLoggingOut = signal(false);

  onLogout(): void {
    this.isLoggingOut.set(true);

    this.authService.logout().subscribe({
      next: () => {
        this.isLoggingOut.set(false);
        this.router.navigateByUrl('/login', { replaceUrl: true });
      },
      error: () => {
        // Go to logout no matter what since logout already clears session
        this.isLoggingOut.set(false);
        this.router.navigateByUrl('/login', { replaceUrl: true });
      },
    });
  }
}
