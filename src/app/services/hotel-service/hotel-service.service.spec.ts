import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HotelServiceService } from './hotel-service.service';

describe('HotelServiceService', () => {
  let service: HotelServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HotelServiceService]
    });
    service = TestBed.inject(HotelServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
