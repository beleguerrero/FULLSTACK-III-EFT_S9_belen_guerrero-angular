import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiCuenta } from './mi-cuenta';
import { UsuarioModel } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario-service';
import { AuthService } from '../../services/auth-service';
import { PLATFORM_ID } from '@angular/core';
import { of, throwError } from 'rxjs';

describe('MiCuenta', () => {
  let component: MiCuenta;
  let fixture: ComponentFixture<MiCuenta>;

  let usuarioServiceMock: {
    getUsuarioById: ReturnType<typeof vi.fn>;
    setUsuario: ReturnType<typeof vi.fn>;
  };

  let authServiceMock: {
    obtenerIdUsuario: ReturnType<typeof vi.fn>;
  };

  const usuarioPrueba: UsuarioModel = {
    id: 1,
    usuario: 'usuarioPrueba',
    nombre: 'Usuario de prueba',
    correo: 'prueba@correo.cl',
    tipoUsuario: {
      id: 1,
      nombre: 'USER',
      activo: 1
    },
    fecha: '2026-12-12',
    activo: 1
  };

  beforeEach(async () => {
    usuarioServiceMock = {
      getUsuarioById: vi.fn(),
      setUsuario: vi.fn()
    };

    authServiceMock = {
      obtenerIdUsuario: vi.fn().mockReturnValue(1),
    };

    await TestBed.configureTestingModule({
      imports: [MiCuenta],
      providers: [
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ]
    }).overrideComponent(MiCuenta, {
      set: {
        template: '',
        imports: []
      }
    }).compileComponents();

    usuarioServiceMock.getUsuarioById.mockReturnValue(of(usuarioPrueba));

    fixture = TestBed.createComponent(MiCuenta);
    component = fixture.componentInstance;
    // await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });



  it('debería cargar los datos del usuario al iniciar', () => {
    fixture.detectChanges();
    expect(authServiceMock.obtenerIdUsuario).toHaveBeenCalled();
    expect(usuarioServiceMock.getUsuarioById).toHaveBeenCalledWith(1);

    expect(component.usuario()).toEqual(usuarioPrueba);
    expect(component.nombreUsuario).toBe('usuarioPrueba');
    expect(component.nombre).toBe('Usuario de prueba');
    expect(component.correo).toBe('prueba@correo.cl');
    expect(component.cargando()).toBe(false);
  });

  it('debería mostrar error cuando no se puede identificar al usuario', () => {
    authServiceMock.obtenerIdUsuario.mockReturnValue(null);
    fixture.detectChanges();

    expect(component.errorDatos).toBe('No se pudo identificar al usuario.');
    expect(component.cargando()).toBe(false);
    expect(usuarioServiceMock.getUsuarioById).not.toHaveBeenCalled();
  });

  it('debería mostrar error cuando falla la carga del usuario', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    usuarioServiceMock.getUsuarioById.mockReturnValue(
      throwError(() => new Error('Error de servidor'))
    );
    fixture.detectChanges();

    expect(component.errorDatos).toBe('No fue posible cargar los datos de tu cuenta.');
    expect(component.cargando()).toBe(false);
  });

  it('debería cargar el usuario aunque su correo sea null', () => {
    const usuarioSinCorreo = {
      ...usuarioPrueba,
      correo: null
    };

    usuarioServiceMock.getUsuarioById.mockReturnValue(of(usuarioSinCorreo));

    fixture.detectChanges();
    expect(component.correo).toBe('');
  });


  it('debería actualizar los datos del usuario', () => {
    fixture.detectChanges();
    component.nombreUsuario = 'usuarioNuevo';
    component.nombre = 'Nombre actualizado';
    component.correo = 'nuevo@correo.cl';

    const usuarioActualizado = {
      ...usuarioPrueba,
      usuario: 'usuarioNuevo',
      nombre: 'Nombre actualizado',
      correo: 'nuevo@correo.cl'
    };

    usuarioServiceMock.setUsuario.mockReturnValue(
      of({
        estado: 'OK',
        respuesta: [usuarioActualizado]
      })
    );
    component.guardarDatos();

    expect(usuarioServiceMock.setUsuario).toHaveBeenCalledWith(1, {
      usuario: 'usuarioNuevo',
      nombre: 'Nombre actualizado',
      correo: 'nuevo@correo.cl'
    });

    expect(component.usuario()).toEqual(usuarioActualizado);
    expect(component.mensajeDatos).toBe('Tus datos se actualizaron correctamente.');
    expect(component.guardandoDatos()).toBe(false);
  });

  it('no debería actualizar si hay campos vacíos', () => {
    fixture.detectChanges();
    component.nombreUsuario = '';
    component.nombre = 'Nombre actualizado';
    component.correo = 'correo@correo.cl';
    component.guardarDatos();

    expect(component.errorDatos).toBe('Completa todos los campos.');
    expect(usuarioServiceMock.setUsuario).not.toHaveBeenCalled();
  });

  it('no debería actualizar si no hay usuario cargado', () => {
    component.guardarDatos();
    expect(usuarioServiceMock.setUsuario).not.toHaveBeenCalled();
  });

  it('debería mostrar error cuando falla la actualización de datos', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fixture.detectChanges();

    component.nombreUsuario = 'usuarioNuevo';
    component.nombre = 'Nombre actualizado';
    component.correo = 'nuevo@correo.cl';

    usuarioServiceMock.setUsuario.mockReturnValue(
      throwError(() => ({
        error: {
          respuesta: ['El usuario ya está registrado']
        }
      }))
    );
    component.guardarDatos();

    expect(component.errorDatos).toBe('El usuario ya está registrado');
    expect(component.guardandoDatos()).toBe(false);
  });

  it('debería mostrar mensaje genérico si falla la actualización sin respuesta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fixture.detectChanges();

    component.nombreUsuario = 'usuarioNuevo';
    component.nombre = 'Nombre actualizado';
    component.correo = 'nuevo@correo.cl';

    usuarioServiceMock.setUsuario.mockReturnValue(
      throwError(() => ({ error: {} }))
    );
    component.guardarDatos();

    expect(component.errorDatos).toBe(
      'No fue posible actualizar tus datos.'
    );
    expect(component.guardandoDatos()).toBe(false);
  });

  // CAMBIO DE CONTRASEÑA
  it('debería cambiar la contraseña correctamente', () => {
    fixture.detectChanges();
    component.password = 'NuevaClave123';
    component.confirmarPassword = 'NuevaClave123';

    usuarioServiceMock.setUsuario.mockReturnValue(
      of({ estado: 'OK', respuesta: [] })
    );
    component.cambiarPassword();

    expect(usuarioServiceMock.setUsuario).toHaveBeenCalledWith(1, {
      password: 'NuevaClave123'
    });

    expect(component.password).toBe('');
    expect(component.confirmarPassword).toBe('');
    expect(component.mensajePassword).toBe('Tu contraseña se actualizó correctamente.');
    expect(component.guardandoPassword()).toBe(false);
  });

  it('no debería cambiar la contraseña si hay campos vacíos', () => {
    fixture.detectChanges();
    component.password = '';
    component.confirmarPassword = '';
    component.cambiarPassword();

    expect(component.errorPassword).toBe('Completa ambos campos.');
    expect(usuarioServiceMock.setUsuario).not.toHaveBeenCalled();
  });

  it('no debería cambiar la contraseña si no coinciden', () => {
    fixture.detectChanges();
    component.password = 'Clave123';
    component.confirmarPassword = 'Clave456';
    component.cambiarPassword();

    expect(component.errorPassword).toBe('Las contraseñas no coinciden.');
    expect(usuarioServiceMock.setUsuario).not.toHaveBeenCalled();
  });

  it('no debería cambiar la contraseña si no hay usuario cargado', () => {
    component.password = 'Clave123';
    component.confirmarPassword = 'Clave123';
    component.cambiarPassword();
    expect(usuarioServiceMock.setUsuario).not.toHaveBeenCalled();
  });

  it('debería mostrar error cuando falla el cambio de contraseña', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fixture.detectChanges();
    component.password = 'NuevaClave123';
    component.confirmarPassword = 'NuevaClave123';

    usuarioServiceMock.setUsuario.mockReturnValue(
      throwError(() => ({
        error: {
          respuesta: ['No fue posible cambiar la contraseña']
        }
      }))
    );
    component.cambiarPassword();

    expect(component.errorPassword).toBe('No fue posible cambiar la contraseña');
    expect(component.guardandoPassword()).toBe(false);
  });

  it('debería mostrar mensaje genérico si falla el cambio de contraseña sin respuesta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fixture.detectChanges();

    component.password = 'NuevaClave123';
    component.confirmarPassword = 'NuevaClave123';

    usuarioServiceMock.setUsuario.mockReturnValue(
      throwError(() => ({ error: {} }))
    );
    component.cambiarPassword();

    expect(component.errorPassword).toBe('No fue posible cambiar tu contraseña.');
    expect(component.guardandoPassword()).toBe(false);
  });
});
