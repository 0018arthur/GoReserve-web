import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommandesGerant } from './commandes';

describe('CommandesGerant', () => {
  let component: CommandesGerant;
  let fixture: ComponentFixture<CommandesGerant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommandesGerant]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommandesGerant);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

