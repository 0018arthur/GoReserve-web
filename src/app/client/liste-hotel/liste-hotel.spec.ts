import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeHotel } from './liste-hotel';

describe('ListeHotel', () => {
  let component: ListeHotel;
  let fixture: ComponentFixture<ListeHotel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListeHotel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListeHotel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
