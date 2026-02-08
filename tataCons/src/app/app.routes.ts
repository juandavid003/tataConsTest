import { Routes } from '@angular/router';
import { ProductListComponent } from './features/products/pages/product-list/product-list.component';
import { ProductCreateComponent } from './features/products/pages/product-create/product-create.component';
import { ProductEditComponent } from './features/products/pages/product-edit/product-edit.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full',
  },
  {
    path: 'products',
    component: ProductListComponent,
  },
  {
    path: 'products/create',
    component: ProductCreateComponent,   // 👈 ESTA ES LA QUE FALTA
  },
  {
    path: 'products/edit/:id',
    component: ProductEditComponent,
  },
  {
    path: '**',
    redirectTo: 'products',
  },
];
