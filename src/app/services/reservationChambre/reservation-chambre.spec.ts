import { TestBed } from '@angular/core/testing';

import { ReservationChambre } from './reservation-chambre';

describe('ReservationChambre', () => {
  let service: ReservationChambre;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReservationChambre);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
