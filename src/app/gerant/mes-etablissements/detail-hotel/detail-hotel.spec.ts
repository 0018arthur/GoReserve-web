import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailHotel } from './detail-hotel';

describe('DetailHotel', () => {
  let component: DetailHotel;
  let fixture: ComponentFixture<DetailHotel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailHotel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailHotel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
