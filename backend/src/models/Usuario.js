const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

class Usuario {
  static async crear(email, password, tipo, nombre) {
    try {
      const passwordHash = await bcrypt.hash(password, 10);
      
      const result = await query(
        `INSERT INTO usuarios (email, password_hash, tipo, nombre)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, tipo, nombre, creado_en`,
        [email, passwordHash, tipo, nombre]
      );
      
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') { // unique violation
        throw new Error('Email ya registrado');
      }
      throw error;
    }
  }

  static async porEmail(email) {
    const result = await query(
      `SELECT * FROM usuarios WHERE email = $1`,
      [email]
    );
    return result.rows[0] || null;
  }

  static async porId(id) {
    const result = await query(
      `SELECT id, email, tipo, nombre, foto_perfil, creado_en FROM usuarios WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async validarPassword(password, passwordHash) {
    return await bcrypt.compare(password, passwordHash);
  }

  static async obtenerPerfil(id) {
    const result = await query(
      `SELECT 
        id, email, tipo, nombre, telefono, foto_perfil,
        banco, cuenta_banco, razon_social, creado_en
       FROM usuarios WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async actualizar(id, datos) {
    const campos = [];
    const valores = [];
    let contador = 1;

    for (const [key, value] of Object.entries(datos)) {
      campos.push(`${key} = $${contador}`);
      valores.push(value);
      contador++;
    }

    valores.push(id);
    
    const result = await query(
      `UPDATE usuarios SET ${campos.join(', ')}, actualizado_en = CURRENT_TIMESTAMP 
       WHERE id = $${contador}
       RETURNING id, email, tipo, nombre, creado_en, actualizado_en`,
      valores
    );

    return result.rows[0] || null;
  }
}

module.exports = Usuario;
