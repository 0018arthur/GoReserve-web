import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjouterEtablissement } from './ajouter-etablissement';

describe('AjouterEtablissement', () => {
  let component: AjouterEtablissement;
  let fixture: ComponentFixture<AjouterEtablissement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AjouterEtablissement]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AjouterEtablissement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
