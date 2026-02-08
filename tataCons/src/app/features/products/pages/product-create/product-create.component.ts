import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ProductsService } from '../../../../core/services/products.service';
import { map, catchError, of } from 'rxjs';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],  // 👈 IMPORTANTE
  templateUrl: './product-create.component.html',
  styleUrls: ['./product-create.component.scss'],
})
export class ProductCreateComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  submitError = '';

  constructor(
    private fb: FormBuilder,
    private productsService: ProductsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      id: [
        '',
        [Validators.required, Validators.minLength(3), Validators.maxLength(10)],
        [this.idExistsValidator()],
      ],
      name: [
        '',
        [Validators.required, Validators.minLength(5), Validators.maxLength(100)],
      ],
      description: [
        '',
        [Validators.required, Validators.minLength(10), Validators.maxLength(200)],
      ],
      logo: ['', Validators.required],
      date_release: ['', Validators.required],
      date_revision: [{ value: '', disabled: true }, Validators.required],
    });

    this.form.get('date_release')?.valueChanges.subscribe((value) => {
      if (value) {
        const releaseDate = new Date(value);
        const revisionDate = new Date(releaseDate);
        revisionDate.setFullYear(revisionDate.getFullYear() + 1);

        const formatted = revisionDate.toISOString().split('T')[0];
        this.form.get('date_revision')?.setValue(formatted);
      }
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

    this.productsService.createProduct(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/products']);
      },
      error: () => {
        this.loading = false;
        this.submitError = 'No se pudo crear el producto. Intenta nuevamente.';
      },
    });
  }

  reset(): void {
    this.form.reset();
  }

  // Async validator: verifica si el ID existe
  private idExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) return of(null);

      return this.productsService.verifyId(control.value).pipe(
        map((exists) => (exists ? { idExists: true } : null)),
        catchError(() => of(null))
      );
    };
  }

  minTodayValidator(control: AbstractControl): ValidationErrors | null {
    const value = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return value >= today ? null : { minDate: true };
  }

  get f() {
    return this.form.controls;
  }
}
