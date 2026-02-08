import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ProductEditComponent } from './product-edit.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ProductsService } from '../../../../core/services/products.service';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('ProductEditComponent', () => {
  let component: ProductEditComponent;
  let fixture: ComponentFixture<ProductEditComponent>;
  let productsServiceMock: any;
  let routerMock: any;
  let activatedRouteMock: any;

  const mockProduct = {
    id: 'ABC123',
    name: 'Producto Test',
    description: 'Descripción de prueba',
    logo: 'http://logo.png',
    date_release: '2026-02-07',
    date_revision: '2027-02-07',
  };

  beforeEach(waitForAsync(() => {
    productsServiceMock = {
      getProducts: jasmine.createSpy(),
      updateProduct: jasmine.createSpy(),
    };
    routerMock = {
      navigate: jasmine.createSpy(),
    };
    activatedRouteMock = {
      snapshot: { paramMap: { get: jasmine.createSpy().and.returnValue('ABC123') } },
    };

    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ProductEditComponent],
      providers: [
        { provide: ProductsService, useValue: productsServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
      ],
    }).compileComponents();
  }));

  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(ProductEditComponent);
    component = fixture.componentInstance;

    // Cargar producto por defecto
    productsServiceMock.getProducts.and.returnValue(of({ data: [mockProduct] }));
    component.ngOnInit();
    tick();
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form controls', () => {
    expect(component.form.contains('id')).toBeTruthy();
    expect(component.form.contains('name')).toBeTruthy();
    expect(component.form.contains('description')).toBeTruthy();
    expect(component.form.contains('logo')).toBeTruthy();
    expect(component.form.contains('date_release')).toBeTruthy();
    expect(component.form.contains('date_revision')).toBeTruthy();
  });

  it('should patch form with loaded product', () => {
    expect(component.form.value.name).toBe(mockProduct.name);
    expect(component.loading).toBe(false);
  });

  it('should show error if product not found', fakeAsync(() => {
    productsServiceMock.getProducts.and.returnValue(of({ data: [] }));
    component.ngOnInit();
    tick();
    expect(component.submitError).toBe('Producto no encontrado');
    expect(component.loading).toBe(false);
  }));

  it('should show error if getProducts fails', fakeAsync(() => {
    productsServiceMock.getProducts.and.returnValue(throwError(() => new Error('Error')));
    component.ngOnInit();
    tick();
    expect(component.submitError).toBe('Error al cargar el producto');
    expect(component.loading).toBe(false);
  }));

  it('should call updateProduct on submit when form is valid', fakeAsync(() => {
    productsServiceMock.updateProduct.and.returnValue(of({}));
    component.submit();
    tick();
    expect(productsServiceMock.updateProduct).toHaveBeenCalledWith('ABC123', {
      name: mockProduct.name,
      description: mockProduct.description,
      logo: mockProduct.logo,
      date_release: mockProduct.date_release,
      date_revision: mockProduct.date_revision,
    });
    expect(routerMock.navigate).toHaveBeenCalledWith(['/products']);
    expect(component.loading).toBe(false);
  }));

  it('should show submitError if updateProduct fails', fakeAsync(() => {
    productsServiceMock.updateProduct.and.returnValue(throwError(() => new Error('Error')));
    component.submit();
    tick();
    expect(component.submitError).toBe('Error al actualizar el producto');
    expect(component.loading).toBe(false);
  }));

  it('should mark form as touched if invalid on submit', () => {
    component.form.setValue({
      id: '',
      name: '',
      description: '',
      logo: '',
      date_release: '',
      date_revision: '',
    });
    component.submit();
    expect(component.form.touched).toBeTruthy();
  });

  it('should reset form and disable id field', () => {
    component.reset();
    expect(component.form.getRawValue()).toEqual({
      id: null,
      name: null,
      description: null,
      logo: null,
      date_release: null,
      date_revision: null,
    });
    expect(component.form.controls['id'].disabled).toBeTruthy();
  });
});
