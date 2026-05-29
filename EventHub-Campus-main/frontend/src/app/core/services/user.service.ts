import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface UserProfile {
    id: string;
    email: string;
    name: string;
    bio?: string;
    interests?: string;
    avatarUrl?: string;
    role: string;
    createdEvents?: Array<{
        id: string;
        title: string;
        startDate: string;
    }>;
}

interface UserRegistration {
    id: string;
    userId: string;
    eventId: string;
    event: {
        id: string;
        title: string;
        description: string;
        startDate: string;
        endDate: string;
        capacity: number;
        venue: {
            id: string;
            name: string;
            location: string;
            capacity: number;
        };
        creator: {
            name: string;
        };
    };
}

@Injectable({ providedIn: 'root' })
export class UserService {
    private readonly API_URL = '/api/users';

    constructor(private http: HttpClient) { }

    /**
     * Get current user profile
     */
    getCurrentUser(): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.API_URL}/me`);
    }

    /**
     * Get current user's event registrations
     */
    getMyRegistrations(): Observable<UserRegistration[]> {
        return this.http.get<UserRegistration[]>(`${this.API_URL}/me/registrations`);
    }

    /**
     * Update user profile (to be implemented on backend)
     */
    updateProfile(data: Partial<UserProfile>): Observable<UserProfile> {
        return this.http.put<UserProfile>(`${this.API_URL}/me`, data);
    }
}
