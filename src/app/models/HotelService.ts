export interface HotelService {
  id?: number;
  name: string;
  category: 'wellness' | 'restaurant' | 'transport' | 'business' | 'recreation' | 'concierge' | 'other';
  description?: string;
  price?: number;
  duration?: string;
  availability: '24h' | 'business' | 'custom';
  status: 'active' | 'inactive' | 'maintenance';
  requiresReservation: boolean;
  hotelId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HotelServiceRequest {
  name: string;
  category: string;
  description?: string;
  price?: number;
  duration?: string;
  availability: string;
  status: string;
  requiresReservation: boolean;
  hotelId: number;
}

export interface HotelServiceResponse {
  id: number;
  name: string;
  category: string;
  description?: string;
  price?: number;
  duration?: string;
  availability: string;
  status: string;
  requiresReservation: boolean;
  hotelId: number;
  createdAt: string;
  updatedAt: string;
}
