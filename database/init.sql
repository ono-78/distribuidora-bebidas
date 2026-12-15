-- ============================================================================
-- Distribuidora de Bebidas - Esquema MySQL / MariaDB (XAMPP)
-- Compatible con MariaDB 10.4+ (XAMPP) y MySQL 8+
-- ============================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS distribuidora_bebidas
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE distribuidora_bebidas;

CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  password_strength ENUM('debil', 'intermedio', 'fuerte') NOT NULL DEFAULT 'intermedio',
  role_id INT NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  en_linea TINYINT(1) NOT NULL DEFAULT 0,
  ultimo_ingreso DATETIME NULL,
  ultima_salida DATETIME NULL,
  failed_login_attempts INT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 50,
  image VARCHAR(500) NOT NULL,
  category ENUM('energizantes', 'refrescantes', 'alcoholicas') NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  deleted_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(150) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  payment_method ENUM('qr', 'bank') NOT NULL,
  status ENUM('pendiente', 'pagado', 'entregado', 'cancelado') NOT NULL DEFAULT 'pagado',
  total DECIMAL(10, 2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(150) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS access_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  usuario VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL DEFAULT '',
  rol VARCHAR(50) NOT NULL DEFAULT 'cliente',
  ip VARCHAR(64) NOT NULL,
  evento ENUM('ingreso', 'salida') NOT NULL,
  detalle VARCHAR(255) NOT NULL DEFAULT '',
  browser VARCHAR(120) NOT NULL,
  user_agent VARCHAR(500) NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_access_logs_fecha_hora (fecha_hora),
  INDEX idx_access_logs_fecha (fecha),
  INDEX idx_access_logs_evento (evento),
  INDEX idx_access_logs_email (email),
  CONSTRAINT fk_access_logs_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  code VARCHAR(10) NOT NULL,
  token VARCHAR(128) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reset_tokens_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Semilla inicial (Idempotente)
-- ============================================================================

INSERT IGNORE INTO roles (id, name, description) VALUES
  (1, 'admin', 'Administrador con acceso total a inventario, reportes y logs'),
  (2, 'operador', 'Operador de distribuidora con gestión de pedidos y reportes'),
  (3, 'cliente', 'Cliente mayorista/minorista que realiza compras en línea');

-- Claves iniciales encriptadas con bcryptjs (cost=10):
-- admin@bebidas.bo    -> Admin123!
-- operador@bebidas.bo -> Operador123!
-- cliente@bebidas.bo  -> Cliente123!
INSERT IGNORE INTO users (id, nombre, email, telefono, password_hash, password_strength, role_id, activo) VALUES
  (1, 'Administrador General', 'admin@bebidas.bo', '+591 70000001', '$2a$10$OY03EO33lHoT4LYy9NKqhO9HB4IktHC1i2pHhIxsw71JRbibUMfYy', 'fuerte', 1, 1),
  (2, 'Operador Logístico', 'operador@bebidas.bo', '+591 70000002', '$2a$10$JBql0nq5ZXZNqNp2hVYI5u86fE9S8DqWM6pnaOsVTktr.y9YawO8u', 'fuerte', 2, 1),
  (3, 'Cliente Demo', 'cliente@bebidas.bo', '+591 70000003', '$2a$10$gMJz9INFm08JQMJ2ZZA32ezbRlr7PCkaVMZVEJ1KXvnr5t./eHRSm', 'fuerte', 3, 1);

INSERT IGNORE INTO products (id, slug, name, description, price, stock, image, category, activo) VALUES
  (1, 'monster', 'Monster', 'Pack distribuidora Monster Energy de alto rendimiento con taurina y vitaminas B.', 250.00, 80, 'https://api.builder.io/api/v1/image/assets/TEMP/b5e70d0f18ce4d90488833332be609322b63fb28?width=664', 'energizantes', 1),
  (2, 'redbull', 'Red Bull', 'Pack Red Bull Energy Drink ideal para comercios, oficinas y eventos.', 205.00, 95, 'https://api.builder.io/api/v1/image/assets/TEMP/f02ba24396745cf94efd346f201af00e0631f50d?width=466', 'energizantes', 1),
  (3, 'volt', 'Volt', 'Bebida energizante Volt presentación distribuidora con sabor intenso.', 170.00, 110, 'https://api.builder.io/api/v1/image/assets/TEMP/6405ec4bb8b325ccd3d64a6554c3a769178d174b?width=360', 'energizantes', 1),
  (4, 'trimalta', 'Trimalta', 'Bebida nutritiva y energizante natural sin alcohol a base de malta.', 60.00, 140, 'https://api.builder.io/api/v1/image/assets/TEMP/61cadd8e6b723c12db2711ef448ec550b9a186ec?width=466', 'energizantes', 1),
  (5, 'powerade', 'Power Ade', 'Bebida isotónica hidratante Powerade para reposición de electrolitos.', 121.00, 100, 'https://api.builder.io/api/v1/image/assets/TEMP/7c018dd407031c27ffd26059558ca31375a005de?width=334', 'energizantes', 1),
  (6, 'black', 'Black', 'Energizante Black de alta concentración para jornadas exigentes.', 102.00, 75, 'https://api.builder.io/api/v1/image/assets/TEMP/c225769b0bd2a80cf921f4d2a923c65186fa3352?width=426', 'energizantes', 1),
  (7, 'ciclon', 'Ciclon', 'Energizante clásico Ciclón en formato económico para distribución rápida.', 39.00, 160, 'https://api.builder.io/api/v1/image/assets/TEMP/67e2d488fe33ae2c31c8e673b2b6e245c5ad3713?width=396', 'energizantes', 1),
  (8, 'amper', 'Amper', 'Bebida energizante Amper con fórmula refrescante de larga duración.', 115.00, 90, 'https://api.builder.io/api/v1/image/assets/TEMP/302dfdd409b7e50bdff4284b791865ec02e4c153?width=356', 'energizantes', 1),

  (9, 'coca', 'Coca Cola', 'Paquete de Coca-Cola original sabor clásico para consumo familiar y eventos.', 65.00, 180, 'https://api.builder.io/api/v1/image/assets/TEMP/4ae88a2198103f8e55c9eba9e8c779abfaeca285?width=388', 'refrescantes', 1),
  (10, 'fanta', 'Fanta', 'Refresco burbujeante sabor naranja en presentación distribuidora.', 65.00, 150, 'https://api.builder.io/api/v1/image/assets/TEMP/4e2ca3e2dcb52d6df29f05a7ebe86f97391495d4?width=327', 'refrescantes', 1),
  (11, 'sprite', 'Sprite', 'Gaseosa lima-limón refrescante sin cafeína.', 65.00, 145, 'https://api.builder.io/api/v1/image/assets/TEMP/fa1f0ed457d4f240178422abb9fc8d54d9ffe22b?width=331', 'refrescantes', 1),
  (12, 'pepsi2l', 'Pepsi 2L', 'Paquete familiar Pepsi 2 Litros ideal para restaurantes y reuniones.', 50.00, 130, 'https://api.builder.io/api/v1/image/assets/TEMP/1b42d86bbd35189e65e1b3ff3a6894550bfc91f9?width=400', 'refrescantes', 1),
  (13, 'cocaquina2l', 'Coca Quina 2L', 'Tradicional refresco nacional Coca Quina 2L con extracto natural.', 48.00, 120, 'https://api.builder.io/api/v1/image/assets/TEMP/73f5cf8f3916ba7223436b99b75ba08d8ab5fa2f?width=313', 'refrescantes', 1),
  (14, 'salvietti2l', 'Salvietti 2L', 'Clásico sabor boliviano de papaya Salvietti en envase de 2 Litros.', 48.00, 125, 'https://api.builder.io/api/v1/image/assets/TEMP/82ad50cd448652240a61c21135a744d1d7fc7f6f?width=128', 'refrescantes', 1),
  (15, 'simba2l', 'Simba 2L', 'Refresco Simba 2L con gran variedad de sabores frutales.', 50.00, 115, 'https://api.builder.io/api/v1/image/assets/TEMP/094f189db59d717a0ca12fa4ca0f78ddc96d9568?width=400', 'refrescantes', 1),
  (16, 'delvalle2l', 'Del Valle 2L', 'Jugo néctar Del Valle 2L con pulpa de fruta seleccionada.', 72.00, 100, 'https://api.builder.io/api/v1/image/assets/TEMP/0b2cec2d8107038ab040d8a027d5233559534fb3?width=371', 'refrescantes', 1),

  (17, 'pacena', 'Paceña', 'Cerveza Paceña Pilsener tradicional boliviana, caja distribuidora.', 105.00, 120, 'https://api.builder.io/api/v1/image/assets/TEMP/84b75f4ae03961a360329f5467afd7c44baf058c?width=408', 'alcoholicas', 1),
  (18, 'fourloko', 'Four Loko', 'Bebida saborizada con alcohol Four Loko de alta demanda juvenil.', 160.00, 70, 'https://api.builder.io/api/v1/image/assets/TEMP/ed13f71d1ae479cf1e0152681759d072cfc37fc7?width=374', 'alcoholicas', 1),
  (19, 'golden', 'Golden', 'Cerveza Golden ligera y refrescante para eventos masivos.', 60.00, 135, 'https://api.builder.io/api/v1/image/assets/TEMP/dd56ca3be54244797210584e3a59275f4091866a?width=502', 'alcoholicas', 1),
  (20, 'bock', 'Bock', 'Cerveza oscura Bock con notas tostadas y cuerpo intenso.', 60.00, 90, 'https://api.builder.io/api/v1/image/assets/TEMP/ae8914c02de39bb0ed22f20b18a688f5f3823d21?width=374', 'alcoholicas', 1),
  (21, 'huari', 'Huari', 'Cerveza premium Huari elaborada con agua pura de vertiente.', 130.00, 85, 'https://api.builder.io/api/v1/image/assets/TEMP/132d835e667badbfb4ca4adf4cfcaa9e936544d7?width=332', 'alcoholicas', 1),
  (22, 'casareal', 'Casa Real', 'Singani Casa Real etiqueta negra/roja destilado de uva moscatel.', 450.00, 45, 'https://api.builder.io/api/v1/image/assets/TEMP/909affd4d93c7e198014256c1e0248034f435c04?width=264', 'alcoholicas', 1),
  (23, 'lix2l', 'Lix 2L', 'Bebida preparada Lix 2L lista para compartir en celebraciones.', 65.00, 95, 'https://api.builder.io/api/v1/image/assets/TEMP/f5d999137fbfe9e1ef038021e10450956b3b3e33?width=358', 'alcoholicas', 1),
  (24, 'vinokilimanjaro', 'Vino Kilimanjaro', 'Vino seleccionado Kilimanjaro ideal para cenas y brindis.', 220.00, 60, 'https://api.builder.io/api/v1/image/assets/TEMP/5658021f846cb43cbc096bd0a9f39c14f2ecb994?width=344', 'alcoholicas', 1);

INSERT IGNORE INTO orders (id, user_id, customer_name, customer_email, customer_phone, payment_method, status, total, created_at) VALUES
  (1, 3, 'Cliente Demo', 'cliente@bebidas.bo', '+591 70000003', 'qr', 'pagado', 380.00, NOW() - INTERVAL 2 DAY),
  (2, 3, 'Cliente Demo', 'cliente@bebidas.bo', '+591 70000003', 'bank', 'entregado', 555.00, NOW() - INTERVAL 1 DAY);

INSERT IGNORE INTO order_items (id, order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES
  (1, 1, 1, 'Monster', 250.00, 1, 250.00),
  (2, 1, 9, 'Coca Cola', 65.00, 2, 130.00),
  (3, 2, 22, 'Casa Real', 450.00, 1, 450.00),
  (4, 2, 17, 'Paceña', 105.00, 1, 105.00);

INSERT IGNORE INTO access_logs (id, user_id, usuario, email, rol, ip, evento, detalle, browser, user_agent, fecha, hora, fecha_hora) VALUES
  (1, 1, 'Administrador General', 'admin@bebidas.bo', 'admin', '127.0.0.1', 'ingreso', 'El usuario Administrador General (admin@bebidas.bo) INGRESÓ al sistema', 'Google Chrome 131 (Windows)', 'Seed/Init', DATE(NOW() - INTERVAL 2 DAY), '13:34:52', CONCAT(DATE(NOW() - INTERVAL 2 DAY), ' 13:34:52')),
  (2, 1, 'Administrador General', 'admin@bebidas.bo', 'admin', '127.0.0.1', 'salida', 'El usuario Administrador General (admin@bebidas.bo) SALIÓ del sistema', 'Google Chrome 131 (Windows)', 'Seed/Init', DATE(NOW() - INTERVAL 2 DAY), '15:34:52', CONCAT(DATE(NOW() - INTERVAL 2 DAY), ' 15:34:52')),
  (3, 3, 'Cliente Demo', 'cliente@bebidas.bo', 'cliente', '127.0.0.1', 'ingreso', 'El usuario Cliente Demo (cliente@bebidas.bo) INGRESÓ al sistema', 'Mozilla Firefox 132 (Windows)', 'Seed/Init', DATE(NOW() - INTERVAL 1 DAY), '13:34:52', CONCAT(DATE(NOW() - INTERVAL 1 DAY), ' 13:34:52')),
  (4, 3, 'Cliente Demo', 'cliente@bebidas.bo', 'cliente', '127.0.0.1', 'salida', 'El usuario Cliente Demo (cliente@bebidas.bo) SALIÓ del sistema', 'Mozilla Firefox 132 (Windows)', 'Seed/Init', DATE(NOW() - INTERVAL 1 DAY), '14:34:52', CONCAT(DATE(NOW() - INTERVAL 1 DAY), ' 14:34:52'));

CREATE OR REPLACE VIEW vista_ingresos_salidas AS
SELECT
  id,
  usuario,
  email,
  rol,
  evento,
  detalle,
  fecha,
  hora,
  fecha_hora,
  ip,
  browser
FROM access_logs
ORDER BY fecha_hora DESC, id DESC;
