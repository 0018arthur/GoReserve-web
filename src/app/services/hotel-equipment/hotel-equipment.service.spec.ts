import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HotelEquipmentService } from './hotel-equipment.service';

describe('HotelEquipmentService', () => {
  let service: HotelEquipmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HotelEquipmentService]
    });
    service = TestBed.inject(HotelEquipmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
