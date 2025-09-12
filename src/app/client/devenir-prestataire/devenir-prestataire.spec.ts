import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DevenirPrestataire } from './devenir-prestataire';

describe('DevenirPrestataire', () => {
  let component: DevenirPrestataire;
  let fixture: ComponentFixture<DevenirPrestataire>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DevenirPrestataire]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DevenirPrestataire);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
