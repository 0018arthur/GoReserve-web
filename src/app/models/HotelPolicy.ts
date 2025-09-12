export interface HotelPolicy {
  id?: number;
  title: string;
  category: 'cancellation' | 'checkin_checkout' | 'payment' | 'guest_behavior' | 'pet_policy' | 'smoking' | 'age_restriction' | 'other';
  description: string;
  content: string;
  isActive: boolean;
  isMandatory: boolean;
  effectiveDate?: Date;
  expiryDate?: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  applicableTo: 'all_guests' | 'domestic_guests' | 'international_guests' | 'group_bookings' | 'corporate_bookings';
  hotelId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HotelPolicyRequest {
  title: string;
  category: string;
  description: string;
  content: string;
  isActive: boolean;
  isMandatory: boolean;
  effectiveDate?: string;
  expiryDate?: string;
  priority: string;
  applicableTo: string;
  hotelId: string;
}

export interface HotelPolicyResponse {
  id: number;
  title: string;
  category: string;
  description: string;
  content: string;
  isActive: boolean;
  isMandatory: boolean;
  effectiveDate?: string;
  expiryDate?: string;
  priority: string;
  applicableTo: string;
  hotelId: string;
  createdAt: string;
  updatedAt: string;
}
