import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompaniesTabComponent } from './companies-tab.component';

describe('CompaniesTabComponent', () => {
  let component: CompaniesTabComponent;
  let fixture: ComponentFixture<CompaniesTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompaniesTabComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CompaniesTabComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
