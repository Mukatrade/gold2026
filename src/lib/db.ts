import { neon } from '@neondatabase/serverless';

// Database connection using Neon
export const createDatabaseClient = (connectionString: string) => {
  return neon(connectionString);
};

// SQL helper for building queries
export const sql = (strings: TemplateStringsArray, ...values: any[]) => {
  return { query: strings.join('?'), values };
};

// Initialize database tables
export const initializeDatabase = async (db: any) => {
  const queries = [
    // Users table
    `CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      company_name VARCHAR(200),
      phone VARCHAR(50) NOT NULL,
      is_approved BOOLEAN DEFAULT FALSE,
      is_admin BOOLEAN DEFAULT FALSE,
      subscription_tier VARCHAR(20) DEFAULT 'free',
      subscription_expiry TIMESTAMP,
      free_trial_days INTEGER DEFAULT 14,
      free_trial_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      features JSONB DEFAULT '[]',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Introducers table
    `CREATE TABLE IF NOT EXISTS introducers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(200) NOT NULL,
      email VARCHAR(255),
      phone VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Clients table (buyers and sellers)
    `CREATE TABLE IF NOT EXISTS clients (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(10) CHECK (type IN ('buyer', 'seller')) NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      introducer_id UUID REFERENCES introducers(id) ON DELETE SET NULL,
      email VARCHAR(255),
      phone VARCHAR(50) NOT NULL,
      country VARCHAR(100) NOT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Refineries table
    `CREATE TABLE IF NOT EXISTS refineries (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      code VARCHAR(10) UNIQUE NOT NULL,
      name VARCHAR(200) NOT NULL,
      location VARCHAR(200),
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Countries table
    `CREATE TABLE IF NOT EXISTS countries (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code VARCHAR(10) UNIQUE NOT NULL,
      name VARCHAR(200) NOT NULL,
      is_active BOOLEAN DEFAULT TRUE
    )`,

    // Offers table
    `CREATE TABLE IF NOT EXISTS offers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      offer_number VARCHAR(20) UNIQUE NOT NULL,
      client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
      client_type VARCHAR(10) CHECK (client_type IN ('buyer', 'seller')) NOT NULL,
      type VARCHAR(10) CHECK (type IN ('buy', 'sell')) NOT NULL,
      refineries JSONB NOT NULL,
      quantity DECIMAL(15, 2) NOT NULL,
      price_per_kg DECIMAL(15, 2) NOT NULL,
      country VARCHAR(100) NOT NULL,
      shipment_terms VARCHAR(20) CHECK (shipment_terms IN ('Cash and Carry', 'CIF', 'FOB')) NOT NULL,
      commission DECIMAL(10, 2) NOT NULL,
      commission_type VARCHAR(10) CHECK (commission_type IN ('percent', 'fixed')) DEFAULT 'percent',
      comments TEXT,
      status VARCHAR(20) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expiry_date TIMESTAMP
    )`,

    // Sent offers table
    `CREATE TABLE IF NOT EXISTS sent_offers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      offer_id UUID REFERENCES offers(id) ON DELETE CASCADE,
      client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
      client_type VARCHAR(10) CHECK (client_type IN ('buyer', 'seller')) NOT NULL,
      sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      message_template TEXT NOT NULL,
      custom_message TEXT,
      whatsapp_number VARCHAR(50) NOT NULL,
      status VARCHAR(20) DEFAULT 'sent',
      follow_up_date TIMESTAMP,
      notes TEXT
    )`,

    // Message templates table
    `CREATE TABLE IF NOT EXISTS message_templates (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(200) NOT NULL,
      template TEXT NOT NULL,
      is_default BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Counters table for unique numbering
    `CREATE TABLE IF NOT EXISTS counters (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      counter_type VARCHAR(10) CHECK (counter_type IN ('BO', 'SO', 'R', 'C')) NOT NULL,
      year INTEGER NOT NULL,
      last_number INTEGER DEFAULT 0,
      UNIQUE(user_id, counter_type, year)
    )`,

    // Notifications table
    `CREATE TABLE IF NOT EXISTS notifications (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(200) NOT NULL,
      message TEXT NOT NULL,
      type VARCHAR(20) CHECK (type IN ('info', 'success', 'warning', 'error')) DEFAULT 'info',
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Insert default countries
    `INSERT INTO countries (code, name) VALUES
      ('C01', 'United Arab Emirates'),
      ('C02', 'Switzerland'),
      ('C03', 'United Kingdom'),
      ('C04', 'United States'),
      ('C05', 'Hong Kong'),
      ('C06', 'Singapore'),
      ('C07', 'Turkey'),
      ('C08', 'India'),
      ('C09', 'China'),
      ('C10', 'South Africa'),
      ('C11', 'Australia'),
      ('C12', 'Canada'),
      ('C13', 'Germany'),
      ('C14', 'France'),
      ('C15', 'Belgium')
    ON CONFLICT (code) DO NOTHING`,

    // Insert default refineries
    `INSERT INTO refineries (code, name, location, is_active) VALUES
      ('R001', 'PAMP Suisse', 'Switzerland', TRUE),
      ('R002', 'Valcambi', 'Switzerland', TRUE),
      ('R003', 'Perth Mint', 'Australia', TRUE),
      ('R004', 'Royal Canadian Mint', 'Canada', TRUE),
      ('R005', 'Rand Refinery', 'South Africa', TRUE),
      ('R006', 'Metalor', 'Switzerland', TRUE),
      ('R007', 'Heraeus', 'Germany', TRUE),
      ('R008', 'Argor-Heraeus', 'Switzerland', TRUE),
      ('R009', 'Emirates Gold', 'UAE', TRUE),
      ('R010', 'Al Etihad Gold', 'UAE', TRUE),
      ('R011', 'Kundan', 'India', TRUE),
      ('R012', ' Istanbul Gold Refinery', 'Turkey', TRUE)
    ON CONFLICT (code) DO NOTHING`
  ];

  for (const query of queries) {
    try {
      await db.query(query);
    } catch (error) {
      console.error('Error executing query:', error);
    }
  }
};

// Generate unique offer number
export const generateOfferNumber = async (
  db: any,
  userId: string,
  type: 'BO' | 'SO',
  year: number = new Date().getFullYear()
): Promise<string> => {
  const shortYear = year.toString().slice(-2);
  
  // Get or create counter
  const counterResult = await db.query(
    `INSERT INTO counters (user_id, counter_type, year, last_number)
     VALUES ($1, $2, $3, 0)
     ON CONFLICT (user_id, counter_type, year)
     DO UPDATE SET last_number = counters.last_number + 1
     RETURNING last_number`,
    [userId, type, year]
  );

  const counter = counterResult[0]?.last_number || 1;
  const paddedNumber = counter.toString().padStart(4, '0');
  
  return `${type}${paddedNumber}${shortYear}`;
};

// Generate unique refinery code
export const generateRefineryCode = async (
  db: any,
  userId: string
): Promise<string> => {
  const result = await db.query(
    `SELECT COUNT(*) as count FROM refineries WHERE user_id = $1`,
    [userId]
  );
  const count = parseInt(result[0]?.count || 0) + 1;
  const paddedNumber = count.toString().padStart(3, '0');
  return `R${paddedNumber}`;
};

// Generate unique country code
export const generateCountryCode = async (
  db: any,
  _userId: string
): Promise<string> => {
  const result = await db.query(
    `SELECT COUNT(*) as count FROM countries WHERE id IS NOT NULL`
  );
  const count = parseInt(result[0]?.count || 0) + 1;
  const paddedNumber = count.toString().padStart(2, '0');
  return `C${paddedNumber}`;
};
