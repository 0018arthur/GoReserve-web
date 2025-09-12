import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MesEtablissements } from './mes-etablissements';

describe('MesEtablissements', () => {
  let component: MesEtablissements;
  let fixture: ComponentFixture<MesEtablissements>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MesEtablissements]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MesEtablissements);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
