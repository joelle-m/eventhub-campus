import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
    selector: 'app-admin-onboarding',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './onboarding.html',
    styleUrls: ['./onboarding.css']
})
export class AdminOnboardingComponent {
    constructor(private router: Router) { }

    finish() {
        console.log('Admin onboarding finished');
        this.router.navigate(['/home']);
    }
}
