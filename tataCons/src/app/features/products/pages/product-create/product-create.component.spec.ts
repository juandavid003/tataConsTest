import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ProductCreateComponent } from './product-create.component';
import { ProductsService } from '../../../../core/services/products.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('ProductCreateComponent', () => {
  let component: ProductCreateComponent;
  let fixture: ComponentFixture<ProductCreateComponent>;
  let productsServiceMock: any;
  let routerMock: any;

  beforeEach(waitForAsync(() => {
    productsServiceMock = {
      createProduct: jasmine.createSpy('createProduct'),
      verifyId: jasmine.createSpy('verifyId'),
    };

    routerMock = {
      navigate: jasmine.createSpy('navigate'),
    };

    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, ProductCreateComponent],
      providers: [
        { provide: ProductsService, useValue: productsServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with controls', () => {
    expect(component.form.contains('id')).toBeTruthy();
    expect(component.form.contains('name')).toBeTruthy();
    expect(component.form.contains('description')).toBeTruthy();
    expect(component.form.contains('logo')).toBeTruthy();
    expect(component.form.contains('date_release')).toBeTruthy();
    expect(component.form.contains('date_revision')).toBeTruthy();
  });

  it('should mark form as invalid when empty', () => {
    component.form.reset();
    expect(component.form.valid).toBeFalsy();
  });

  it('should validate id field as required', () => {
    const control = component.form.get('id');
    control?.setValue('');
    expect(control?.hasError('required')).toBeTruthy();
  });

  it('should set date_revision 1 year after date_release', fakeAsync(() => {
    const releaseControl = component.form.get('date_release');
    const revisionControl = component.form.get('date_revision');

    releaseControl?.setValue('2026-02-07');
    tick();

    expect(revisionControl?.value).toBe('2027-02-07');
  }));

  it('should call createProduct on submit when form is valid', fakeAsync(() => {
    component.form.setValue({
      id: 'ABC123',
      name: 'Producto Test',
      description: 'Descripción de prueba',
      logo: 'http://logo.png',
      date_release: '2026-02-07',
      date_revision: '2027-02-07',
    });

    productsServiceMock.createProduct.and.returnValue(of({}));
    component.submit();
    tick();

    expect(productsServiceMock.createProduct).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/products']);
    expect(component.loading).toBe(false);
  }));

  it('should set submitError when createProduct fails', fakeAsync(() => {
    component.form.setValue({
      id: 'ABC123',
      name: 'Producto Test',
      description: 'Descripción de prueba',
      logo: 'http://logo.png',
      date_release: '2026-02-07',
      date_revision: '2027-02-07',
    });

    productsServiceMock.createProduct.and.returnValue(
      throwError(() => new Error('Error'))
    );
    component.submit();
    tick();

    expect(component.submitError).toBe('No se pudo crear el producto. Intenta nuevamente.');
    expect(component.loading).toBe(false);
  }));

  it('should reset the form when reset() is called', () => {
    component.form.setValue({
      id: 'ABC123',
      name: 'Producto Test',
      description: 'Descripción de prueba',
      logo: 'http://logo.png',
      date_release: '2026-02-07',
      date_revision: '2027-02-07',
    });
    component.reset();

    // Al resetear un formulario reactive, los valores se vuelven null
    expect(component.form.value).toEqual({
      id: null,
      name: null,
      description: null,
      logo: null,
      date_release: null,
      date_revision: null,
    });
  });

  it('should validate idExistsValidator async', fakeAsync(() => {
    const control = component.form.get('id');
    const validator = component['idExistsValidator']();

    productsServiceMock.verifyId.and.returnValue(of(true));

    
    let result: any;
    const obsOrPromise = validator(control!);
    if ('subscribe' in obsOrPromise) {
    obsOrPromise.subscribe((res: any) => (result = res));
    } else {
    obsOrPromise.then((res: any) => (result = res));
    }
    tick();


  productsServiceMock.verifyId.and.returnValue(of(false));


    if ('subscribe' in obsOrPromise) {
    obsOrPromise.subscribe((res: any) => (result = res));
    } else {
    obsOrPromise.then((res: any) => (result = res));
    }

tick();
expect(result).toBeNull();

  }));
});
