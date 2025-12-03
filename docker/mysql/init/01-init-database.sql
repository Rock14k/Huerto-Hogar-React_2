-- =====================================================
-- Script de Inicialización de Base de Datos
-- Proyecto: Huerto Hogar
-- Base de Datos: huerto-hogar
-- =====================================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS `huerto-hogar` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Usar la base de datos
USE `huerto-hogar`;

-- =====================================================
-- TABLA: users
-- =====================================================
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50),
    `enabled` BOOLEAN DEFAULT TRUE,
    `photo_url` VARCHAR(500),
    `display_name` VARCHAR(255),
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6),
    -- Campos embebidos de Address
    `address_street` VARCHAR(255),
    `address_city` VARCHAR(100),
    `address_region` VARCHAR(100),
    `address_country` VARCHAR(100),
    `address_postal_code` VARCHAR(20),
    PRIMARY KEY (`id`),
    INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: user_roles (colección de roles)
-- =====================================================
CREATE TABLE IF NOT EXISTS `user_roles` (
    `user_id` BIGINT NOT NULL,
    `role` VARCHAR(50) NOT NULL,
    PRIMARY KEY (`user_id`, `role`),
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: products
-- =====================================================
CREATE TABLE IF NOT EXISTS `products` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL UNIQUE,
    `description` TEXT,
    `price` DECIMAL(10, 2) NOT NULL,
    `original_price` DECIMAL(10, 2),
    `category` VARCHAR(100) NOT NULL,
    `image` VARCHAR(500),
    `stock` INT DEFAULT 0,
    `rating` DOUBLE DEFAULT 0.0,
    `reviews` INT DEFAULT 0,
    `is_new` BOOLEAN DEFAULT FALSE,
    `is_sale` BOOLEAN DEFAULT FALSE,
    `discount` INT DEFAULT 0,
    `energy` VARCHAR(100),
    `purchase_count` INT DEFAULT 0,
    `created_at` DATETIME(6),
    `updated_at` DATETIME(6),
    -- Campos embebidos de Recipe
    `recipe_title` VARCHAR(255),
    PRIMARY KEY (`id`),
    INDEX `idx_name` (`name`),
    INDEX `idx_category` (`category`),
    INDEX `idx_is_sale` (`is_sale`),
    INDEX `idx_is_new` (`is_new`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: product_benefits (colección de beneficios)
-- =====================================================
CREATE TABLE IF NOT EXISTS `product_benefits` (
    `product_id` BIGINT NOT NULL,
    `benefit` VARCHAR(500) NOT NULL,
    PRIMARY KEY (`product_id`, `benefit`),
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: product_uses (colección de usos)
-- =====================================================
CREATE TABLE IF NOT EXISTS `product_uses` (
    `product_id` BIGINT NOT NULL,
    `use_case` VARCHAR(500) NOT NULL,
    PRIMARY KEY (`product_id`, `use_case`),
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: recipe_ingredients (colección de ingredientes)
-- =====================================================
CREATE TABLE IF NOT EXISTS `recipe_ingredients` (
    `product_id` BIGINT NOT NULL,
    `ingredient` VARCHAR(500) NOT NULL,
    PRIMARY KEY (`product_id`, `ingredient`),
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: recipe_steps (colección de pasos)
-- =====================================================
CREATE TABLE IF NOT EXISTS `recipe_steps` (
    `product_id` BIGINT NOT NULL,
    `step` TEXT NOT NULL,
    PRIMARY KEY (`product_id`, `step`(500)),
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: orders
-- =====================================================
CREATE TABLE IF NOT EXISTS `orders` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `total` DECIMAL(10, 2) NOT NULL,
    `subtotal` DECIMAL(10, 2),
    `shipping_cost` DECIMAL(10, 2) DEFAULT 0.00,
    `discount` DECIMAL(10, 2) DEFAULT 0.00,
    `status` VARCHAR(50) DEFAULT 'PENDIENTE',
    `payment_method` VARCHAR(100),
    `created_at` DATETIME(6) NOT NULL,
    `updated_at` DATETIME(6),
    `delivered_at` DATETIME(6),
    -- Campos embebidos de CustomerInfo
    `customer_name` VARCHAR(255),
    `customer_email` VARCHAR(255),
    `customer_phone` VARCHAR(50),
    -- Campos embebidos de Address dentro de CustomerInfo
    `shipping_address_street` VARCHAR(255),
    `shipping_address_city` VARCHAR(100),
    `shipping_address_region` VARCHAR(100),
    `shipping_address_country` VARCHAR(100),
    `shipping_address_postal_code` VARCHAR(20),
    PRIMARY KEY (`id`),
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: order_items
-- =====================================================
CREATE TABLE IF NOT EXISTS `order_items` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT NOT NULL,
    `product_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    `image` VARCHAR(500),
    PRIMARY KEY (`id`),
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
    INDEX `idx_order_id` (`order_id`),
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: order_status_history
-- =====================================================
CREATE TABLE IF NOT EXISTS `order_status_history` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT NOT NULL,
    `status` VARCHAR(50) NOT NULL,
    `changed_at` DATETIME(6),
    `changed_by` VARCHAR(255),
    PRIMARY KEY (`id`),
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
    INDEX `idx_order_id` (`order_id`),
    INDEX `idx_changed_at` (`changed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: sales
-- =====================================================
CREATE TABLE IF NOT EXISTS `sales` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT NOT NULL,
    `user_id` BIGINT NOT NULL,
    `total` DECIMAL(10, 2) NOT NULL,
    `subtotal` DECIMAL(10, 2),
    `discount` DECIMAL(10, 2) DEFAULT 0.00,
    `payment_method` VARCHAR(100),
    `status` VARCHAR(50) DEFAULT 'completed',
    `created_at` DATETIME(6) NOT NULL,
    `delivered_at` DATETIME(6),
    -- Campos embebidos de CustomerInfo
    `customer_name` VARCHAR(255),
    `customer_email` VARCHAR(255),
    `customer_phone` VARCHAR(50),
    -- Campos embebidos de Address dentro de CustomerInfo
    `customer_address_street` VARCHAR(255),
    `customer_address_city` VARCHAR(100),
    `customer_address_region` VARCHAR(100),
    `customer_address_country` VARCHAR(100),
    `customer_address_postal_code` VARCHAR(20),
    PRIMARY KEY (`id`),
    INDEX `idx_order_id` (`order_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: sale_items (items de ventas)
-- =====================================================
CREATE TABLE IF NOT EXISTS `sale_items` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `sale_id` BIGINT NOT NULL,
    `product_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    `image` VARCHAR(500),
    PRIMARY KEY (`id`),
    FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE,
    INDEX `idx_sale_id` (`sale_id`),
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================

