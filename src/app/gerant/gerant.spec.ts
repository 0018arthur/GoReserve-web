import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Gerant } from './gerant';

describe('Gerant', () => {
  let component: Gerant;
  let fixture: ComponentFixture<Gerant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Gerant]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Gerant);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
