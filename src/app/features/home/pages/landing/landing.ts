import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { filter, Subject, takeUntil } from 'rxjs';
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
export class Landing implements OnInit, OnDestroy {

  session: LoginResponse | null = null;
  cajero: CajeroResponse | null = null;
  inventario: InventarioCajeroResponse[] = [];

  totalPesos = 0;

  cargandoLogin = false;
  cargandoCajero = false;
  errorLogin = '';
  errorCajero = '';

  private readonly authService = inject(AuthService);
  private readonly cajeroService = inject(CajeroService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  form = this.fb.group({
    numeroTarjeta: ['', [Validators.required, Validators.minLength(16), Validators.pattern(/^\d+$/)]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    const sessionGuardada = this.authService.getSession();
    if (sessionGuardada) {
      this.session = sessionGuardada;
      this.cargarCajeroYTotal();
    }
    this.authService.session$.pipe(
      filter(s => s === null),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      if (this.session) {
        this.limpiarEstadoDashboard();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
    this.totalPesos = 0;

    this.cajeroService.obtenerCajerosPorTarjeta(
      this.session.idUsuario,
      this.session.numeroTarjeta
    ).pipe(takeUntil(this.destroy$))
    .subscribe({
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
    this.cajeroService.obtenerInventario(idCajero)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (inventario) => {
        this.inventario = inventario;
        this.totalPesos = inventario.reduce(
          (acc, item) => acc + (item.total ?? 0), 0
        );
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

  private limpiarEstadoDashboard(): void {
    this.session = null;
    this.cajero = null;
    this.inventario = [];
    this.totalPesos = 0;
    this.errorCajero = '';
  }
}