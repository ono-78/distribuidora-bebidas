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

