import { TestBed } from '@angular/core/testing';

import { TableRestaurant } from './table-restaurant';

describe('TableRestaurant', () => {
  let service: TableRestaurant;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TableRestaurant);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
