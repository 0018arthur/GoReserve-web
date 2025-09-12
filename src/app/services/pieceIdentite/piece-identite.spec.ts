import { TestBed } from '@angular/core/testing';

import { PieceIdentite } from './piece-identite';

describe('PieceIdentite', () => {
  let service: PieceIdentite;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PieceIdentite);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
