import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Messageries } from './messageries';

describe('Messageries', () => {
  let component: Messageries;
  let fixture: ComponentFixture<Messageries>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Messageries]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Messageries);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
