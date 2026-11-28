import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout.component/main-layout.component';
import { HomeComponent } from './features/home/home.component/home.component';
import { PersonalComponent } from './features/personal/personal.component';
import { AreasComponent } from './features/areas/areas.component';
import { EditorialesComponent } from './features/editoriales/editoriales.component';
import { TiposComponent } from './features/tipos/tipos.component';
import { AutoresComponent } from './features/autores/autores.component';
import { TextosComponent } from './features/textos/textos.component';
import { EjemplaresComponent } from './features/ejemplares/ejemplares.component';
import { PrestamosComponent } from './features/prestamos/prestamos.component';
import { DevolucionesComponent } from './features/devoluciones/devoluciones.component';
import { MenusComponent } from './features/menus/menus';

// 👇 1. CORREGIDO: El archivo se llama admin-guard (con guion), no admin.guard (con punto)
import { AdminGuard } from './guards/admin-guard';

import { AsignarProcesosComponent } from './features/asignar-procesos/asignar-procesos';
import { AsignarRolesComponent } from './features/asignar-roles/asignar-roles';
import { VerEjemplarComponent } from './features/ver-ejemplar/ver-ejemplar';
import { BuscarEjemplaresComponent } from './features/buscar-ejemplares/buscar-ejemplares';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: HomeComponent },
      { path: 'personal', component: PersonalComponent },
      { path: 'areas', component: AreasComponent },
      { path: 'editoriales', component: EditorialesComponent },
      { path: 'tipos', component: TiposComponent },
      { path: 'autores', component: AutoresComponent },
      { path: 'textos', component: TextosComponent },
      { path: 'ejemplares', component: EjemplaresComponent },
      { path: 'prestamos', component: PrestamosComponent },
      { path: 'devoluciones', component: DevolucionesComponent },
      {
        path: 'anular-devoluciones',
        loadComponent: () =>
          import('./features/anular-devoluciones/anular-devoluciones.component').then(
            (m) => m.AnularDevolucionesComponent,
          ),
      },
      {
        path: 'roles',
        loadComponent: () => import('./features/roles/roles').then((m) => m.RolesComponent),
      },
      {
        path: 'menus',
        component: MenusComponent,
      },
      // 👇 2. CORREGIDO: Cerramos bien las llaves del objeto y activamos el Guardián
      {
        path: 'asignar-procesos',
        component: AsignarProcesosComponent,
        canActivate: [AdminGuard],
      },
      { path: 'asignar-roles', component: AsignarRolesComponent, canActivate: [AdminGuard] },
      { path: 'buscar-ejemplares', component: BuscarEjemplaresComponent },
      { path: 'ver-ejemplar/:codinv', component: VerEjemplarComponent },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
