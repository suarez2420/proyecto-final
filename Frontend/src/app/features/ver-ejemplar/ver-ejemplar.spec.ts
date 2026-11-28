import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerEjemplar } from './ver-ejemplar';

describe('VerEjemplar', () => {
  let component: VerEjemplar;
  let fixture: ComponentFixture<VerEjemplar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerEjemplar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerEjemplar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
