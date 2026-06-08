require('dotenv').config();
const { query } = require('./database');

const CREATE_TABLES_SQL = `
-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo VARCHAR(20) NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  ubicacion POINT,
  foto_perfil VARCHAR(500),
  
  banco VARCHAR(100),
  cuenta_banco VARCHAR(50),
  razon_social VARCHAR(255),
  
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(255) NOT NULL,
  categoria VARCHAR(100),
  tipo VARCHAR(100),
  presentacion VARCHAR(20),
  rendimiento DECIMAL(5,2),
  
  precio_mayorista DECIMAL(10,2),
  precio_publico DECIMAL(10,2),
  margen DECIMAL(10,2),
  margen_porcentaje DECIMAL(5,2),
  
  activo BOOLEAN DEFAULT true,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de obras
CREATE TABLE IF NOT EXISTS obras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID NOT NULL REFERENCES usuarios(id),
  titulo VARCHAR(255),
  descripcion TEXT,
  
  area_m2 DECIMAL(8,2),
  tipo_superficie VARCHAR(50),
  acabado VARCHAR(50),
  ubicacion POINT,
  zona_cdmx VARCHAR(100),
  
  producto_id UUID REFERENCES productos(id),
  cantidad_litros DECIMAL(8,2),
  precio_material DECIMAL(10,2),
  mano_obra_disponible DECIMAL(10,2),
  comision_pintapp DECIMAL(10,2),
  total DECIMAL(10,2),
  
  foto_obra VARCHAR(500),
  estado VARCHAR(20) DEFAULT 'abierta',
  
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  vence_en TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de bids
CREATE TABLE IF NOT EXISTS bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id UUID NOT NULL REFERENCES obras(id),
  pintor_id UUID NOT NULL REFERENCES usuarios(id),
  
  mano_obra_solicitada DECIMAL(10,2),
  rating_pintor DECIMAL(2,1),
  trabajos_completados INT DEFAULT 0,
  factor_ajuste DECIMAL(3,2) DEFAULT 1.0,
  score_final DECIMAL(10,2),
  
  estado VARCHAR(20) DEFAULT 'activa',
  
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expirada_en TIMESTAMP,
  aceptada_en TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de transacciones
CREATE TABLE IF NOT EXISTS transacciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id UUID NOT NULL REFERENCES obras(id),
  bid_aceptado_id UUID REFERENCES bids(id),
  pintor_id UUID NOT NULL REFERENCES usuarios(id),
  cliente_id UUID NOT NULL REFERENCES usuarios(id),
  
  monto_total DECIMAL(10,2),
  comision_pintapp DECIMAL(10,2),
  monto_pintor DECIMAL(10,2),
  
  stripe_payment_intent_id VARCHAR(255),
  stripe_status VARCHAR(50),
  
  escrow_status VARCHAR(50) DEFAULT 'pendiente',
  estado VARCHAR(50) DEFAULT 'pendiente_pago',
  
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completada_en TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de ratings
CREATE TABLE IF NOT EXISTS ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaccion_id UUID REFERENCES transacciones(id),
  calificador_id UUID NOT NULL,
  calificado_id UUID NOT NULL REFERENCES usuarios(id),
  
  estrellas INT,
  comentario TEXT,
  fotos_trabajo VARCHAR(500)[],
  
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_obras_cliente ON obras(cliente_id);
CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras(estado);
CREATE INDEX IF NOT EXISTS idx_bids_obra ON bids(obra_id);
CREATE INDEX IF NOT EXISTS idx_bids_pintor ON bids(pintor_id);
CREATE INDEX IF NOT EXISTS idx_bids_estado ON bids(estado);
CREATE INDEX IF NOT EXISTS idx_transacciones_pintor ON transacciones(pintor_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
`;

async function initDB() {
  try {
    console.log('🔨 Creando tablas en Neon...');
    await query(CREATE_TABLES_SQL);
    console.log('✅ Todas las tablas creadas exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creando tablas:', error.message);
    process.exit(1);
  }
}

initDB();
