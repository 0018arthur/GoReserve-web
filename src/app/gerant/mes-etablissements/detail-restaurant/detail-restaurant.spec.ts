import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailRestaurant } from './detail-restaurant';

describe('DetailRestaurant', () => {
  let component: DetailRestaurant;
  let fixture: ComponentFixture<DetailRestaurant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailRestaurant]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailRestaurant);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
