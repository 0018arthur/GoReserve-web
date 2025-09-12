import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailLivreur } from './detail-livreur';

describe('DetailLivreur', () => {
  let component: DetailLivreur;
  let fixture: ComponentFixture<DetailLivreur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailLivreur]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailLivreur);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
