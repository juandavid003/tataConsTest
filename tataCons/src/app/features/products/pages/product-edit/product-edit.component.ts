import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '../../../../core/services/products.service';
import { Product } from '../../../../core/models/product.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-edit.component.html',
  styleUrls: ['./product-edit.component.scss'],
})

export class ProductEditComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  submitError = '';
  productId!: string;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private productsService: ProductsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id')!;
    this.buildForm();
    this.loadProduct();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      id: [{ value: '', disabled: true }],
      name: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
      logo: ['', Validators.required],
      date_release: ['', Validators.required],
      date_revision: ['', Validators.required],
    });
  }

  loadProduct(): void {
    this.loading = true;

    this.productsService.getProducts().subscribe({
      next: (res) => {
        const product = res.data.find(p => p.id === this.productId);
        if (!product) {
          this.submitError = 'Producto no encontrado';
          this.loading = false;
          return;
        }

        this.form.patchValue(product);
        this.loading = false;
      },
      error: () => {
        this.submitError = 'Error al cargar el producto';
        this.loading = false;
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.submitError = '';

    const payload = this.form.getRawValue();
    delete payload.id;

    this.productsService.updateProduct(this.productId, payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/products']);
      },
      error: () => {
        this.loading = false;
        this.submitError = 'Error al actualizar el producto';
      },
    });
  }

  get f() {
    return this.form.controls;
  }

  reset(): void {
  this.form.reset();
  this.form.controls['id'].disable();
}

}
