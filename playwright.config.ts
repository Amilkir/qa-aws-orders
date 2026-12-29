import { defineConfig } from '@playwright/test';

// En el paso de despliegue bastará con definir BASE_URL con la URL de AWS
// para correr las mismas pruebas contra la nube.
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL },
  // Si no hay BASE_URL, Playwright levanta la API local automáticamente.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm start',
        url: 'http://localhost:3000/health',
        reuseExistingServer: true,
      },
});
