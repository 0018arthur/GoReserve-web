import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { HotelPolicyService } from './hotel-policy.service';

describe('HotelPolicyService', () => {
  let service: HotelPolicyService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HotelPolicyService]
    });
    service = TestBed.inject(HotelPolicyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
