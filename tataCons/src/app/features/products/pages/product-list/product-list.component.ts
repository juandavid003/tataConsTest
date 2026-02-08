import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ProductsService } from '../../../../core/services/products.service';
import { Product } from '../../../../core/models/product.model';
import { Router } from '@angular/router';

// 👉 IMPORTA tus componentes hijos
import { ProductMenuComponent } from '../../../products/components/product-menu/product-menu.component';
import { ModalConfirmComponent } from '../../../../shared/components/modal-confirm/modal-confirm.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ProductMenuComponent,
    ModalConfirmComponent
  ],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filtered: Product[] = [];

  search = '';
  limit = 10;
  loading = false;
  errorMessage = '';

  productToDelete?: Product;
  showDeleteModal = false;

  constructor(
    private productsService: ProductsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productsService.getProducts().subscribe({
      next: (res) => {
        this.products = res.data;
        this.applyFilters();
        this.loading = false;
        console.log(this.products)
      },
      error: () => {
        this.errorMessage = 'Error al cargar los productos financieros';
        this.loading = false;
      },
    });
  }

  applyFilters(): void {
    const term = this.search.toLowerCase().trim();

    this.filtered = this.products
      .filter((p) => p.name.toLowerCase().includes(term))
      .slice(0, this.limit);
  }

  onSearchChange(value: string): void {
    this.search = value;
    this.applyFilters();
  }

  onLimitChange(value: number): void {
    this.limit = Number(value);
    this.applyFilters();
  }

  goToCreate(): void {
  this.router.navigate(['/products/create']);
}

  goToEdit(id: string): void {
    this.router.navigate(['/products/edit', id]);
  }

  openDelete(product: Product): void {
    this.productToDelete = product;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.productToDelete = undefined;
  }

  confirmDelete(): void {
    if (!this.productToDelete) return;

    this.productsService.deleteProduct(this.productToDelete.id).subscribe({
      next: () => {
        this.showDeleteModal = false;
        this.productToDelete = undefined;
        this.loadProducts();
      },
      error: () => {
        this.errorMessage = 'Error al eliminar el producto';
        this.showDeleteModal = false;
      },
    });
  }

  trackById(index: number, item: Product) {
    return item.id;
  }
}
