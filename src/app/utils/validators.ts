import { AbstractControl, ValidationErrors } from '@angular/forms';

/** The same as PhoneNumber.Pattern in the backend. */
export const TEL_PATTERN = '\\+?[0-9 ]{8,19}';

/** The same as the barcode rule in ProductRequest of the backend. */
export const BARCODE_PATTERN = '[0-9A-Za-z\\-]*';

/** Like Validators.required, but a name of only spaces is also empty. */
export function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}
