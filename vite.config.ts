import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Чужому сайту не нужны ни куки, ни адрес страницы.
const NO_PERSONAL_HEADERS = { cookie: '', referer: '' }

/*
 * Условия и данные праков лежат на astroedu.ru, а браузер не даёт
 * читать файлы с чужого адреса. Поэтому сайт отдаёт их со своего:
 * на Vercel это правило в vercel.json, здесь — то же самое.
 */
export const proxy = {
  '/statements': {
    target: 'https://astroedu.ru',
    changeOrigin: true,
    rewrite: (path: string) =>
      path.replace(/^\/statements/, '/assets/problems/hq'),
    headers: NO_PERSONAL_HEADERS,
  },
  // Полосы пропускания Gaia для задачи Q25S1 D3.
  '/gaia-passbands.zip': {
    target: 'https://www.cosmos.esa.int',
    changeOrigin: true,
    rewrite: () =>
      '/documents/29201/4226701/GaiaEDR3_passbands_zeropoints.zip/'
      + 'b03ab6ac-8b02-9850-7586-7dd7cdbc84c9',
    headers: NO_PERSONAL_HEADERS,
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
