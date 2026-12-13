import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MdlEliminarForo } from './mdl-eliminar-foro';

describe('MdlEliminarForo', () => {
  let component: MdlEliminarForo;
  let fixture: ComponentFixture<MdlEliminarForo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MdlEliminarForo],
    }).compileComponents();

    fixture = TestBed.createComponent(MdlEliminarForo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
