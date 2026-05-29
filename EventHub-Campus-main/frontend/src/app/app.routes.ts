import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { EventsListComponent } from './features/events/pages/events-list';
import { EventDetailsComponent } from './features/events/pages/event-details';
import { EventCreateComponent } from './features/events/pages/event-create';
import { MyRegistrationsComponent } from './features/registrations/pages/my-registrations';
import { VenuesAdminComponent } from './features/venues-admin/pages/venues-admin';
import { ProfileComponent } from './features/profile/pages/profile';
import { AdminOnboardingComponent } from './features/onboarding/pages/onboarding';
import { AppShellComponent } from './shared/layout/app-shell/app-shell.component';
import { roleGuard } from './core/guards/role.guard';
import { authGuard } from './core/guards/auth.guard';
import { RegisterComponent } from './pages/register';

export const routes: Routes = [
  // --- SANS SHELL ---
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  {
    path: 'register',
    component: RegisterComponent,
    title: 'Registrieren',
  },
  {
    path: 'onboarding/admin',
    component: AdminOnboardingComponent,
    title: 'Admin Onboarding',
  },

  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: 'home',
        component: HomeComponent,
        title: 'Home',
      },
      {
        path: 'events',
        component: EventsListComponent,
        title: 'Events',
      },
      {
        path: 'events/:id',
        component: EventDetailsComponent,
        title: 'Event Details',
      },
      {
        path: 'create',
        component: EventCreateComponent,
        title: 'Create Event',
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'me/registrations',
        component: MyRegistrationsComponent,
        title: 'My Registrations',
        canActivate: [authGuard],
      },
      {
        path: 'venues/admin',
        component: VenuesAdminComponent,
        title: 'Venues (admin)',
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'me/profile',
        component: ProfileComponent,
        title: 'Profile',
        canActivate: [authGuard],
      },
    ],
  },

  { path: '**', redirectTo: 'home' },
];
