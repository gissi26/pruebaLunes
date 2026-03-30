# Backend pruebaLunes

## Descripción
API REST construida con Express y TypeScript para el proyecto pruebaLunes.

## Endpoints Disponibles

### Autenticación
- `POST /api/login` - Iniciar sesión
  - Body: `{ "username": "admin", "password": "admin123" }`
  - Respuesta: `{ "success": true, "token": "..." }`

### Productos (públicos)
- `GET /api/products` - Listar todos los productos
- `GET /api/products/:id` - Obtener producto por ID
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto

### Ventas (requieren autenticación)
- `GET /api/sales` - Listar todas las ventas
- `GET /api/sales/:id` - Obtener venta por ID
- `POST /api/sales` - Crear venta

## Instalación y Uso