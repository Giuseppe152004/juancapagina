-- ============================================
-- TABLA DE USUARIOS CON EMAIL
-- ============================================

-- Eliminar tabla anterior si existe para recrearla con nueva estructura
DROP TABLE IF EXISTS usuarios;

-- Crear tabla de usuarios con email
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nombre VARCHAR(100),
  rol VARCHAR(20) NOT NULL DEFAULT 'user',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar admin por defecto (admin/admin123)
INSERT INTO usuarios (email, password, nombre, rol) VALUES
  ('admin', 'admin123', 'Administrador', 'admin');

-- Verificar
SELECT * FROM usuarios;
