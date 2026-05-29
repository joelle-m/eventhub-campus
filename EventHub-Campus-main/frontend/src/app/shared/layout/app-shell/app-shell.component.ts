import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd,} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';



@Component({
  selector: 'app-app-shell',
  standalone: true,
  imports: [CommonModule,RouterOutlet, RouterLink, RouterModule,RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss']
})
export class AppShellComponent {
  constructor(public auth: AuthService) {}
}