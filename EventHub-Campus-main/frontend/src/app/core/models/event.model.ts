// ----------------------
// Données renvoyées par le backend (Prisma)
// ----------------------

export interface Venue {
  id: string;
  name: string;
  location: string;
}

export interface EventModel {
  id: string;
  title: string;
  description: string;
  category: string;
  startDate: string; // ISO string
  endDate: string;   // ISO string
  capacity: number;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';

  venue: Venue;

  // Optionnel si tu veux afficher dans le front :
  registrationsCount?: number;
  likesCount?: number;
}

// Modèle UI pour les cartes / upcoming events
export interface AppEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  icon: string;
}



