import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ProductEditComponent } from './product-edit.component';
import { ProductsService } from '../../../../core/services/products.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';

describe('ProductEditComponent', () => {
  let component: ProductEditComponent;
  let fixture: ComponentFixture<ProductEditComponent>;
  let productsServiceMock: any;
  let routerMock: any;

  beforeEach(waitForAsync(() => {
    productsServiceMock = {
      getProducts: jasmine.createSpy('getProducts').and.returnValue(
        of({
          data: [
            {
              id: '1',
              name: 'Producto Test',
              description: 'Descripción válida larga',
              logo: 'logo.png',
              date_release: '2026-01-01',
              date_revision: '2027-01-01',
            },
          ],
        })
      ),
      updateProduct: jasmine.createSpy('updateProduct').and.returnValue(of({})),
    };

    routerMock = { navigate: jasmine.createSpy('navigate') };

    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ProductEditComponent],
      providers: [
        { provide: ProductsService, useValue: productsServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: () => '1' },
            },
          },
        },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and initialize form', () => {
    expect(component).toBeTruthy();
    expect(component.form).toBeTruthy();
    expect(component.form.contains('name')).toBeTrue();
  });

  it('should have all form controls', () => {
    ['id', 'name', 'description', 'logo', 'date_release', 'date_revision'].forEach(field => {
      expect(component.form.contains(field)).toBeTrue();
    });
  });

  it('should have id field disabled', () => {
    const idControl = component.form.get('id');
    expect(idControl?.disabled).toBeTrue();
  });

  it('should validate name as required', () => {
    const control = component.form.get('name');
    control?.setValue('');
    control?.markAsTouched();
    expect(control?.hasError('required')).toBeTrue();
  });

  it('should validate name minlength', () => {
    const control = component.form.get('name');
    control?.setValue('Test');
    control?.markAsTouched();
    expect(control?.hasError('minlength')).toBeTrue();
  });

  it('should validate name maxlength', () => {
    const control = component.form.get('name');
    control?.setValue('a'.repeat(101));
    control?.markAsTouched();
    expect(control?.hasError('maxlength')).toBeTrue();
  });

  it('should validate description as required', () => {
    const control = component.form.get('description');
    control?.setValue('');
    control?.markAsTouched();
    expect(control?.hasError('required')).toBeTrue();
  });

  it('should validate description minlength', () => {
    const control = component.form.get('description');
    control?.setValue('Short');
    control?.markAsTouched();
    expect(control?.hasError('minlength')).toBeTrue();
  });

  it('should validate description maxlength', () => {
    const control = component.form.get('description');
    control?.setValue('a'.repeat(201));
    control?.markAsTouched();
    expect(control?.hasError('maxlength')).toBeTrue();
  });

  it('should validate logo as required', () => {
    const control = component.form.get('logo');
    control?.setValue('');
    control?.markAsTouched();
    expect(control?.hasError('required')).toBeTrue();
  });

  it('should load product successfully', fakeAsync(() => {
    component.loadProduct();
    tick();

    expect(component.form.get('name')?.value).toBe('Producto Test');
    expect(component.form.get('description')?.value).toBe('Descripción válida larga');
    expect(component.loading).toBeFalse();
  }));

  it('should set error when product not found', fakeAsync(() => {
    productsServiceMock.getProducts.and.returnValue(of({ data: [] }));

    component.loadProduct();
    tick();

    expect(component.submitError).toBe('Producto no encontrado');
    expect(component.loading).toBeFalse();
  }));

  it('should set error when product load fails', fakeAsync(() => {
    productsServiceMock.getProducts.and.returnValue(throwError(() => new Error()));

    component.loadProduct();
    tick();

    expect(component.submitError).toBe('Error al cargar el producto');
  }));

  it('should submit and navigate on success', fakeAsync(() => {
    component.form.enable();
    component.form.patchValue({
      name: 'Updated Product',
      description: 'Updated description here',
      logo: 'updated-logo.png',
      date_release: '2026-02-01',
      date_revision: '2027-02-01',
    });

    component.submit();
    tick();

    expect(productsServiceMock.updateProduct).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/products']);
    expect(component.loading).toBeFalse();
  }));

  it('should not submit when form is invalid', () => {
    component.form.reset();
    component.submit();
    expect(productsServiceMock.updateProduct).not.toHaveBeenCalled();
  });

  it('should reset form and disable id field', () => {
    component.form.enable();
    component.form.patchValue({ id: '1', name: 'Test' });

    component.reset();

    expect(component.form.get('name')?.value).toBeNull();
    expect(component.form.get('id')?.disabled).toBeTrue();
  });

  it('should return form controls via getter f', () => {
    expect(component.f).toBe(component.form.controls);
  });

  it('should set productId from route params', () => {
    expect(component.productId).toBe('1');
  });
});
