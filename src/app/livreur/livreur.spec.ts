import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Livreur } from './livreur';

describe('Livreur', () => {
  let component: Livreur;
  let fixture: ComponentFixture<Livreur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Livreur]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Livreur);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
