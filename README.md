# AngularFinalPOS

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.16.

The frontend (Angular 21 + Tailwind CSS 4) of the POS backend `C#_Final_POS`.

## Development server

1. Start the backend with the `http` profile (`http://localhost:5294`): `dotnet run --launch-profile http`
2. Start the frontend: `npm install`, then `npm start`
3. Open `http://localhost:4200/`

The screens are in Khmer. The code, the comments and this file are in English.

`proxy.conf.json` sends `/api` and `/images` to the backend, so CORS is not needed. If the port of the backend changes, change it there.

## Project structure

| Folder (`src/app/`) | What is in it |
| --- | --- |
| `models` | The shapes of the data (interfaces), like the DTOs of the backend |
| `services/api` | Services that call the API, one for each part |
| `services` | Login, cart, toast messages, confirm dialog |
| `views` | The pages (the forms of a page are in its subfolders) |
| `components` | Components that many pages use (modal, receipt, chart...) |
| `layout` | The menu and the change password form |
| `guards` | Protect the pages by login and role |
| `interceptors` | Add the token to every API request |
| `pipes` | Show money in USD and KHR |
| `constants` | The shop name, address and phone number, and the Khmer labels of roles, statuses... |
| `utils` | Money calculations, dates, validation and error messages |

Every component has its own folder: `.ts` (logic) and `.html` (view). Imports from another folder use `@app/...`, for example `import { Product } from '@app/models';`

To change the shop name, address and phone number on the receipt, edit `src/app/constants/shop.config.ts`. To change the colors, edit `src/styles.css`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

> `ng test` cannot find the tests when the folder path contains `( )`, for example `YEAR 2 (SW30)`. Move the project to a path without them first.

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
