import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscarEjemplares } from './buscar-ejemplares';

describe('BuscarEjemplares', () => {
  let component: BuscarEjemplares;
  let fixture: ComponentFixture<BuscarEjemplares>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscarEjemplares]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscarEjemplares);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
