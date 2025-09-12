import { TestBed } from '@angular/core/testing';

import { ReservationTable } from './reservation-table';

describe('ReservationTable', () => {
  let service: ReservationTable;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReservationTable);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
