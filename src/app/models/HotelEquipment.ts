export interface HotelEquipment {
  id?: number;
  name: string;
  category: 'room' | 'common' | 'recreation' | 'business' | 'safety' | 'kitchen' | 'bathroom' | 'other';
  description?: string;
  quantity: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'maintenance';
  location?: string;
  brand?: string;
  model?: string;
  purchaseDate?: Date;
  warrantyExpiry?: Date;
  status: 'active' | 'inactive' | 'maintenance' | 'out_of_order';
  hotelId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HotelEquipmentRequest {
  name: string;
  category: string;
  description?: string;
  quantity: number;
  condition: string;
  location?: string;
  brand?: string;
  model?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  status: string;
  hotelId: string;
}

export interface HotelEquipmentResponse {
  id: number;
  name: string;
  category: string;
  description?: string;
  quantity: number;
  condition: string;
  location?: string;
  brand?: string;
  model?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  status: string;
  hotelId: string;
  createdAt: string;
  updatedAt: string;
}
