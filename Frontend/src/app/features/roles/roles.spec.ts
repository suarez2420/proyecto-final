import { ComponentFixture, TestBed } from '@angular/core/testing';
// 👇 Cambia 'Roles' por 'RolesComponent'
import { RolesComponent } from './roles';

describe('RolesComponent', () => {
  // 👇 Cambia 'Roles' por 'RolesComponent'
  let component: RolesComponent;
  let fixture: ComponentFixture<RolesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // 👇 Cambia 'Roles' por 'RolesComponent'
      imports: [RolesComponent],
    }).compileComponents();

    // 👇 Cambia 'Roles' por 'RolesComponent'
    fixture = TestBed.createComponent(RolesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
