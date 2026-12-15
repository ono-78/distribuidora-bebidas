# Distribuidora de Bebidas (Full-Stack NestJS + React + MySQL / XAMPP)

Sistema integral para una distribuidora de bebidas (categorías **Energizantes**, **Refrescantes** y **Alcohólicas**, precios en **Bs.**, carrito de compras, checkout QR / Transferencia Bancaria, control de acceso, reportes PDF, gráficos estadísticos, Docker, Kubernetes y Asistente Inteligente).

---

## Arquitectura del Proyecto

```text
.
├── backend/                 # API REST NestJS + TypeORM + Swagger + PDFKit + JWT
├── frontend/                # SPA React 18 + Vite + TypeScript + Tailwind + Recharts
├── database/
│   └── init.sql             # Script completo MySQL/MariaDB compatible con XAMPP
├── scripts/
│   └── notify-telegram.mjs  # Envío de URLs GitHub y Despliegue a Telegram
├── k8s/                     # Manifiestos Kubernetes (Deployment, Service, ConfigMap, Secret, Ingress)
├── docker-compose.yml       # MariaDB 10.4 + Backend NestJS + Frontend Nginx
├── render.yaml              # Blueprint de despliegue gratuito en Render
└── vercel.json              # Configuración SPA para Vercel
```

---

## 1. Configuración de Base de Datos con XAMPP (MySQL / MariaDB)

1. Abre **XAMPP Control Panel** e inicia **Apache** y **MySQL**.
2. Carga el script `database/init.sql` usando cualquiera de estas dos opciones:
   - **Opción A (phpMyAdmin):** entra a `http://localhost/phpmyadmin`, ve a la pestaña **Importar** y selecciona `database/init.sql`.
   - **Opción B (Consola PowerShell):**
     ```powershell
     & "C:\xampp\mysql\bin\mysql.exe" -u root -e "source C:/Users/USUARIO/Desktop/Distribuidora bebidas/database/init.sql"
     ```
3. Verifica que se creó la base de datos `distribuidora_bebidas` con las tablas:
   `roles`, `users`, `products`, `orders`, `order_items`, `access_logs` y `password_reset_tokens`.

### Credenciales iniciales de prueba
| Rol | Email | Contraseña |
|---|---|---|
| Admin | `admin@bebidas.bo` | `Admin123!` |
| Operador | `operador@bebidas.bo` | `Operador123!` |
| Cliente | `cliente@bebidas.bo` | `Cliente123!` |

---

## 2. Ejecución en Local

### Backend (NestJS)
```powershell
cd backend
copy .env.example .env   # (Ya viene preconfigurado para XAMPP en .env)
npm install
npm run start:dev
```
- API base: `http://localhost:3000/api`
- Swagger Docs: `http://localhost:3000/api/docs`
- Healthcheck: `http://localhost:3000/api/health`

### Frontend (React + Vite)
```powershell
cd frontend
copy .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev
```
- Aplicación Web: `http://localhost:5173`

---

## 3. Cobertura de los Requisitos (1 al 20)

1. **Objetivo definido:** Gestión integral de catálogo de bebidas por categorías, carrito, ventas, control de acceso y reportes.
2. **Menú de navegación:** Barra superior adaptable con menú hamburguesa para móvil (`Navbar.tsx`).
3. **CRUD con eliminación lógica:** `/admin/productos` marca `deleted_at` y `activo = 0` en MySQL sin borrar el registro físico, permitiendo filtrar y restaurar.
4. **Frontend en React:** React 18 + Vite + TypeScript + Tailwind CSS.
5. **Backend en NestJS:** Módulos (`auth`, `users`, `products`, `orders`, `access-logs`, `reports`, `notifications`, `assistant`), DTOs, Guards y Decoradores.
6. **Validaciones:** Validaciones en cliente y en NestJS mediante `class-validator` / `ValidationPipe`.
7. **Reportes en PDF:** Descarga en `/dashboard` y `/admin/accesos` (`/api/reports/catalog/pdf`, `/api/reports/orders/pdf`, `/api/reports/access-logs/pdf`).
8. **Gráficos estadísticos:** Dashboard interactivo con Recharts (stock/precio por categoría, ventas por categoría, ingresos vs salidas).
9. **Registro con evaluación de contraseña y encriptación:** Medidor en tiempo real (`Débil`, `Intermedio`, `Fuerte`) y encriptación con `bcryptjs` (cost=10).
10. **Autenticación, roles y CAPTCHA:** JWT + `RolesGuard` (`admin`, `operador`, `cliente`) + CAPTCHA SVG en `/api/auth/captcha`.
11. **Bloqueo tras 3 intentos fallidos:** Bloqueo temporal automático en MySQL (`locked_until`, HTTP `423`) con temporizador regresivo en la UI.
12. **Recuperación de contraseña:** Flujo completo en `/recuperar-password` (`/api/auth/forgot-password` + `/api/auth/reset-password`).
13. **Log de acceso (ingreso y salida):** Registra `usuario`, `ip`, `evento` (`ingreso`/`salida`), `browser` y `fecha_hora` en la tabla `access_logs` de MySQL.
14. **Soporte móvil:** Diseño responsive en todas las vistas.
15. **Documentación API:** Swagger UI en `http://localhost:3000/api/docs`.
16. **GitHub + Telegram:** Configura `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` y `GITHUB_REPO_URL` en `backend/.env`, luego usa `/admin/integraciones` o ejecuta `node scripts/notify-telegram.mjs`.
17. **Despliegue gratuito + Telegram:** Incluye `render.yaml`, `vercel.json` y `frontend/public/_redirects`; añade `DEPLOY_PUBLIC_URL` y envía ambos enlaces al Inbox de Telegram.
18. **Docker:**
    ```powershell
    docker compose up --build
    ```
    Frontend en `http://localhost:8080`, Backend en `http://localhost:3000/api`.
19. **Kubernetes:**
    ```powershell
    kubectl apply -f k8s/
    ```
20. **Agente Inteligente (Opcional):** Widget flotante de chat conectado a `/api/assistant/chat` con recomendaciones reales de bebidas del catálogo en MySQL (y soporte opcional de `GEMINI_API_KEY`).
