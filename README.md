# Trenzas Glamour 💇🏽‍♀️✨

Sistema de gestión integral para salones de belleza y peluquería, especializado en trenzas y estilismo. Esta plataforma permite la gestión de citas, servicios, personal y estadísticas en tiempo real.

## 🚀 Tecnologías

- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Base de Datos & Auth**: [Supabase](https://supabase.com/)
- **Estilos**: [Tailwind CSS](https://tailwindcss.com/)
- **Componentes**: [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)
- **Validación**: [Zod](https://zod.dev/) & [React Hook Form](https://react-hook-form.com/)
- **Notificaciones**: [Sonner](https://sonner.stevenly.me/)

## ✨ Características Principales

### 👤 Área de Clientes
- **Catálogo de Servicios**: Visualización detallada de servicios disponibles con precios y duración.
- **Reserva Online**: Sistema intuitivo para agendar citas seleccionando fecha, hora y profesional.
- **Autenticación**: Registro e inicio de sesión seguro.

### 👩‍💼 Panel de Empleadas
- **Dashboard Personal**: Visualización de citas del día y próximas tareas.
- **Gestión de Citas**: Cambio de estados (Pendiente, Confirmada, Completada, Cancelada) y filtros avanzados.
- **Perfil Profesional**: Gestión de especialidades y horarios individuales.

### 🛠️ Panel de Administración (SuperAdmin)
- **Estadísticas en Tiempo Real**: Resumen de ingresos, citas totales y "No-shows".
- **Gestión de Personal**: Control total sobre el equipo, altas, bajas y asignación de servicios.
- **Configuración de Negocio**: Gestión de horarios de apertura del salón y catálogo de servicios.
- **Calendario Avanzado**: Vistas por semana y mes con filtros por estado de cita.

## 🛠️ Configuración Local

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/josebdo/trenzas_glamour.git
   cd trenzas_glamour
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Variables de Entorno**:
   Crea un archivo `.env.local` en la raíz con las siguientes variables de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anon_de_supabase
   SUPABASE_SERVICE_ROLE_KEY=tu_clave_service_role
   ```

4. **Ejecutar en desarrollo**:
   ```bash
   npm run dev
   ```

## 📄 Licencia

Este proyecto es privado. Todos los derechos reservados.
