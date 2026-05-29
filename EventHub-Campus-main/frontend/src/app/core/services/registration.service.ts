import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface Registration {
    id: string;
    userId: string;
    eventId: string;
}

interface RegistrationStatus {
    isRegistered: boolean;
}

@Injectable({ providedIn: 'root' })
export class RegistrationService {
    private readonly API_URL = '/api/events';

    constructor(private http: HttpClient) { }

    /**
     * Register for an event
     */
    register(eventId: string): Observable<Registration> {
        return this.http.post<Registration>(`${this.API_URL}/${eventId}/register`, {});
    }

    /**
     * Unregister from an event
     */
    unregister(eventId: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/${eventId}/register`);
    }

    /**
     * Check if current user is registered for an event
     */
    getRegistrationStatus(eventId: string): Observable<RegistrationStatus> {
        return this.http.get<RegistrationStatus>(`${this.API_URL}/${eventId}/registration-status`);
    }

    /**
     * Get all registrations for an event
     */
    getEventRegistrations(eventId: string): Observable<Registration[]> {
        return this.http.get<Registration[]>(`${this.API_URL}/${eventId}/registrations`);
    }
}
