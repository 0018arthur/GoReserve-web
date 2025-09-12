import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Livreurs } from './livreurs';

describe('Livreurs', () => {
  let component: Livreurs;
  let fixture: ComponentFixture<Livreurs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Livreurs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Livreurs);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
