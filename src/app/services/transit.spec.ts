import { TestBed } from '@angular/core/testing';

import { Transit } from './transit';

describe('Transit', () => {
  let service: Transit;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Transit);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
