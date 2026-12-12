import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { UsuarioService } from '../../services/usuario-service';
import { UsuarioModel, UsuarioUpdateRequest } from '../../models/usuario.model';
import { AuthService } from '../../services/auth-service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-mi-cuenta',
  standalone: true,
  imports: [
    FormsModule, 
    Navbar, 
    Footer,
  ],
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta implements OnInit {

  private usuarioService = inject(UsuarioService);
  private platformId = inject(PLATFORM_ID);

  constructor(
    public authService: AuthService
  ) {}

  usuario = signal<UsuarioModel | null>(null);
  cargando = signal(true);

  guardandoDatos = signal(false);
  guardandoPassword = signal(false);

  nombreUsuario = '';
  nombre = '';
  correo = '';

  password = '';
  confirmarPassword = '';

  mensajeDatos = '';
  errorDatos = '';

  mensajePassword = '';
  errorPassword = '';

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const id = this.authService.obtenerIdUsuario();

    if (!id || isNaN(id)) {
      this.cargando.set(false);
      this.errorDatos = 'No se pudo identificar al usuario.';
      return;
    }

    this.cargarUsuario(id);
  }

  cargarUsuario(id: number): void {
    this.cargando.set(true);

    this.usuarioService.getUsuarioById(id).subscribe({
      next: (data) => {
        console.log('Usuario recibido:', data);

        this.usuario.set(data);

        this.nombreUsuario = data.usuario;
        this.nombre = data.nombre;
        this.correo = data.correo ?? '';

        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar usuario:', error);

        this.errorDatos = 'No fue posible cargar los datos de tu cuenta.';
        this.cargando.set(false);
      }
    });
  }

  guardarDatos(): void {
    const usuarioActual = this.usuario();

    if (!usuarioActual) return;

    this.mensajeDatos = '';
    this.errorDatos = '';

    if (!this.nombreUsuario.trim() || !this.nombre.trim() || !this.correo.trim()) {
      this.errorDatos = 'Completa todos los campos.';
      return;
    }

    const datos: UsuarioUpdateRequest = {
      usuario: this.nombreUsuario.trim(),
      nombre: this.nombre.trim(),
      correo: this.correo.trim()
    };

    this.guardandoDatos.set(true);

    this.usuarioService.setUsuario(usuarioActual.id, datos).subscribe({
      next: (response) => {
        if (response.respuesta?.length) {
          this.usuario.set(response.respuesta[0]);
        }

        this.mensajeDatos = 'Tus datos se actualizaron correctamente.';
        this.guardandoDatos.set(false);
      },
      error: (error) => {
        console.error('Error al actualizar los datos:', error);

        this.errorDatos =
          error.error?.respuesta?.[0] ??
          'No fue posible actualizar tus datos.';

        this.guardandoDatos.set(false);
      }
    });
  }

  cambiarPassword(): void {
    const usuarioActual = this.usuario();

    if (!usuarioActual) return;

    this.mensajePassword = '';
    this.errorPassword = '';

    if (!this.password || !this.confirmarPassword) {
      this.errorPassword = 'Completa ambos campos.';
      return;
    }

    if (this.password !== this.confirmarPassword) {
      this.errorPassword = 'Las contraseñas no coinciden.';
      return;
    }

    const datos: UsuarioUpdateRequest = {
      password: this.password
    };

    this.guardandoPassword.set(true);

    this.usuarioService.setUsuario(usuarioActual.id, datos).subscribe({
      next: () => {
        this.password = '';
        this.confirmarPassword = '';

        this.mensajePassword = 'Tu contraseña se actualizó correctamente.';
        this.guardandoPassword.set(false);
      },
      error: (error) => {
        console.error('Error al cambiar contraseña:', error);

        this.errorPassword =
          error.error?.respuesta?.[0] ??
          'No fue posible cambiar tu contraseña.';

        this.guardandoPassword.set(false);
      }
    });
  }

}
