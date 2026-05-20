import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'clientes',
    loadComponent: () =>
      import('./features/clientes/cliente-list/cliente-list.component').then(m => m.ClienteListComponent)
  },
  {
    path: 'clientes/novo',
    loadComponent: () =>
      import('./features/clientes/cliente-form/cliente-form.component').then(m => m.ClienteFormComponent)
  },
  {
    path: 'clientes/:id/editar',
    loadComponent: () =>
      import('./features/clientes/cliente-form/cliente-form.component').then(m => m.ClienteFormComponent)
  },
  {
    path: 'veiculos',
    loadComponent: () =>
      import('./features/veiculos/veiculo-list/veiculo-list.component').then(m => m.VeiculoListComponent)
  },
  {
    path: 'veiculos/novo',
    loadComponent: () =>
      import('./features/veiculos/veiculo-form/veiculo-form.component').then(m => m.VeiculoFormComponent)
  },
  {
    path: 'veiculos/:id/editar',
    loadComponent: () =>
      import('./features/veiculos/veiculo-form/veiculo-form.component').then(m => m.VeiculoFormComponent)
  },
  {
    path: 'ordens-servico',
    loadComponent: () =>
      import('./features/ordens-servico/os-list/os-list.component').then(m => m.OsListComponent)
  },
  {
    path: 'ordens-servico/nova',
    loadComponent: () =>
      import('./features/ordens-servico/os-form/os-form.component').then(m => m.OsFormComponent)
  },
  {
    path: 'ordens-servico/:id/editar',
    loadComponent: () =>
      import('./features/ordens-servico/os-form/os-form.component').then(m => m.OsFormComponent)
  },
  {
    path: 'servicos',
    loadComponent: () =>
      import('./features/servicos/servico-list/servico-list.component').then(m => m.ServicoListComponent)
  },
  {
    path: 'servicos/novo',
    loadComponent: () =>
      import('./features/servicos/servico-form/servico-form.component').then(m => m.ServicoFormComponent)
  },
  {
    path: 'servicos/:id/editar',
    loadComponent: () =>
      import('./features/servicos/servico-form/servico-form.component').then(m => m.ServicoFormComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
