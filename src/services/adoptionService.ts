import { Platform } from 'react-native';
import { AppSnapshot, Pet, PetDraft, PetFilters, Profile, PublicProfile } from '../types';
import { createDemoSnapshot, publicGuardians } from './demoData';
import { isBrazilPhone, isEmail, validatePassword } from '../utils/validation';

// Define a URL da API (localhost na Web/iOS ou 10.0.2.2 no Emulador Android)
export const API_URL = Platform.OS === 'android'
  ? 'http://10.0.2.2:3000/api'
  : 'http://localhost:3000/api';

let state: AppSnapshot = createDemoSnapshot();
let emailRecuperacao = '';

function copy(): AppSnapshot {
  return JSON.parse(JSON.stringify(state));
}

function requireSession() {
  if (!state.signedIn || !state.profile) {
    throw new Error('Entre em uma sessão demonstrativa para continuar.');
  }
  return state.profile;
}

// Função simples para chamar o servidor Back-End (Node.js + SQLite)
async function chamarApi(rota: string, metodo = 'GET', dados?: any) {
  try {
    const resposta = await fetch(`${API_URL}${rota}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: dados ? JSON.stringify(dados) : undefined,
    });
    const json = await resposta.json().catch(() => null);
    return { ok: resposta.ok, status: resposta.status, dados: json };
  } catch {
    return { ok: false, status: 0, dados: null };
  }
}

export const adoptionService = {
  // Carrega os animais, favoritos, interesses, contatos e sessão salvos no SQLite
  async initialize(): Promise<AppSnapshot> {
    const res = await chamarApi('/snapshot');
    if (res.ok && res.dados && Array.isArray(res.dados.pets)) {
      state = {
        pets: res.dados.pets,
        favorites: res.dados.favorites || [],
        interests: res.dados.interests || [],
        contacts: res.dados.contacts || [],
        profile: res.dados.profile || null,
        signedIn: Boolean(res.dados.signedIn && res.dados.profile),
      };
    }
    return copy();
  },

  async signIn(email: string, password: string): Promise<AppSnapshot> {
    if (!isEmail(email) || validatePassword(password)) {
      throw new Error('Informe um e-mail válido e uma senha com pelo menos 8 caracteres.');
    }

    const emailLimpo = email.trim().toLowerCase();
    const res = await chamarApi('/auth/login', 'POST', { email: emailLimpo, password });

    if (!res.ok && res.status > 0) {
      throw new Error(res.dados?.error || 'E-mail ou senha incorretos.');
    }

    if (res.ok && res.dados?.user) {
      state.profile = res.dados.user;
    } else {
      state.profile = {
        id: `local-${emailLimpo}`,
        full_name: 'Visitante AuDote',
        display_name: 'Visitante AuDote',
        email: emailLimpo,
        phone: '',
        address: '',
        profile_type: 'adopter',
        created_at: new Date().toISOString(),
      };
    }

    state.signedIn = true;
    return copy();
  },

  async signUp(input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmation: string;
    accepted: boolean;
  }): Promise<AppSnapshot> {
    if (!input.name.trim()) throw new Error('Informe seu nome.');
    if (!isEmail(input.email)) throw new Error('Informe um e-mail válido.');
    if (!isBrazilPhone(input.phone)) throw new Error('Informe um telefone brasileiro com DDD.');
    const passwordError = validatePassword(input.password, input.confirmation);
    if (passwordError) throw new Error(passwordError);
    if (!input.accepted) throw new Error('Aceite os Termos e a Política de Privacidade.');

    const emailLimpo = input.email.trim().toLowerCase();
    const res = await chamarApi('/auth/register', 'POST', {
      name: input.name.trim(),
      email: emailLimpo,
      phone: input.phone,
      password: input.password,
    });

    if (!res.ok && res.status > 0) {
      throw new Error(res.dados?.error || 'Erro ao cadastrar usuário.');
    }

    state.profile = res.dados?.user ?? {
      id: `local-${emailLimpo}`,
      email: emailLimpo,
      full_name: input.name.trim(),
      display_name: input.name.trim(),
      phone: input.phone,
      address: '',
      profile_type: 'adopter',
      created_at: new Date().toISOString(),
    };

    state.signedIn = true;
    return copy();
  },

  async signOut(): Promise<AppSnapshot> {
    await chamarApi('/auth/logout', 'POST');
    state.signedIn = false;
    return copy();
  },

  async updateProfile(values: Partial<Pick<Profile, 'full_name' | 'display_name' | 'email' | 'phone' | 'address' | 'avatar_url'>>): Promise<AppSnapshot> {
    const profile = requireSession();
    if (values.email !== undefined && !isEmail(values.email)) throw new Error('Informe um e-mail válido.');
    if (values.phone !== undefined && !isBrazilPhone(values.phone)) throw new Error('Informe um telefone brasileiro com DDD.');
    if (values.full_name !== undefined && !values.full_name.trim()) throw new Error('O nome não pode ficar vazio.');

    const res = await chamarApi(`/users/${encodeURIComponent(profile.id)}`, 'PUT', values);
    state.profile = res.dados?.user ?? { ...profile, ...values };
    return copy();
  },

  async toggleFavorite(petId: string): Promise<AppSnapshot> {
    const profile = requireSession();
    const exists = state.favorites.some(item => item.user_id === profile.id && item.pet_id === petId);
    state.favorites = exists
      ? state.favorites.filter(item => !(item.user_id === profile.id && item.pet_id === petId))
      : [...state.favorites, { user_id: profile.id, pet_id: petId }];

    await chamarApi('/favorites/toggle', 'POST', { user_id: profile.id, pet_id: petId });
    return copy();
  },

  async savePet(draft: PetDraft, petId?: string): Promise<AppSnapshot> {
    const profile = requireSession();
    if (!draft.name.trim() || !draft.region || !draft.age_text.trim() || !draft.description.trim() || !isBrazilPhone(draft.contact_phone) || !draft.photo_urls.length) {
      throw new Error('Preencha nome, região, idade, biografia, telefone com DDD e ao menos uma foto.');
    }
    const current = state.pets.find(pet => pet.id === petId);
    if (petId && (!current || current.owner_id !== profile.id)) {
      throw new Error('Somente o responsável pode editar este anúncio.');
    }

    const { contact_phone, ...fields } = draft;
    const idFinal = petId ?? `local-pet-${Date.now()}`;
    const pet: Pet = {
      ...fields,
      name: fields.name.trim(),
      id: idFinal,
      owner_id: profile.id,
      created_at: current?.created_at ?? new Date().toISOString(),
    };

    if (!petId) {
      await chamarApi('/pets', 'POST', { ...pet, contact_phone });
      state.pets = [pet, ...state.pets];
    } else {
      await chamarApi(`/pets/${encodeURIComponent(petId)}`, 'PUT', { ...pet, contact_phone });
      state.pets = state.pets.map(item => (item.id === pet.id ? pet : item));
    }

    state.contacts = [
      ...state.contacts.filter(contact => contact.pet_id !== pet.id),
      { pet_id: pet.id, contact_phone },
    ];
    return copy();
  },

  async deletePet(petId: string): Promise<AppSnapshot> {
    const profile = requireSession();
    const current = state.pets.find(pet => pet.id === petId);
    if (!current || current.owner_id !== profile.id) {
      throw new Error('Somente o responsável pode excluir este anúncio.');
    }

    await chamarApi(`/pets/${encodeURIComponent(petId)}`, 'DELETE');

    state.pets = state.pets.filter(pet => pet.id !== petId);
    state.favorites = state.favorites.filter(item => item.pet_id !== petId);
    state.interests = state.interests.filter(item => item.pet_id !== petId);
    state.contacts = state.contacts.filter(item => item.pet_id !== petId);
    return copy();
  },

  async registerInterest(petId: string, message: string): Promise<AppSnapshot> {
    const profile = requireSession();
    const pet = state.pets.find(item => item.id === petId);
    if (!pet || pet.status !== 'available') throw new Error('Este animal não está disponível para novos interesses.');
    if (pet.owner_id === profile.id) throw new Error('Este anúncio já é seu.');

    const interestId = `local-interest-${Date.now()}`;
    const res = await chamarApi('/interests', 'POST', {
      id: interestId,
      user_id: profile.id,
      pet_id: petId,
      message,
    });

    if (!state.interests.some(item => item.user_id === profile.id && item.pet_id === petId)) {
      state.interests.push({
        id: interestId,
        user_id: profile.id,
        pet_id: petId,
        message,
        created_at: new Date().toISOString(),
      });
    }

    if (res.dados?.contact_phone) {
      state.contacts = [
        ...state.contacts.filter(c => c.pet_id !== petId),
        { pet_id: petId, contact_phone: res.dados.contact_phone },
      ];
    }
    return copy();
  },

  async sendRecoveryCode(email: string): Promise<void> {
    if (!isEmail(email)) throw new Error('Informe um e-mail válido.');
    emailRecuperacao = email.trim().toLowerCase();
    await chamarApi('/auth/recover/send', 'POST', { email: emailRecuperacao });
  },

  async verifyRecoveryCode(code: string): Promise<void> {
    if (!/^\d{6}$/.test(code)) throw new Error('Digite os seis números do código demonstrativo.');
    await chamarApi('/auth/recover/verify', 'POST', { email: emailRecuperacao, code });
  },

  async resetPassword(password: string, confirmation: string): Promise<void> {
    const error = validatePassword(password, confirmation);
    if (error) throw new Error(error);
    await chamarApi('/auth/recover/reset', 'POST', { email: emailRecuperacao, password });
  },

  async getPublicGuardian(ownerId: string): Promise<PublicProfile> {
    if (state.profile?.id === ownerId) {
      const { id, display_name, organization_name, avatar_url } = state.profile;
      return { id, display_name, organization_name, avatar_url };
    }
    return publicGuardians.find(item => item.id === ownerId) ?? { id: ownerId, display_name: 'Responsável pelo anúncio' };
  },

  async getContact(petId: string): Promise<string | null> {
    const profile = requireSession();
    if (!state.interests.some(item => item.user_id === profile.id && item.pet_id === petId)) {
      throw new Error('Registre seu interesse antes de visualizar o contato.');
    }
    return state.contacts.find(item => item.pet_id === petId)?.contact_phone ?? null;
  },
};

export function filterPets(pets: Pet[], query: string, filters: PetFilters) {
  return pets.filter(pet =>
    pet.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')) &&
    (!filters.species || pet.species === filters.species) &&
    (!filters.age_group || pet.age_group === filters.age_group) &&
    (!filters.sex || pet.sex === filters.sex) &&
    (!filters.size || pet.size === filters.size) &&
    (!filters.region || pet.region === filters.region) &&
    filters.traits.every(trait => pet.traits.includes(trait))
  );
}
