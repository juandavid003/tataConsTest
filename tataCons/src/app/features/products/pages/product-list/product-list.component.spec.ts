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

  // ✅ TEST filtro por búsqueda con texto en minúsculas
  it('should filter products by search', () => {
    component.products = mockProducts;
    component.search = 'otro';
    component.applyFilters();
    expect(component.filtered.length).toBe(1);
    expect(component.filtered[0].name).toBe('Otro Producto');
  });

  // ✅ TEST filtro por búsqueda con texto en mayúsculas
  it('should filter products by search case-insensitive', () => {
    component.products = mockProducts;
    component.search = 'PRODUCTO 1';
    component.applyFilters();
    expect(component.filtered.length).toBe(1);
    expect(component.filtered[0].name).toBe('Producto 1');
  });

  // ✅ TEST filtro con espacios
  it('should filter products trimming whitespace', () => {
    component.products = mockProducts;
    component.search = '  otro  ';
    component.applyFilters();
    expect(component.filtered.length).toBe(1);
  });

  // ✅ TEST sin resultados
  it('should return empty array when no products match search', () => {
    component.products = mockProducts;
    component.search = 'No existe';
    component.applyFilters();
    expect(component.filtered.length).toBe(0);
  });

  it('should limit products by limit', () => {
    component.products = mockProducts;
    component.limit = 2;
    component.applyFilters();
    expect(component.filtered.length).toBe(2);
  });

  // ✅ TEST con límite mayor que productos disponibles
  it('should show all products when limit is greater than products length', () => {
    component.products = mockProducts;
    component.limit = 100;
    component.applyFilters();
    expect(component.filtered.length).toBe(3);
  });

  // ✅ TEST onSearchChange
  it('should update search and apply filters on search change', () => {
    spyOn(component, 'applyFilters');
    component.onSearchChange('test');
    expect(component.search).toBe('test');
    expect(component.applyFilters).toHaveBeenCalled();
  });

  // ✅ TEST onLimitChange
  it('should update limit and apply filters on limit change', () => {
    spyOn(component, 'applyFilters');
    component.onLimitChange(15);
    expect(component.limit).toBe(15);
    expect(component.applyFilters).toHaveBeenCalled();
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

  // ✅ TEST confirmDelete sin productToDelete
  it('should not delete when productToDelete is undefined', () => {
    component.productToDelete = undefined;
    component.confirmDelete();
    expect(productsServiceMock.deleteProduct).not.toHaveBeenCalled();
  });

  it('should show error if delete fails', fakeAsync(() => {
    productsServiceMock.deleteProduct.and.returnValue(throwError(() => new Error('Error')));
    component.productToDelete = mockProducts[0];
    component.confirmDelete();
    tick();
    expect(component.errorMessage).toBe('Error al eliminar el producto');
    expect(component.showDeleteModal).toBe(false);
  }));

  // ✅ TEST loading state durante loadProducts
  it('should set loading state during loadProducts', fakeAsync(() => {
    component.loading = false;
    component.loadProducts();
    
    expect(component.loading).toBe(true);
    tick();
    expect(component.loading).toBe(false);
  }));

  // ✅ TEST que errorMessage se limpia antes de loadProducts
  it('should clear errorMessage before loading products', () => {
    component.errorMessage = 'Previous error';
    component.loadProducts();
    
    expect(component.errorMessage).toBe('');
  });

  // ✅ TEST applyFilters se llama después de loadProducts
  it('should apply filters after loading products', fakeAsync(() => {
    spyOn(component, 'applyFilters');
    component.loadProducts();
    tick();
    
    expect(component.applyFilters).toHaveBeenCalled();
  }));

  it('should trackById', () => {
    const result = component.trackById(0, { id: 'abc' } as Product);
    expect(result).toBe('abc');
  });

  // ✅ TEST valores iniciales
  it('should have correct initial values', () => {
    const newComponent = new ProductListComponent(productsServiceMock, routerMock);
    
    expect(newComponent.products).toEqual([]);
    expect(newComponent.filtered).toEqual([]);
    expect(newComponent.search).toBe('');
    expect(newComponent.limit).toBe(10);
    expect(newComponent.loading).toBe(false);
    expect(newComponent.errorMessage).toBe('');
    expect(newComponent.showDeleteModal).toBe(false);
  });

  // ✅ TEST filtro combinado (search + limit)
  it('should apply both search and limit filters together', () => {
    const manyProducts: Product[] = [
      { id: '1', name: 'Test Product 1', description: 'Desc', logo: '', date_release: '', date_revision: '' },
      { id: '2', name: 'Test Product 2', description: 'Desc', logo: '', date_release: '', date_revision: '' },
      { id: '3', name: 'Test Product 3', description: 'Desc', logo: '', date_release: '', date_revision: '' },
      { id: '4', name: 'Other Product', description: 'Desc', logo: '', date_release: '', date_revision: '' },
    ];
    
    component.products = manyProducts;
    component.search = 'test';
    component.limit = 2;
    component.applyFilters();
    
    expect(component.filtered.length).toBe(2);
    expect(component.filtered.every(p => p.name.toLowerCase().includes('test'))).toBeTrue();
  });

  // ✅ TEST que se llama loadProducts después de confirmDelete exitoso
  it('should call loadProducts after successful delete', fakeAsync(() => {
    spyOn(component, 'loadProducts');
    productsServiceMock.deleteProduct.and.returnValue(of({}));
    
    component.productToDelete = mockProducts[0];
    component.confirmDelete();
    tick();
    
    expect(component.loadProducts).toHaveBeenCalled();
  }));
});