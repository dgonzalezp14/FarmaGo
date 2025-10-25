import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { HomeComponent } from './features/home/home.component';
import { Dashboard } from './features/dashboard/dashboard';
import {RegisterComponent} from './features/auth/register/register.component'; 
import { MenuComponent } from './features/menus/menu.component';
import { CarritoComponent } from './features/carrito/carrito.component';
import { PedidosComponent } from './features/pedidos/pedidos.component';
import { MasVendidosPageComponent } from './features/masvendidos/masvendidos.component';
import { BusquedaComponent } from './features/busqueda/busqueda.component';
import { PerfilComponent } from './features/perfil/perfil.component';
import { DireccionComponent } from './features/direccion/direccion.component';
import { PagosComponent } from './features/pagos/pagos.component';
import { FacturasComponent } from './features/facturas/factura.component';

export const routes: Routes = [
    {path: '', component: HomeComponent },
   {path: 'login', component: LoginComponent },
   {path: 'register', component: RegisterComponent},
   {path: 'dashboard', component: Dashboard},
   {path: 'menu/:id', component: MenuComponent},
   {path: 'carrito/ver', component: CarritoComponent},
   {path: 'pedidos', component: PedidosComponent},
   {path: 'menus/todo', component: MenuComponent},
   {path: 'menus/mas-vendidos', component: MasVendidosPageComponent},
   {path: 'menus/busqueda/:id', component: BusquedaComponent},
   {path: 'perfil', component: PerfilComponent},
   {path: 'perfil/direccion', component: DireccionComponent},
   {path: 'pagos', component: PagosComponent},
   {path: 'facturas', component: FacturasComponent},
   {path: '**', redirectTo: '' },
    
];
