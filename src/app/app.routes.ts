import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./features/home/pages/landing/landing').then(m => m.Landing)
    },
    {
        path: 'registro',
        loadComponent: () =>
            import('./features/auth/pages/register/register').then(m => m.Register)
    },
    {
        path: '**',
        redirectTo: ''
    }
];
