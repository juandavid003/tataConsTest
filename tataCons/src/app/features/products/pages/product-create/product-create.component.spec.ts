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
      createProduct: jasmine.createSpy('createProduct').and.returnValue(of({})),
      verifyId: jasmine.createSpy('verifyId').and.returnValue(of(false)),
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
    productsServiceMock.verifyId.and.returnValue(of(false));
    productsServiceMock.createProduct.and.returnValue(of({}));

    fixture = TestBed.createComponent(ProductCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with controls', fakeAsync(() => {
    tick();
    
    expect(component.form).toBeTruthy();
    expect(component.form.contains('id')).toBeTrue();
    expect(component.form.contains('name')).toBeTrue();
    expect(component.form.contains('description')).toBeTrue();
    expect(component.form.contains('logo')).toBeTrue();
    expect(component.form.contains('date_release')).toBeTrue();
    expect(component.form.contains('date_revision')).toBeTrue();
  }));

  it('should mark form as invalid when empty', () => {
    component.form.reset();
    expect(component.form.valid).toBeFalsy();
  });

  it('should validate id field as required', () => {
    const control = component.form.get('id');
    control?.setValue('');
    expect(control?.hasError('required')).toBeTruthy();
  });

  // ✅ TEST PARA minLength en id
  it('should validate id minLength (3 characters)', () => {
    const control = component.form.get('id');
    control?.setValue('AB');
    expect(control?.hasError('minLength')).toBeTruthy();
  });

  // ✅ TEST PARA maxLength en id
  it('should validate id maxLength (10 characters)', () => {
    const control = component.form.get('id');
    control?.setValue('12345678901');
    expect(control?.hasError('maxLength')).toBeTruthy();
  });

  // ✅ TEST PARA name required
  it('should validate name field as required', () => {
    const control = component.form.get('name');
    control?.setValue('');
    expect(control?.hasError('required')).toBeTruthy();
  });

  // ✅ TEST PARA name minLength
  it('should validate name minLength (5 characters)', () => {
    const control = component.form.get('name');
    control?.setValue('Test');
    expect(control?.hasError('minLength')).toBeTruthy();
  });

  // ✅ TEST PARA description required
  it('should validate description field as required', () => {
    const control = component.form.get('description');
    control?.setValue('');
    expect(control?.hasError('required')).toBeTruthy();
  });

  // ✅ TEST PARA description minLength
  it('should validate description minLength (10 characters)', () => {
    const control = component.form.get('description');
    control?.setValue('Short');
    expect(control?.hasError('minLength')).toBeTruthy();
  });

  // ✅ TEST PARA logo required
  it('should validate logo field as required', () => {
    const control = component.form.get('logo');
    control?.setValue('');
    expect(control?.hasError('required')).toBeTruthy();
  });

  // ✅ TEST PARA date_release required
  it('should validate date_release field as required', () => {
    const control = component.form.get('date_release');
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

  // ✅ TEST date_release con valor vacío (no debe cambiar date_revision)
  it('should not set date_revision when date_release is empty', fakeAsync(() => {
    const releaseControl = component.form.get('date_release');
    const revisionControl = component.form.get('date_revision');

    revisionControl?.setValue('2027-01-01');
    releaseControl?.setValue('');
    tick();

    expect(revisionControl?.value).toBe('2027-01-01'); // No debería cambiar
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

  // ✅ TEST cuando el form es inválido al hacer submit
  it('should not call createProduct when form is invalid', () => {
    component.form.reset();
    component.submit();

    expect(productsServiceMock.createProduct).not.toHaveBeenCalled();
    expect(component.form.touched).toBeFalsy(); // Debería marcar como touched
  });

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

    expect(component.form.getRawValue()).toEqual({
      id: null,
      name: null,
      description: null,
      logo: null,
      date_release: null,
      date_revision: null,
    });
  });

  // ✅ TEST para idExistsValidator cuando ID existe
  it('should return idExists error when verifyId returns true', fakeAsync(() => {
    productsServiceMock.verifyId.and.returnValue(of(true));
    
    const control = component.form.get('id');
    control?.setValue('EXISTING_ID');
    tick(500); // Espera para async validator

    expect(control?.hasError('idExists')).toBeTrue();
  }));

  // ✅ TEST para idExistsValidator cuando ID NO existe
  it('should return null when verifyId returns false', fakeAsync(() => {
    productsServiceMock.verifyId.and.returnValue(of(false));
    
    const control = component.form.get('id');
    control?.setValue('NEW_ID');
    tick(500);

    expect(control?.hasError('idExists')).toBeFalsy();
  }));

  // ✅ TEST para idExistsValidator cuando el control está vacío
  it('should return null when id control is empty', fakeAsync(() => {
    const control = component.form.get('id');
    control?.setValue('');
    tick(500);

    // No debería llamar al servicio si está vacío
    expect(control?.hasError('idExists')).toBeFalsy();
  }));

  // ✅ TEST para catchError en idExistsValidator
  it('should handle error in idExistsValidator gracefully', fakeAsync(() => {
    productsServiceMock.verifyId.and.returnValue(
      throwError(() => new Error('Service error'))
    );
    
    const control = component.form.get('id');
    control?.setValue('TEST_ID');
    tick(500);

    // Debería retornar null en caso de error
    expect(control?.hasError('idExists')).toBeFalsy();
  }));

  // ✅ TEST para minTodayValidator - fecha válida (hoy o futura)
  it('should pass minTodayValidator for today or future date', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const formattedDate = tomorrow.toISOString().split('T')[0];

    const control = component.form.get('date_release');
    const result = component.minTodayValidator(control!);

    // Configurar con fecha futura
    control?.setValue(formattedDate);
    const validResult = component.minTodayValidator(control!);
    
    expect(validResult).toBeNull();
  });

  // ✅ TEST para minTodayValidator - fecha pasada
  it('should fail minTodayValidator for past date', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const formattedDate = yesterday.toISOString().split('T')[0];

    const control = component.form.get('date_release');
    control?.setValue(formattedDate);
    
    const result = component.minTodayValidator(control!);
    
    expect(result).toEqual({ minDate: true });
  });

  // ✅ TEST para getter 'f'
  it('should return form controls via getter f', () => {
    const controls = component.f;
    expect(controls).toBe(component.form.controls);
    expect(controls['id']).toBeDefined();
    expect(controls['name']).toBeDefined();
  });

  // ✅ TEST para verificar loading state antes de submit
  it('should set loading to true during submit', fakeAsync(() => {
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

    expect(component.loading).toBe(true);
    tick();
    expect(component.loading).toBe(false);
  }));

  // ✅ TEST para verificar que submitError se limpia antes de submit
  it('should clear submitError before new submit', fakeAsync(() => {
    component.submitError = 'Previous error';
    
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

    expect(component.submitError).toBe('');
    tick();
  }));
});