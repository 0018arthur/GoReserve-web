import { TestBed } from '@angular/core/testing';

import { FactureReservationTableService } from './facture-reservation-table';

describe('FactureReservationTableService', () => {
  let service: FactureReservationTableService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FactureReservationTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
