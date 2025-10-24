import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MesCommandes } from './mes-commandes';

describe('MesCommandes', () => {
  let component: MesCommandes;
  let fixture: ComponentFixture<MesCommandes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MesCommandes]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MesCommandes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

