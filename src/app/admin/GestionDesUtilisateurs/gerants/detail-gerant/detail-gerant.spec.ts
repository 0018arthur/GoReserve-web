import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailGerant } from './detail-gerant';

describe('DetailGerant', () => {
  let component: DetailGerant;
  let fixture: ComponentFixture<DetailGerant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailGerant]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailGerant);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
