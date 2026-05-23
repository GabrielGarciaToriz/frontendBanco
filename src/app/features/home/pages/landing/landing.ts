import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LoginResponse } from '../../../../core/models/auth.model';
import { CajeroResponse } from '../../../../core/models/cajero.model';
import { InventarioCajeroResponse } from '../../../../core/models/inventario.model';
import { AuthService } from '../../../../core/services/auth.service';
import { CajeroService } from '../../../../core/services/cajero.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, DecimalPipe],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing implements OnInit {

  session: LoginResponse | null = null;
  cajero: CajeroResponse | null = null;
  inventario: InventarioCajeroResponse[] = [];

  totalCentavos = 0;
  totalPesos = 0;

  cargandoLogin = false;
  cargandoCajero = false;

  // CORREGIDO: errores separados por contexto para que un error de cajero
  // no pise un error de login y viceversa.
  errorLogin = '';
  errorCajero = '';

  private readonly authService = inject(AuthService);
  private readonly cajeroService = inject(CajeroService);
  private readonly fb = inject(FormBuilder);

  form = this.fb.group({
    // CORREGIDO: minLength(12) → minLength(16) y se agrega pattern de solo dígitos,
    // consistente con la validación que ya tenía login.ts.
    numeroTarjeta: ['', [Validators.required, Validators.minLength(16), Validators.pattern(/^\d+$/)]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    // Lectura síncrona de localStorage para detectar sesión previa al cargar la página.
    const sessionGuardada = this.authService.getSession();

    if (sessionGuardada) {
      this.session = sessionGuardada;
      this.cargarCajeroYTotal();
    }

    // Suscripción al BehaviorSubject para reaccionar a logout en tiempo real
    // (por ejemplo, si el usuario cierra sesión en otra pestaña).
    this.authService.session$.subscribe(session => {
      if (!session && this.session) {
        // La sesión se perdió externamente: limpiar estado local.
        this.limpiarEstadoDashboard();
      }
    });
  }

  iniciarSesion(): void {
    this.errorLogin = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorLogin = 'Captura tu número de tarjeta y contraseña.';
      return;
    }

    this.cargandoLogin = true;

    this.authService.login({
      numeroTarjeta: this.form.value.numeroTarjeta!,
      password: this.form.value.password!
    }).subscribe({
      next: (session) => {
        // CORREGIDO: se usa el valor devuelto por el observable (ya guardado en
        // localStorage por el tap() del AuthService) en lugar de releer getSession(),
        // evitando cualquier condición de carrera.
        this.session = session;
        this.cargandoLogin = false;
        this.cargarCajeroYTotal();
      },
      error: (err) => {
        this.cargandoLogin = false;
        this.errorLogin = err.message || 'No se pudo iniciar sesión.';
      }
    });
  }

  cargarCajeroYTotal(): void {
    if (!this.session) return;

    this.cargandoCajero = true;
    this.errorCajero = '';
    this.cajero = null;
    this.inventario = [];
    this.totalCentavos = 0;
    this.totalPesos = 0;

    this.cajeroService.obtenerCajerosPorTarjeta(
      this.session.idUsuario,
      this.session.numeroTarjeta
    ).subscribe({
      next: (cajeros) => {
        if (!cajeros.length) {
          this.cargandoCajero = false;
          this.errorCajero = 'No se encontró un cajero para esta tarjeta.';
          return;
        }

        this.cajero = cajeros[0];
        this.cargarInventario(this.cajero.idCajero);
      },
      error: (err) => {
        this.cargandoCajero = false;
        this.errorCajero = err.message || 'No se pudo cargar el cajero.';
      }
    });
  }

  cargarInventario(idCajero: number): void {
    this.cajeroService.obtenerInventario(idCajero).subscribe({
      next: (inventario) => {
        this.inventario = inventario;

        // CORREGIDO: se usa ?? 0 con conversión por + en lugar de Number(x || 0),
        // más robusto cuando totalCentavos llega como string numérico desde el JSON.
        this.totalCentavos = inventario.reduce(
          (acc, item) => acc + (+(item.totalCentavos ?? 0)),
          0
        );
        this.totalPesos = this.totalCentavos / 100;
        this.cargandoCajero = false;
      },
      error: (err) => {
        this.cargandoCajero = false;
        this.errorCajero = err.message || 'No se pudo cargar el inventario.';
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.limpiarEstadoDashboard();
    this.form.reset();
  }

  // CORREGIDO: lógica de limpieza extraída a método privado para no duplicarla
  // entre cerrarSesion() y la suscripción a session$.
  private limpiarEstadoDashboard(): void {
    this.session = null;
    this.cajero = null;
    this.inventario = [];
    this.totalCentavos = 0;
    this.totalPesos = 0;
    this.errorCajero = '';
  }
}