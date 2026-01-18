const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const port = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// ============================================
// RUTAS DE CONVOCATORIAS
// ============================================

// Obtener todas las convocatorias con filtros opcionales
app.get('/convocatorias', async (req, res) => {
  try {
    const { pais, categoria, monto_min, monto_max, activa, busqueda } = req.query;

    let query = `
      SELECT 
        c.*,
        p.nombre as pais_nombre,
        p.codigo as pais_codigo,
        cat.nombre as categoria_nombre,
        cat.icono as categoria_icono
      FROM convocatorias c
      LEFT JOIN paises p ON c.pais_id = p.id
      LEFT JOIN categorias cat ON c.categoria_id = cat.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (pais) {
      query += ` AND c.pais_id = $${paramIndex}`;
      params.push(pais);
      paramIndex++;
    }

    if (categoria) {
      query += ` AND c.categoria_id = $${paramIndex}`;
      params.push(categoria);
      paramIndex++;
    }

    if (monto_min) {
      query += ` AND c.monto_maximo >= $${paramIndex}`;
      params.push(monto_min);
      paramIndex++;
    }

    if (monto_max) {
      query += ` AND c.monto_minimo <= $${paramIndex}`;
      params.push(monto_max);
      paramIndex++;
    }

    if (activa !== undefined) {
      query += ` AND c.activa = $${paramIndex}`;
      params.push(activa === 'true');
      paramIndex++;
    }

    if (busqueda) {
      query += ` AND (c.titulo ILIKE $${paramIndex} OR c.descripcion ILIKE $${paramIndex} OR c.institucion ILIKE $${paramIndex})`;
      params.push(`%${busqueda}%`);
      paramIndex++;
    }

    query += ' ORDER BY c.fecha_creacion DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error en /convocatorias:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Obtener una convocatoria por ID
app.get('/convocatorias/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT 
        c.*,
        p.nombre as pais_nombre,
        p.codigo as pais_codigo,
        cat.nombre as categoria_nombre,
        cat.icono as categoria_icono
      FROM convocatorias c
      LEFT JOIN paises p ON c.pais_id = p.id
      LEFT JOIN categorias cat ON c.categoria_id = cat.id
      WHERE c.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Convocatoria no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error en /convocatorias/:id:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Crear nueva convocatoria
app.post('/convocatorias', async (req, res) => {
  try {
    const {
      titulo, descripcion, pais_id, categoria_id,
      monto_minimo, monto_maximo, fecha_inicio, fecha_fin,
      institucion, url_convocatoria, imagen_url
    } = req.body;

    const result = await pool.query(`
      INSERT INTO convocatorias 
        (titulo, descripcion, pais_id, categoria_id, monto_minimo, monto_maximo, 
         fecha_inicio, fecha_fin, institucion, url_convocatoria, imagen_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `, [titulo, descripcion, pais_id, categoria_id, monto_minimo, monto_maximo,
      fecha_inicio, fecha_fin, institucion, url_convocatoria, imagen_url]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error en POST /convocatorias:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// ============================================
// RUTAS DE PAÍSES
// ============================================

app.get('/paises', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM paises ORDER BY nombre');
    res.json(result.rows);
  } catch (err) {
    console.error('Error en /paises:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// ============================================
// RUTAS DE CATEGORÍAS
// ============================================

app.get('/categorias', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categorias ORDER BY nombre');
    res.json(result.rows);
  } catch (err) {
    console.error('Error en /categorias:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// ============================================
// ESTADÍSTICAS
// ============================================

app.get('/estadisticas', async (req, res) => {
  try {
    const totalConvocatorias = await pool.query('SELECT COUNT(*) FROM convocatorias WHERE activa = true');
    const totalPaises = await pool.query('SELECT COUNT(DISTINCT pais_id) FROM convocatorias WHERE activa = true');
    const totalCategorias = await pool.query('SELECT COUNT(DISTINCT categoria_id) FROM convocatorias WHERE activa = true');
    const montoTotal = await pool.query('SELECT SUM(monto_maximo) FROM convocatorias WHERE activa = true');

    res.json({
      total_convocatorias: parseInt(totalConvocatorias.rows[0].count) || 0,
      total_paises: parseInt(totalPaises.rows[0].count) || 0,
      total_categorias: parseInt(totalCategorias.rows[0].count) || 0,
      monto_total: parseFloat(montoTotal.rows[0].sum) || 0
    });
  } catch (err) {
    console.error('Error en /estadisticas:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// ============================================
// AUTENTICACIÓN
// ============================================

// Login de usuario
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      'SELECT id, email, nombre, rol FROM usuarios WHERE email = $1 AND password = $2',
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    res.json({
      success: true,
      user: result.rows[0]
    });
  } catch (err) {
    console.error('Error en POST /login:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Registro de usuario
app.post('/register', async (req, res) => {
  try {
    const { email, password, nombre } = req.body;

    // Verificar que el email no exista
    const existingUser = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Crear usuario
    const result = await pool.query(
      'INSERT INTO usuarios (email, password, nombre, rol) VALUES ($1, $2, $3, $4) RETURNING id, email, nombre, rol',
      [email, password, nombre || email.split('@')[0], 'user']
    );

    res.status(201).json({
      success: true,
      user: result.rows[0]
    });
  } catch (err) {
    console.error('Error en POST /register:', err.message);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({
    message: '🚀 API Fondos No Reembolsables XD - Funcionando!',
    endpoints: [
      'GET /convocatorias',
      'GET /convocatorias/:id',
      'POST /convocatorias',
      'GET /paises',
      'GET /categorias',
      'GET /estadisticas',
      'POST /login'
    ]
  });
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`🚀 Servidor Fondos No Reembolsables XD corriendo en http://localhost:${port}`);
});