import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface Venue {
    id: string;
    name: string;
    location: string;
    capacity: number;
}

@Injectable({ providedIn: 'root' })
export class VenueService {
    private readonly API_URL = '/api/venues';

    constructor(private http: HttpClient) { }

    /**
     * Get all venues
     */
    getAllVenues(): Observable<Venue[]> {
        return this.http.get<Venue[]>(this.API_URL);
    }

    /**
     * Create a new venue
     */
    createVenue(venue: Omit<Venue, 'id'>): Observable<Venue> {
        return this.http.post<Venue>(this.API_URL, venue);
    }
}
