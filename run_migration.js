// Script para crear la tabla de usuarios
// Ejecutar con: node run_migration.js

const pool = require('./db');

async function runMigration() {
    try {
        console.log('🚀 Ejecutando migración de usuarios...\n');

        // Eliminar tabla si existe
        await pool.query('DROP TABLE IF EXISTS usuarios');
        console.log('✅ Tabla anterior eliminada (si existía)');

        // Crear nueva tabla
        await pool.query(`
            CREATE TABLE usuarios (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                nombre VARCHAR(100),
                rol VARCHAR(20) NOT NULL DEFAULT 'user',
                fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Tabla usuarios creada');

        // Insertar admin
        await pool.query(`
            INSERT INTO usuarios (email, password, nombre, rol) 
            VALUES ('admin', 'admin123', 'Administrador', 'admin')
        `);
        console.log('✅ Usuario admin creado (admin / admin123)');

        // Verificar
        const result = await pool.query('SELECT * FROM usuarios');
        console.log('\n📋 Usuarios en la base de datos:');
        console.table(result.rows);

        console.log('\n🎉 ¡Migración completada exitosamente!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error en la migración:', err.message);
        process.exit(1);
    }
}

runMigration();
