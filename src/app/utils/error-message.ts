import { HttpErrorResponse } from '@angular/common/http';

/** The messages of the backend in Khmer. A message that is not here is shown in English. */
const TRANSLATIONS: [RegExp, string][] = [
  [/^Invalid user name or password/, 'ឈ្មោះអ្នកប្រើ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។'],
  [/^This account is not active/, 'គណនីនេះត្រូវបានបិទ។'],
  [/^The current password is not correct/, 'ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវ។'],
  [/^You cannot deactivate your own account/, 'អ្នកមិនអាចបិទគណនី ឬដកសិទ្ធិ Admin របស់ខ្លួនឯងបានទេ។'],
  [/^You cannot delete your own account/, 'អ្នកមិនអាចលុបគណនីខ្លួនឯងបានទេ។'],

  [/^This user name is already used/, 'ឈ្មោះអ្នកប្រើនេះមានគេប្រើរួចហើយ។'],
  [/^This email is already used/, 'អ៊ីមែលនេះមានគេប្រើរួចហើយ។'],
  [/^This category name is already used/, 'ឈ្មោះប្រភេទនេះមានរួចហើយ។'],
  [/^This product name is already used/, 'ឈ្មោះទំនិញនេះមានរួចហើយ។'],
  [/^This barcode is already used/, 'បាកូដនេះមានរួចហើយ។'],

  [/^This user has sales/, 'អ្នកប្រើនេះមានប្រវត្តិលក់ មិនអាចលុបបានទេ។ សូមបិទគណនីជំនួសវិញ។'],
  [/^This category has products/, 'ប្រភេទនេះមានទំនិញ មិនអាចលុបបានទេ។ សូមបិទវាជំនួសវិញ។'],
  [/^This product has sale or stock/, 'ទំនិញនេះមានប្រវត្តិលក់ ឬស្តុក មិនអាចលុបបានទេ។ សូមបិទវាជំនួសវិញ។'],
  [/^This customer has sale/, 'អតិថិជននេះមានប្រវត្តិទិញ មិនអាចលុបបានទេ។ សូមបិទវាជំនួសវិញ។'],
  [/^This supplier has stock/, 'អ្នកផ្គត់ផ្គង់នេះមានប្រវត្តិស្តុក មិនអាចលុបបានទេ។ សូមបិទវាជំនួសវិញ។'],

  [/^This category does not exist/, 'ប្រភេទនេះមិនមាន ឬត្រូវបានបិទ។'],
  [/^This customer does not exist/, 'អតិថិជននេះមិនមាន ឬត្រូវបានបិទ។'],
  [/^This supplier does not exist/, 'អ្នកផ្គត់ផ្គង់នេះមិនមាន ឬត្រូវបានបិទ។'],
  [/^These products do not exist/, 'មានទំនិញដែលមិនមាន ឬត្រូវបានបិទ។ សូមដកវាចេញ។'],
  [/not found\.$/, 'រកមិនឃើញទិន្នន័យនេះទេ។ វាប្រហែលត្រូវបានលុប។'],

  [/^Not enough stock for "(.+)"\. Only (\d+) left/, 'ស្តុក «$1» មិនគ្រប់គ្រាន់ទេ នៅសល់តែ $2។'],
  [/^Cannot delete: some of "(.+)" from/, 'មិនអាចលុបបានទេ៖ «$1» ខ្លះត្រូវបានលក់រួចហើយ។'],
  [/^This sale is already cancelled/, 'វិក្កយបត្រនេះត្រូវបានលុបចោលរួចហើយ។'],
  [/^The discount is bigger/, 'ការបញ្ចុះតម្លៃច្រើនជាងតម្លៃសរុប។'],
  [/^The payment is not enough/, 'ប្រាក់ដែលទទួលមិនទាន់គ្រប់ទេ។'],
  [/^KHQR and Card payments/, 'ការបង់តាម KHQR និងកាត មិនអាចលើសតម្លៃសរុបបានទេ។'],

  [/^The photo must be 2 MB/, 'រូបភាពត្រូវមានទំហំមិនលើស 2 MB។'],
  [/^The photo must be a JPG/, 'រូបភាពត្រូវជាប្រភេទ JPG, PNG ឬ WEBP។'],
  [/^A report can cover/, 'របាយការណ៍អាចមើលបានច្រើនបំផុត 366 ថ្ងៃ។'],
  [/^From must not be after/, 'ថ្ងៃចាប់ផ្តើមត្រូវនៅមុនថ្ងៃបញ្ចប់។'],
];

/** One sentence to show the user, for any error of HttpClient. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'មានបញ្ហាមិនរំពឹងទុក។ សូមព្យាយាមម្តងទៀត។';

  const problem = error.error as { title?: string; errors?: Record<string, string[]> } | null;
  const message = Object.values(problem?.errors ?? {})[0]?.[0] ?? problem?.title;

  // The dev proxy answers 500/504 without a ProblemDetails body when the backend is off
  if (error.status === 0 || (error.status >= 500 && !message))
    return 'មិនអាចភ្ជាប់ទៅ Server បានទេ។ សូមពិនិត្យថា Backend កំពុងដំណើរការ។';
  if (error.status === 403) return 'អ្នកមិនមានសិទ្ធិធ្វើសកម្មភាពនេះទេ។';
  if (error.status === 401 && !message) return 'វគ្គប្រើប្រាស់បានផុតកំណត់។ សូមចូលម្តងទៀត។';
  if (!message) return 'មានបញ្ហាមិនរំពឹងទុក។ សូមព្យាយាមម្តងទៀត។';

  for (const [pattern, khmer] of TRANSLATIONS) {
    const match = pattern.exec(message);
    if (match) return khmer.replace(/\$(\d)/g, (_, i) => match[Number(i)]);
  }
  return message;
}
