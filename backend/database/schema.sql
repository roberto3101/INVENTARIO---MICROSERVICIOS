-- ============================================
-- SISTEMA DE GESTIÓN DE INVENTARIO - CIBERTEC
-- Base de Datos MySQL
-- ============================================

DROP DATABASE IF EXISTS inventory_db;
CREATE DATABASE inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventory_db;

-- ============================================
-- TABLA: roles
-- ============================================
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- TABLA: users
-- ============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: categories
-- ============================================
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- TABLA: products
-- ============================================
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock_current INT NOT NULL DEFAULT 0,
    stock_min INT NOT NULL DEFAULT 10,
    unit VARCHAR(20) DEFAULT 'unidad',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    INDEX idx_code (code),
    INDEX idx_category (category_id)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: inventory_movements
-- ============================================
CREATE TABLE inventory_movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    type ENUM('ENTRADA', 'SALIDA') NOT NULL,
    quantity INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    reason VARCHAR(255),
    notes TEXT,
    movement_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_product (product_id),
    INDEX idx_date (movement_date)
) ENGINE=InnoDB;

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar roles
INSERT INTO roles (name, description) VALUES
('ADMINISTRADOR', 'Acceso total al sistema'),
('VENDEDOR', 'Puede gestionar productos y ver inventario');

-- Insertar usuarios 
-- NOTA: Estos hashes son de ejemplo, debes generarlos con bcrypt
INSERT INTO users (username, email, password, full_name, role_id) VALUES
('admin', 'admin@inventario.com', 'REEMPLAZAR_CON_HASH', 'Administrador Principal', 1),
('vendedor1', 'vendedor1@inventario.com', 'REEMPLAZAR_CON_HASH', 'Carlos Vendedor', 2);

-- Insertar categorías
INSERT INTO categories (name, description) VALUES
('Electrónica', 'Productos electrónicos y tecnológicos'),
('Oficina', 'Artículos de oficina y papelería'),
('Hogar', 'Productos para el hogar'),
('Alimentos', 'Productos alimenticios'),
('Ropa', 'Vestimenta y accesorios');

-- Insertar productos de ejemplo
INSERT INTO products (code, name, description, category_id, price, stock_current, stock_min, unit) VALUES
('PROD-001', 'Laptop HP Pavilion', 'Laptop HP Pavilion 15, Intel i5, 8GB RAM', 1, 2500.00, 15, 5, 'unidad'),
('PROD-002', 'Mouse Logitech', 'Mouse inalámbrico Logitech M185', 1, 35.00, 50, 20, 'unidad'),
('PROD-003', 'Teclado Mecánico', 'Teclado mecánico RGB gaming', 1, 120.00, 30, 10, 'unidad'),
('PROD-004', 'Papel Bond A4', 'Resma de papel bond A4 x 500 hojas', 2, 15.00, 100, 30, 'resma'),
('PROD-005', 'Lapiceros Pilot', 'Caja de lapiceros Pilot azul x 12 unidades', 2, 8.50, 200, 50, 'caja'),
('PROD-006', 'Archivador Plastificado', 'Archivador tamaño oficio plastificado', 2, 6.00, 80, 25, 'unidad'),
('PROD-007', 'Silla Ergonómica', 'Silla de oficina ergonómica con soporte lumbar', 3, 350.00, 20, 5, 'unidad'),
('PROD-008', 'Monitor LED 24"', 'Monitor LED Full HD 24 pulgadas', 1, 450.00, 12, 3, 'unidad'),
('PROD-009', 'Cable HDMI', 'Cable HDMI 2.0 de 2 metros', 1, 25.00, 60, 15, 'unidad'),
('PROD-010', 'Café Instantáneo', 'Café instantáneo frasco 200g', 4, 18.00, 45, 20, 'unidad');