import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BancoService } from '../../../bancos/data-access/banco.service';
import { UsuarioService } from '../../../usuarios/data-access/usuario.service';
import { UsuarioCreateRequest } from '../../../usuarios/models/usuario-create-request.model';
import { Banco } from '../../../bancos/models/banco.model';
import { Usuario } from '../../../usuarios/models/usuario.model';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [RouterLink, ReactiveFormsModule, CommonModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
   private readonly fb = inject(FormBuilder);
  private readonly bancoService = inject(BancoService);
  private readonly usuarioService = inject(UsuarioService);
 
  protected bancos: Banco[] = [];
  protected loadingBancos = false;
  protected saving = false;
 
  protected errorMessage = '';
  protected successMessage = '';
  protected usuarioCreado?: Usuario;
 
  protected form = this.fb.nonNullable.group({
    nombre:          ['', [Validators.required, Validators.minLength(2)]],
    apellidoPaterno: ['', [Validators.required, Validators.minLength(2)]],
    apellidoMaterno: ['', [Validators.required, Validators.minLength(2)]],
    correo:          ['', [Validators.required, Validators.email]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    idBanco:         [0,  [Validators.required, Validators.min(1)]]
  });
 
  ngOnInit(): void {
    this.cargarBancos();
  }
 
  protected cargarBancos(): void {
    this.loadingBancos = true;
    this.errorMessage = '';
 
    this.bancoService.getBancos().subscribe({
      next: (result) => {
        this.loadingBancos = false;
 
        if (result.correct) {
          this.bancos = result.objects ?? [];
          return;
        }
 
        this.errorMessage = result.errorMessage ?? 'No se pudieron cargar los bancos.';
      },
      error: () => {
        this.loadingBancos = false;
        this.errorMessage = 'Error de conexión al consultar bancos.';
      }
    });
  }
 
  protected registrar(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.usuarioCreado = undefined;
 
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
 
    const request: UsuarioCreateRequest = this.form.getRawValue();
    this.saving = true;
 
    this.usuarioService.create(request).subscribe({
      next: (result) => {
        this.saving = false;
 
        if (result.correct && result.object) {
          this.usuarioCreado = result.object;
          this.successMessage = 'Usuario registrado correctamente.';
          this.form.reset({
            nombre: '',
            apellidoPaterno: '',
            apellidoMaterno: '',
            correo: '',
            password: '',
            idBanco: 0
          });
          return;
        }
 
        this.errorMessage = result.errorMessage ?? 'No se pudo registrar el usuario.';
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Error de conexión al registrar usuario.';
      }
    });
  }
 
  protected campoInvalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.dirty || control.touched);
  }

}
