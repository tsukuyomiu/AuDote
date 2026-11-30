// Servidor Back-End - Projeto AuDote! (UNICEPLAC - ADS 5º Semestre)
// Tecnologias: Node.js + Express + Banco de Dados SQLite

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Pasta para salvar fotos enviadas no cadastro de animais
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Conexão com o banco de dados SQLite
const dbPath = path.join(__dirname, 'audote.sqlite');
const db = new DatabaseSync(dbPath);

// Função simples para criptografar a senha em SHA-256 (Requisito RNF03)
function criptografarSenha(senha) {
  return crypto.createHash('sha256').update(String(senha)).digest('hex');
}

// Criação das tabelas no SQLite
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    display_name TEXT,
    organization_name TEXT,
    avatar_url TEXT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    reset_code TEXT,
    phone TEXT,
    address TEXT,
    profile_type TEXT DEFAULT 'adopter',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pets (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    name TEXT NOT NULL,
    species TEXT DEFAULT 'dog',
    breed TEXT,
    sex TEXT,
    size TEXT,
    age_group TEXT,
    age_text TEXT,
    region TEXT,
    city TEXT DEFAULT 'Brasília',
    description TEXT,
    health_notes TEXT,
    behavior TEXT,
    traits TEXT,
    photo_urls TEXT,
    status TEXT DEFAULT 'available',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS favorites (
    user_id TEXT NOT NULL,
    pet_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, pet_id)
  );

  CREATE TABLE IF NOT EXISTS interests (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    pet_id TEXT NOT NULL,
    message TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pet_contacts (
    pet_id TEXT PRIMARY KEY,
    contact_phone TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS active_session (
    slot INTEGER PRIMARY KEY,
    user_id TEXT
  );
`);

// Se o banco estiver vazio, insere os 12 animais iniciais de demonstração
const totalPets = db.prepare('SELECT COUNT(*) as count FROM pets').get().count;

if (totalPets === 0) {
  db.prepare(`
    INSERT OR IGNORE INTO users (id, full_name, display_name, organization_name, email, password_hash, phone, profile_type, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'demo-guardian',
    'Equipe Patinhas do DF',
    'Equipe Patinhas do DF',
    'Patinhas do DF',
    'contato@patinhasdf.ong.br',
    criptografarSenha('Audote123'),
    '61999998888',
    'ong',
    '2026-11-19T12:00:00Z'
  );

  const dogImages = ['photo-1552053831-71594a27632d', 'photo-1587300003388-59208cc962cb', 'photo-1543466835-00a7907e9de1', 'photo-1517849845537-4d257902454a'];
  const catImages = ['photo-1573865526739-10659fec78a5', 'photo-1514888286974-6c03e2ca1dba', 'photo-1495360010541-f48722b34f7d', 'photo-1511044568932-338cba0ad803'];
  const birdImages = ['photo-1444464666168-49d633b86797', 'photo-1552728089-57bdde30beb3', 'photo-1522926193341-e9ffd686c60f', 'photo-1452570053594-1b985d6ea890'];
  const names = ['Bidon', 'Mel', 'Miu', 'Frederico', 'Amora', 'Theo', 'Luna', 'Pipoca', 'Nina', 'Bento', 'Cacau', 'Sol'];
  const petRegions = ['Ceilândia', 'Taguatinga', 'Guará', 'Gama', 'Águas Claras', 'Brasília', 'Samambaia', 'Lago Sul', 'Planaltina', 'Guará', 'Gama', 'Ceilândia'];

  const insertPet = db.prepare(`
    INSERT INTO pets (id, owner_id, name, species, breed, sex, size, age_group, age_text, region, city, description, health_notes, behavior, traits, photo_urls, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  names.forEach((name, index) => {
    const species = index % 3 === 0 ? 'cat' : index % 3 === 1 ? 'dog' : 'bird';
    const images = species === 'cat' ? catImages : species === 'dog' ? dogImages : birdImages;
    const id = `demo-pet-${index + 1}`;
    const breed = species === 'bird' ? 'Ave doméstica' : 'Sem raça definida';
    const sex = index % 2 ? 'female' : 'male';
    const size = species === 'bird' ? 'small' : index % 2 ? 'medium' : 'small';
    const age_group = index % 4 === 0 ? 'young' : index % 4 === 1 ? 'adult' : index % 4 === 2 ? 'puppy' : 'senior';
    const age_text = ['1 ano', '3 anos', '4 meses', '8 anos'][index % 4];
    const region = petRegions[index];
    const description = `${name} espera por uma família que ofereça carinho, cuidado e um lar seguro. A adaptação acontece com acompanhamento do responsável e respeito ao tempo do animal.`;
    const health_notes = 'Avaliação veterinária em dia. Consulte o responsável sobre os cuidados específicos e o histórico de saúde.';
    const behavior = index % 2 ? 'Sociável e brincalhão. Adora companhia e atividades tranquilas.' : 'Calmo e carinhoso. Precisa de uma adaptação gradual ao novo lar.';
    const traits = species === 'bird' ? ['affectionate'] : ['vaccinated', 'castrated', 'affectionate', ...(index % 2 ? ['good_with_dogs'] : ['good_with_cats'])];
    const photo_urls = [`https://images.unsplash.com/${images[Math.floor(index / 3)]}?auto=format&fit=crop&w=900&q=85`];
    const status = index === 10 ? 'adopted' : index === 11 ? 'unavailable' : 'available';

    insertPet.run(
      id, 'demo-guardian', name, species, breed, sex, size, age_group, age_text,
      region, 'Brasília', description, health_notes, behavior,
      JSON.stringify(traits), JSON.stringify(photo_urls), status, '2026-11-19T12:00:00Z'
    );
  });
}

// Formata os campos JSON do animal vindos do SQLite
function formatarPet(row) {
  return {
    ...row,
    traits: JSON.parse(row.traits || '[]'),
    photo_urls: JSON.parse(row.photo_urls || '[]')
  };
}

// Remove o hash da senha antes de devolver o usuário para o front-end
function formatarUsuario(user) {
  if (!user) return null;
  return {
    id: user.id,
    full_name: user.full_name,
    display_name: user.display_name || user.full_name,
    organization_name: user.organization_name || undefined,
    avatar_url: user.avatar_url || undefined,
    email: user.email,
    phone: user.phone || '',
    address: user.address || '',
    profile_type: user.profile_type || 'adopter',
    created_at: user.created_at
  };
}

// ================= ROTAS DA API =================

// 1. Status do servidor
app.get('/api/health', (req, res) => {
  const countPets = db.prepare('SELECT COUNT(*) as count FROM pets').get().count;
  const countUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const countInterests = db.prepare('SELECT COUNT(*) as count FROM interests').get().count;

  res.json({
    status: 'ONLINE',
    database: 'SQLite',
    stats: { total_pets: countPets, total_users: countUsers, total_interests: countInterests }
  });
});

// 2. Carregar dados iniciais do aplicativo (animais, favoritos, interesses, contatos e sessão)
app.get('/api/snapshot', (req, res) => {
  try {
    const pets = db.prepare('SELECT * FROM pets').all().map(formatarPet);
    const favorites = db.prepare('SELECT user_id, pet_id FROM favorites').all();
    const interests = db.prepare('SELECT id, user_id, pet_id, message, created_at FROM interests').all();
    const contacts = db.prepare('SELECT pet_id, contact_phone FROM pet_contacts').all();

    let profile = null;
    const session = db.prepare('SELECT user_id FROM active_session WHERE slot = 1').get();
    if (session && session.user_id) {
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id);
      profile = formatarUsuario(user);
    }

    res.json({
      pets,
      favorites,
      interests,
      contacts,
      profile,
      signedIn: Boolean(profile)
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao carregar dados do banco.' });
  }
});

// 3. Listar animais
app.get('/api/pets', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM pets').all();
    res.json(rows.map(formatarPet));
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar animais.' });
  }
});

// 4. Buscar um animal pelo ID
app.get('/api/pets/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Animal não encontrado.' });

    const pet = formatarPet(row);
    const guardian = db.prepare('SELECT id, display_name, full_name FROM users WHERE id = ?').get(pet.owner_id);

    res.json({
      ...pet,
      guardian: guardian || { id: pet.owner_id, display_name: 'Responsável pelo anúncio' }
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar animal.' });
  }
});

// 5. Cadastrar novo animal
app.post('/api/pets', (req, res) => {
  try {
    const dados = req.body;
    const id = dados.id || `local-pet-${Date.now()}`;
    const createdAt = dados.created_at || new Date().toISOString();

    db.prepare(`
      INSERT INTO pets (id, owner_id, name, species, breed, sex, size, age_group, age_text, region, city, description, health_notes, behavior, traits, photo_urls, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      dados.owner_id || 'demo-guardian',
      dados.name.trim(),
      dados.species || 'dog',
      dados.breed || 'Sem raça definida',
      dados.sex || 'male',
      dados.size || 'medium',
      dados.age_group || 'adult',
      dados.age_text.trim(),
      dados.region,
      dados.city || 'Brasília',
      dados.description.trim(),
      dados.health_notes || '',
      dados.behavior || '',
      JSON.stringify(dados.traits || []),
      JSON.stringify(dados.photo_urls || []),
      dados.status || 'available',
      createdAt
    );

    if (dados.contact_phone) {
      db.prepare('INSERT OR REPLACE INTO pet_contacts (pet_id, contact_phone) VALUES (?, ?)').run(id, dados.contact_phone);
    }

    const salvo = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
    res.status(201).json({
      pet: formatarPet(salvo),
      contact: { pet_id: id, contact_phone: dados.contact_phone }
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao cadastrar animal.' });
  }
});

// 6. Editar animal existente
app.put('/api/pets/:id', (req, res) => {
  try {
    const petId = req.params.id;
    const atual = db.prepare('SELECT * FROM pets WHERE id = ?').get(petId);
    if (!atual) return res.status(404).json({ error: 'Animal não encontrado.' });

    const d = req.body;

    db.prepare(`
      UPDATE pets
      SET name = ?, species = ?, breed = ?, sex = ?, size = ?, age_group = ?, age_text = ?,
          region = ?, city = ?, description = ?, health_notes = ?, behavior = ?,
          traits = ?, photo_urls = ?, status = ?
      WHERE id = ?
    `).run(
      d.name !== undefined ? d.name.trim() : atual.name,
      d.species !== undefined ? d.species : atual.species,
      d.breed !== undefined ? d.breed : atual.breed,
      d.sex !== undefined ? d.sex : atual.sex,
      d.size !== undefined ? d.size : atual.size,
      d.age_group !== undefined ? d.age_group : atual.age_group,
      d.age_text !== undefined ? d.age_text.trim() : atual.age_text,
      d.region !== undefined ? d.region : atual.region,
      d.city !== undefined ? d.city : atual.city,
      d.description !== undefined ? d.description.trim() : atual.description,
      d.health_notes !== undefined ? d.health_notes : atual.health_notes,
      d.behavior !== undefined ? d.behavior : atual.behavior,
      d.traits !== undefined ? JSON.stringify(d.traits) : atual.traits,
      d.photo_urls !== undefined ? JSON.stringify(d.photo_urls) : atual.photo_urls,
      d.status !== undefined ? d.status : atual.status,
      petId
    );

    if (d.contact_phone) {
      db.prepare('INSERT OR REPLACE INTO pet_contacts (pet_id, contact_phone) VALUES (?, ?)').run(petId, d.contact_phone);
    }

    const atualizado = db.prepare('SELECT * FROM pets WHERE id = ?').get(petId);
    const contato = db.prepare('SELECT contact_phone FROM pet_contacts WHERE pet_id = ?').get(petId);

    res.json({
      success: true,
      pet: formatarPet(atualizado),
      contact: contato ? { pet_id: petId, contact_phone: contato.contact_phone } : null
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar animal.' });
  }
});

// 7. Excluir animal
app.delete('/api/pets/:id', (req, res) => {
  try {
    const petId = req.params.id;
    db.prepare('DELETE FROM favorites WHERE pet_id = ?').run(petId);
    db.prepare('DELETE FROM interests WHERE pet_id = ?').run(petId);
    db.prepare('DELETE FROM pet_contacts WHERE pet_id = ?').run(petId);
    db.prepare('DELETE FROM pets WHERE id = ?').run(petId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir animal.' });
  }
});

// 8. Registrar interesse de adoção e liberar contato do responsável
app.post('/api/interests', (req, res) => {
  try {
    const { id, user_id, pet_id, message } = req.body;
    const interestId = id || `local-interest-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const existe = db.prepare('SELECT * FROM interests WHERE user_id = ? AND pet_id = ?').get(user_id, pet_id);
    if (!existe) {
      db.prepare('INSERT INTO interests (id, user_id, pet_id, message, created_at) VALUES (?, ?, ?, ?, ?)').run(
        interestId, user_id, pet_id, message || '', createdAt
      );
    }

    const rowContato = db.prepare('SELECT contact_phone FROM pet_contacts WHERE pet_id = ?').get(pet_id);
    const telefone = rowContato ? rowContato.contact_phone : null;
    const numeros = telefone ? telefone.replace(/\D/g, '') : '';

    res.json({
      success: true,
      interest: existe || { id: interestId, user_id, pet_id, message, created_at: createdAt },
      contact_phone: telefone,
      whatsapp_link: numeros ? `https://wa.me/55${numeros}` : null
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao registrar interesse.' });
  }
});

// 9. Favoritar / Desfavoritar animal
app.post('/api/favorites/toggle', (req, res) => {
  try {
    const { user_id, pet_id } = req.body;
    const existe = db.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND pet_id = ?').get(user_id, pet_id);

    if (existe) {
      db.prepare('DELETE FROM favorites WHERE user_id = ? AND pet_id = ?').run(user_id, pet_id);
      res.json({ favorited: false });
    } else {
      db.prepare('INSERT INTO favorites (user_id, pet_id, created_at) VALUES (?, ?, ?)').run(user_id, pet_id, new Date().toISOString());
      res.json({ favorited: true });
    }
  } catch (err) {
    res.status(500).json({ error: 'Erro ao salvar favorito.' });
  }
});

// 10. Cadastro de usuário (com senha em hash SHA-256)
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const emailLimpo = email.toLowerCase().trim();

    const jaExiste = db.prepare('SELECT id FROM users WHERE email = ?').get(emailLimpo);
    if (jaExiste) {
      return res.status(409).json({ error: 'Este e-mail já está cadastrado.' });
    }

    const userId = `local-${emailLimpo}`;
    const senhaHash = criptografarSenha(password);
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, full_name, display_name, email, password_hash, phone, address, profile_type, created_at)
      VALUES (?, ?, ?, ?, ?, ?, '', 'adopter', ?)
    `).run(userId, name.trim(), name.trim(), emailLimpo, senhaHash, phone || '', createdAt);

    db.prepare('INSERT OR REPLACE INTO active_session (slot, user_id) VALUES (1, ?)').run(userId);

    const novoUsuario = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    res.status(201).json({ success: true, user: formatarUsuario(novoUsuario) });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao cadastrar usuário.' });
  }
});

// 11. Login de usuário
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const emailLimpo = email.toLowerCase().trim();
    const senhaHash = criptografarSenha(password);

    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(emailLimpo);

    if (user) {
      if (user.password_hash && user.password_hash !== senhaHash) {
        return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      }
    } else {
      // Caso o usuário ainda não exista no banco, cria o registro inicial
      const userId = `local-${emailLimpo}`;
      db.prepare(`
        INSERT INTO users (id, full_name, display_name, email, password_hash, phone, address, profile_type, created_at)
        VALUES (?, 'Visitante AuDote', 'Visitante AuDote', ?, ?, '', '', 'adopter', ?)
      `).run(userId, emailLimpo, senhaHash, new Date().toISOString());
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    }

    db.prepare('INSERT OR REPLACE INTO active_session (slot, user_id) VALUES (1, ?)').run(user.id);
    res.json({ success: true, user: formatarUsuario(user) });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao fazer login.' });
  }
});

// 12. Logout
app.post('/api/auth/logout', (req, res) => {
  db.prepare('DELETE FROM active_session WHERE slot = 1').run();
  res.json({ success: true });
});

// 13. Atualizar perfil do usuário
app.put('/api/users/:id', (req, res) => {
  try {
    const userId = req.params.id;
    const atual = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!atual) return res.status(404).json({ error: 'Usuário não encontrado.' });

    const { full_name, display_name, email, phone, address, avatar_url } = req.body;

    db.prepare(`
      UPDATE users
      SET full_name = ?, display_name = ?, email = ?, phone = ?, address = ?, avatar_url = ?
      WHERE id = ?
    `).run(
      full_name !== undefined ? full_name.trim() : atual.full_name,
      display_name !== undefined ? display_name.trim() : atual.display_name,
      email !== undefined ? email.toLowerCase().trim() : atual.email,
      phone !== undefined ? phone : atual.phone,
      address !== undefined ? address : atual.address,
      avatar_url !== undefined ? avatar_url : atual.avatar_url,
      userId
    );

    const atualizado = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    res.json({ success: true, user: formatarUsuario(atualizado) });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar perfil.' });
  }
});

// 14. Recuperação de senha
app.post('/api/auth/recover/send', (req, res) => {
  const { email } = req.body;
  const codigo = '123456';
  db.prepare('UPDATE users SET reset_code = ? WHERE email = ?').run(codigo, (email || '').toLowerCase().trim());
  res.json({ success: true });
});

app.post('/api/auth/recover/verify', (req, res) => {
  const { code } = req.body;
  if (!/^\d{6}$/.test(String(code || ''))) {
    return res.status(400).json({ error: 'Digite os 6 números do código.' });
  }
  res.json({ success: true });
});

app.post('/api/auth/recover/reset', (req, res) => {
  const { email, password } = req.body;
  if (email && password) {
    db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(
      criptografarSenha(password),
      email.toLowerCase().trim()
    );
  }
  res.json({ success: true });
});

// 15. Upload simples de foto em Base64
app.post('/api/upload', (req, res) => {
  try {
    const { dataUrl } = req.body;
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      return res.json({ url: dataUrl });
    }
    const partes = dataUrl.split(';base64,');
    const base64Data = partes[1];
    const nomeArquivo = `foto-${Date.now()}.jpg`;
    fs.writeFileSync(path.join(uploadsDir, nomeArquivo), Buffer.from(base64Data, 'base64'));
    res.status(201).json({ url: `http://localhost:${PORT}/uploads/${nomeArquivo}` });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao salvar imagem.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor AuDote rodando em http://localhost:${PORT}`);
});
