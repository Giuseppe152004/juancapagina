-- ============================================
-- FONDOS NO REEMBOLSABLES XD
-- Script de Migración de Base de Datos
-- ============================================

-- Tabla de países
CREATE TABLE IF NOT EXISTS paises (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  codigo VARCHAR(3) NOT NULL,
  bandera_emoji VARCHAR(10)
);

-- Tabla de categorías/sectores
CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  icono VARCHAR(50),
  descripcion TEXT
);

-- Tabla principal de convocatorias (recrear con todas las columnas)
CREATE TABLE IF NOT EXISTS convocatorias (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(300) NOT NULL,
  descripcion TEXT,
  pais_id INTEGER REFERENCES paises(id),
  categoria_id INTEGER REFERENCES categorias(id),
  monto_minimo DECIMAL(15,2),
  monto_maximo DECIMAL(15,2),
  moneda VARCHAR(10) DEFAULT 'USD',
  fecha_inicio DATE,
  fecha_fin DATE,
  institucion VARCHAR(200),
  url_convocatoria TEXT,
  imagen_url TEXT,
  activa BOOLEAN DEFAULT true,
  destacada BOOLEAN DEFAULT false,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

-- Insertar países
INSERT INTO paises (nombre, codigo, bandera_emoji) VALUES
  ('Perú', 'PE', '🇵🇪'),
  ('México', 'MX', '🇲🇽'),
  ('Colombia', 'CO', '🇨🇴'),
  ('Argentina', 'AR', '🇦🇷'),
  ('Chile', 'CL', '🇨🇱'),
  ('Bolivia', 'BO', '🇧🇴'),
  ('Ecuador', 'EC', '🇪🇨'),
  ('Brasil', 'BR', '🇧🇷'),
  ('América Latina', 'LA', '🌎')
ON CONFLICT DO NOTHING;

-- Insertar categorías
INSERT INTO categorias (nombre, icono, descripcion) VALUES
  ('Emprendedores', '🚀', 'Capital semilla y financiamiento para nuevos negocios'),
  ('PYMES', '🏢', 'Apoyo a pequeñas y medianas empresas'),
  ('Agroindustria', '🌾', 'Fondos para el sector agrícola y agroindustrial'),
  ('Educación', '📚', 'Becas y fondos educativos'),
  ('Medio Ambiente', '🌿', 'Proyectos de conservación y sostenibilidad'),
  ('Tecnología', '💻', 'Innovación y desarrollo tecnológico'),
  ('Salud', '🏥', 'Proyectos de salud y bienestar'),
  ('ONG y OSC', '🤝', 'Fondos para organizaciones sin fines de lucro'),
  ('Cultura', '🎨', 'Arte, cultura y patrimonio'),
  ('Energías Renovables', '⚡', 'Energía solar, eólica y alternativas')
ON CONFLICT DO NOTHING;

-- Insertar convocatorias de ejemplo
INSERT INTO convocatorias (titulo, descripcion, pais_id, categoria_id, monto_minimo, monto_maximo, moneda, fecha_inicio, fecha_fin, institucion, url_convocatoria, imagen_url, activa, destacada) VALUES
  (
    'Subvenciones para Emprendedores CEC 2025',
    'La Comisión de Cooperación Ambiental abre su convocatoria NAPECA para financiar iniciativas de economía circular lideradas por comunidades en América del Norte. Busca proyectos que mejoren la calidad de vida y el medio ambiente.',
    9, 1, 50000, 150000, 'USD',
    '2024-12-01', '2025-03-31',
    'Comisión de Cooperación Ambiental (CEC)',
    'https://www.cec.org/media/community-based-circular-economy-strategies/',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600',
    true, true
  ),
  (
    'Fondo Global para Educación y Deporte Infantil - FIFA',
    'Financia organizaciones comunitarias que amplían el acceso a educación de calidad y deporte en comunidades vulnerables. La iniciativa busca que más niñas y niños aprendan, crezcan y desarrollen su potencial.',
    9, 4, 100000, 250000, 'USD',
    '2024-11-01', '2025-02-28',
    'FIFA Foundation',
    'https://www.fifa.com/social-impact/fifa-foundation',
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600',
    true, true
  ),
  (
    'Fondo para Ideas de Conservación Ambiental - National Geographic',
    'Convocatoria dirigida a iniciativas locales que impulsen soluciones ambientales innovadoras. Apoya proyectos comunitarios que generen impactos positivos y contribuyan al futuro sostenible del planeta.',
    9, 5, 5000, 10000, 'USD',
    '2024-12-01', '2025-01-31',
    'National Geographic Society',
    'https://www.nationalgeographic.org/funding-opportunities/',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600',
    true, false
  ),
  (
    'Apoyo Empresas Generación de Empleo - Genem Foundation',
    'Apoyo a empresas escalables en mercados emergentes con inversiones y subvenciones de impacto para generar empleo, oportunidades y aumentar ingresos de personas en situación de pobreza.',
    9, 2, 100000, 400000, 'USD',
    '2024-10-01', '2025-12-31',
    'Genem Foundation',
    'https://genemfoundation.org/',
    'https://images.unsplash.com/photo-1664575602554-2087b04935a5?w=600',
    true, true
  ),
  (
    'Fondo IFAD para Agricultura Familiar en Perú',
    'Financiamiento para pequeños agricultores y cooperativas agrícolas que buscan mejorar su productividad, acceso a mercados y resiliencia climática en zonas rurales del Perú.',
    1, 3, 25000, 75000, 'USD',
    '2024-12-15', '2025-04-30',
    'IFAD - Fondo Internacional de Desarrollo Agrícola',
    'https://www.ifad.org/',
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600',
    true, false
  ),
  (
    'Becas de Innovación Tecnológica - Microsoft',
    'Programa de becas para startups tecnológicas en América Latina con soluciones de inteligencia artificial, cloud computing y transformación digital para impacto social.',
    9, 6, 15000, 50000, 'USD',
    '2024-11-15', '2025-05-31',
    'Microsoft for Startups',
    'https://www.microsoft.com/en-us/startups',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
    true, false
  ),
  (
    'Fondo de Salud Comunitaria - OPS/OMS',
    'Apoyo a proyectos de salud comunitaria, prevención de enfermedades y acceso a servicios de salud en comunidades vulnerables de Colombia y Ecuador.',
    3, 7, 30000, 100000, 'USD',
    '2024-12-01', '2025-06-30',
    'Organización Panamericana de la Salud',
    'https://www.paho.org/',
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600',
    true, false
  ),
  (
    'Programa de Energías Limpias para México',
    'Financiamiento para proyectos de energía solar, eólica y biomasa en comunidades rurales de México. Incluye instalación de paneles solares y capacitación técnica.',
    2, 10, 20000, 80000, 'USD',
    '2024-11-01', '2025-03-15',
    'GIZ - Cooperación Alemana al Desarrollo',
    'https://www.giz.de/en/worldwide/306.html',
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600',
    true, true
  ),
  (
    'Fondo Cultural para Artistas Emergentes',
    'Apoyo a artistas, músicos y creadores culturales de Argentina y Chile para desarrollo de proyectos artísticos, exposiciones y producciones culturales.',
    4, 9, 5000, 25000, 'USD',
    '2024-12-10', '2025-02-28',
    'Fundación AVINA',
    'https://www.avina.net/',
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600',
    true, false
  ),
  (
    'Programa ONG Impact - Fortalecimiento Institucional',
    'Subvenciones para fortalecer la capacidad operativa de ONGs y organizaciones de la sociedad civil en América Latina, incluyendo capacitación, tecnología y gestión.',
    9, 8, 10000, 50000, 'USD',
    '2024-10-15', '2025-04-30',
    'Ford Foundation',
    'https://www.fordfoundation.org/',
    'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=600',
    true, false
  );

-- ============================================
-- TABLA DE USUARIOS PARA AUTENTICACIÓN
-- ============================================

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'user'
);

-- Insertar usuarios por defecto
INSERT INTO usuarios (username, password, rol) VALUES
  ('admin', 'admin123', 'admin'),
  ('usuario', 'user123', 'user')
ON CONFLICT DO NOTHING;
