import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { ProductsService } from '../../../../core/services/products.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Product } from '../../../../core/models/product.model';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productsServiceMock: any;
  let routerMock: any;

  const mockProducts: Product[] = [
    { id: '1', name: 'Producto 1', description: 'Desc 1', logo: '', date_release: '', date_revision: '' },
    { id: '2', name: 'Producto 2', description: 'Desc 2', logo: '', date_release: '', date_revision: '' },
    { id: '3', name: 'Otro Producto', description: 'Desc 3', logo: '', date_release: '', date_revision: '' },
  ];

  beforeEach(waitForAsync(() => {
    productsServiceMock = {
      getProducts: jasmine.createSpy('getProducts'),
      deleteProduct: jasmine.createSpy('deleteProduct'),
    };
    routerMock = {
      navigate: jasmine.createSpy('navigate'),
    };

    TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        { provide: ProductsService, useValue: productsServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();
  }));

  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;

    productsServiceMock.getProducts.and.returnValue(of({ data: mockProducts }));
    component.ngOnInit();
    tick();
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    expect(component.products.length).toBe(3);
    expect(component.filtered.length).toBe(3);
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  it('should set error message if load fails', fakeAsync(() => {
    productsServiceMock.getProducts.and.returnValue(throwError(() => new Error('Error')));
    component.ngOnInit();
    tick();
    expect(component.errorMessage).toBe('Error al cargar los productos financieros');
    expect(component.loading).toBe(false);
  }));

  it('should filter products by search', () => {
    component.products = mockProducts;
    component.search = 'otro';
    component.applyFilters();
    expect(component.filtered.length).toBe(1);
    expect(component.filtered[0].name).toBe('Otro Producto');
  });

  it('should limit products by limit', () => {
    component.products = mockProducts;
    component.limit = 2;
    component.applyFilters();
    expect(component.filtered.length).toBe(2);
  });

  it('should navigate to create page', () => {
    component.goToCreate();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/products/create']);
  });

  it('should navigate to edit page', () => {
    component.goToEdit('123');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/products/edit', '123']);
  });

  it('should open delete modal', () => {
    component.openDelete(mockProducts[0]);
    expect(component.showDeleteModal).toBe(true);
    expect(component.productToDelete).toBe(mockProducts[0]);
  });

  it('should cancel delete', () => {
    component.productToDelete = mockProducts[0];
    component.showDeleteModal = true;
    component.cancelDelete();
    expect(component.showDeleteModal).toBe(false);
    expect(component.productToDelete).toBeUndefined();
  });

  it('should delete product and reload', fakeAsync(() => {
    productsServiceMock.deleteProduct.and.returnValue(of({}));
    productsServiceMock.getProducts.and.returnValue(of({ data: mockProducts }));
    component.productToDelete = mockProducts[0];
    component.confirmDelete();
    tick();
    expect(productsServiceMock.deleteProduct).toHaveBeenCalledWith('1');
    expect(component.showDeleteModal).toBe(false);
    expect(component.productToDelete).toBeUndefined();
  }));

  it('should show error if delete fails', fakeAsync(() => {
    productsServiceMock.deleteProduct.and.returnValue(throwError(() => new Error('Error')));
    component.productToDelete = mockProducts[0];
    component.confirmDelete();
    tick();
    expect(component.errorMessage).toBe('Error al eliminar el producto');
    expect(component.showDeleteModal).toBe(false);
  }));

  it('should trackById', () => {
    const result = component.trackById(0, { id: 'abc' } as Product);
    expect(result).toBe('abc');
  });
});
