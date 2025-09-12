import { TestBed } from '@angular/core/testing';

import { Etablissement } from './etablissement';

describe('Etablissement', () => {
  let service: Etablissement;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Etablissement);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
