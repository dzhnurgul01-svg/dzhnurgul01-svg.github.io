import {
  Artwork,
  ArtworkCategory,
  ArtworkColorFamily,
  ArtworkSizeBucket,
  AuthTokens,
  AuthUser,
  OrderRecord,
} from '../types/artwork';

const BASE_URL = '/api/engine';

const TOKENS_STORAGE_KEY = 'elvit_auth_tokens_v1';

export function isApiConfigured(): boolean {
  return true;
}

export function getApiBaseUrl(): string {
  return BASE_URL;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch('/api/health', { method: 'GET' });
    if (!response.ok) return false;
    const data = (await response.json()) as { ok?: boolean; configured?: boolean };
    return Boolean(data.ok && data.configured);
  } catch (err) {
    console.warn('[Elvit API] Health check failed:', err);
    return false;
  }
}

export function getStoredTokens(): AuthTokens | null {
  try {
    const raw = window.localStorage.getItem(TOKENS_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'access_token' in parsed &&
      'refresh_token' in parsed
    ) {
      return parsed as AuthTokens;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredTokens(tokens: AuthTokens | null): void {
  try {
    if (!tokens) {
      window.localStorage.removeItem(TOKENS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(tokens));
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface ApiErrorBody {
  error?: string;
  message?: string;
}

function localizeApiError(rawMessage: string, status: number): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid email or password')) {
    return 'Неверный email или пароль.';
  }
  if (lower.includes('already exists') || lower.includes('already registered') || status === 409) {
    return 'Пользователь с таким email уже зарегистрирован. Переключитесь на вкладку «Вход».';
  }
  if (lower.includes('password') && (lower.includes('short') || lower.includes('least') || lower.includes('min'))) {
    return 'Пароль слишком короткий (минимум 6 символов).';
  }
  if (lower.includes('invalid email')) {
    return 'Укажите корректный адрес электронной почты.';
  }
  return rawMessage;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as ApiErrorBody;
    const raw = data.error || data.message || `Ошибка сервера (${response.status})`;
    return localizeApiError(raw, response.status);
  } catch {
    return `Ошибка сервера (${response.status})`;
  }
}

function formatNetworkError(method: string, fullPath: string, err: unknown): Error {
  const detail = err instanceof Error ? err.message : String(err);
  console.error(`[Elvit API] Network failure on ${method} ${BASE_URL}${fullPath}:`, detail);
  return new Error(
    `Нет связи с сервером (${method} ${fullPath}: ${detail}). Обновите страницу и повторите попытку.`
  );
}

let refreshPromise: Promise<AuthTokens | null> | null = null;

async function refreshAccessToken(): Promise<AuthTokens | null> {
  if (refreshPromise) return refreshPromise;

  const current = getStoredTokens();
  if (!current?.refresh_token) {
    return null;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: current.refresh_token }),
      });

      if (!response.ok) {
        saveStoredTokens(null);
        return null;
      }

      const nextTokens = (await response.json()) as AuthTokens;
      saveStoredTokens(nextTokens);
      return nextTokens;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function apiFetch<T>(
  fullPath: string,
  options: RequestInit = {},
  withAuth = false,
  isRetry = false
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (withAuth) {
    const tokens = getStoredTokens();
    if (!tokens?.access_token) {
      throw new Error('Требуется авторизация');
    }
    headers.set('Authorization', `Bearer ${tokens.access_token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${fullPath}`, {
      ...options,
      headers,
    });
  } catch (err) {
    throw formatNetworkError(method, fullPath, err);
  }

  if (response.status === 401 && withAuth && !isRetry) {
    const refreshed = await refreshAccessToken();
    if (refreshed?.access_token) {
      return apiFetch<T>(fullPath, options, true, true);
    }
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    console.error(`[Elvit API] ${method} ${fullPath} -> HTTP ${response.status}: ${message}`);
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch (err) {
    console.error(`[Elvit API] Invalid JSON from ${method} ${fullPath}:`, text.slice(0, 200), err);
    throw new Error('Сервер вернул некорректный формат ответа. Попробуйте обновить страницу.');
  }
}

// --- Auth Endpoints ---

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  console.info(`[Elvit Auth] POST /auth/login (${email})`);
  const result = await apiFetch<AuthTokens & { mfa_required?: boolean }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    false
  );

  if (result.mfa_required) {
    throw new Error('Для этого аккаунта включена двухфакторная аутентификация');
  }

  saveStoredTokens(result);
  const me = await fetchCurrentUser();
  if (!me) {
    throw new Error('Не удалось получить профиль пользователя');
  }
  console.info(`[Elvit Auth] Успешный вход: ${me.email} (${me.id})`);
  return me;
}

export interface SignupResult {
  user: AuthUser | null;
  needsEmailConfirmation: boolean;
  message?: string;
}

export async function signupUser(
  email: string,
  password: string,
  fullName?: string,
  phone?: string
): Promise<SignupResult> {
  const profileData: Record<string, string> = {};
  if (fullName) profileData.name = fullName;
  if (phone) profileData.phone = phone;

  console.info(`[Elvit Auth] POST /auth/signup (${email})`);
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        Object.keys(profileData).length > 0
          ? { email, password, data: profileData }
          : { email, password }
      ),
    });
  } catch (err) {
    throw formatNetworkError('POST', '/auth/signup', err);
  }

  if (!response.ok) {
    const errMsg = await parseErrorMessage(response);
    console.error(`[Elvit Auth] POST /auth/signup -> HTTP ${response.status}: ${errMsg}`);
    throw new Error(errMsg);
  }

  const rawText = await response.text();
  let data: Partial<AuthTokens> & {
    message?: string;
    confirmation_required?: boolean;
  };
  try {
    data = JSON.parse(rawText) as Partial<AuthTokens> & {
      message?: string;
      confirmation_required?: boolean;
    };
  } catch (err) {
    console.error('[Elvit Auth] Invalid JSON from POST /auth/signup:', rawText.slice(0, 200), err);
    throw new Error('Сервер вернул некорректный формат ответа при регистрации.');
  }
  console.info(
    `[Elvit Auth] POST /auth/signup -> HTTP ${response.status}, token=${Boolean(data.access_token)}`
  );

  // Dev Engine returns HTTP 201 with access_token when immediate login is enabled;
  // only require email confirmation if access_token is absent.
  if (!data.access_token) {
    return {
      user: null,
      needsEmailConfirmation: true,
      message:
        data.message ||
        'Аккаунт создан. Проверьте электронную почту для подтверждения регистрации.',
    };
  }

  saveStoredTokens(data as AuthTokens);
  const me = await fetchCurrentUser();
  if (!me) {
    throw new Error('Регистрация прошла, но не удалось загрузить профиль.');
  }
  console.info(`[Elvit Auth] Успешная регистрация и вход: ${me.email}`);
  return {
    user: me,
    needsEmailConfirmation: false,
  };
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const tokens = getStoredTokens();
  if (!tokens?.access_token) {
    return null;
  }
  try {
    return await apiFetch<AuthUser>('/auth/me', { method: 'GET' }, true);
  } catch {
    saveStoredTokens(null);
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  const tokens = getStoredTokens();
  if (tokens?.refresh_token) {
    try {
      await fetch(`${BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: tokens.refresh_token }),
      });
    } catch {
      // Ignore network errors on logout
    }
  }
  saveStoredTokens(null);
}

// --- Artworks Catalog (/rest/v1/artworks) ---

interface DbArtworkRow {
  id: number;
  slug: string;
  title: string;
  artist: string;
  category: string;
  price: number;
  width_cm: number;
  height_cm: number;
  dimensions: string;
  size_bucket: string;
  color_family: string;
  palette_hex: string;
  technique: string;
  technique_short: string;
  materials: string;
  frame: string;
  year: number;
  edition: string;
  curated_pick: boolean;
  short_description: string;
  full_description: string;
  care_note: string;
  image_url: string;
  base_likes: number;
  in_stock: boolean;
  craft_hours: number;
}

function parsePaletteHex(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

function mapDbArtwork(row: DbArtworkRow): Artwork {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    artist: row.artist,
    category: row.category as Exclude<ArtworkCategory, ArtworkCategory.ALL>,
    price: Number(row.price),
    widthCm: Number(row.width_cm),
    heightCm: Number(row.height_cm),
    dimensions: row.dimensions,
    sizeBucket: row.size_bucket as Exclude<ArtworkSizeBucket, ArtworkSizeBucket.ALL>,
    colorFamily: row.color_family as Exclude<ArtworkColorFamily, ArtworkColorFamily.ALL>,
    paletteHex: parsePaletteHex(row.palette_hex),
    technique: row.technique,
    techniqueShort: row.technique_short,
    materials: row.materials,
    frame: row.frame,
    year: Number(row.year),
    edition: row.edition,
    curatedPick: Boolean(row.curated_pick),
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    careNote: row.care_note,
    imageUrl: row.image_url,
    baseLikes: Number(row.base_likes),
    inStock: Boolean(row.in_stock),
    craftHours: Number(row.craft_hours),
  };
}

export async function fetchArtworksFromApi(): Promise<Artwork[]> {
  const rows = await apiFetch<DbArtworkRow[]>(
    '/rest/v1/artworks?order=id.asc',
    { method: 'GET' },
    false
  );
  return rows.map(mapDbArtwork);
}

// --- Artwork Likes (/rest/v1/artwork_likes) ---

interface DbLikeRow {
  id: number;
  artwork_id: number;
}

export async function fetchUserLikesFromApi(): Promise<number[]> {
  const rows = await apiFetch<DbLikeRow[]>(
    '/rest/v1/artwork_likes?select=id,artwork_id',
    { method: 'GET' },
    true
  );
  return rows.map((row) => Number(row.artwork_id));
}

export async function addLikeToApi(artworkId: number): Promise<void> {
  await apiFetch<unknown>(
    '/rest/v1/artwork_likes',
    {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ artwork_id: artworkId }),
    },
    true
  );
}

export async function removeLikeFromApi(artworkId: number): Promise<void> {
  await apiFetch<unknown>(
    `/rest/v1/artwork_likes?artwork_id=eq.${artworkId}`,
    { method: 'DELETE' },
    true
  );
}

// --- Cart Items (/rest/v1/cart_items) ---

export interface DbCartRow {
  id: number;
  artwork_id: number;
  qty: number;
}

export async function fetchUserCartFromApi(): Promise<DbCartRow[]> {
  return apiFetch<DbCartRow[]>(
    '/rest/v1/cart_items?select=id,artwork_id,qty&order=created_at.asc',
    { method: 'GET' },
    true
  );
}

export async function insertCartItemToApi(artworkId: number, qty: number): Promise<void> {
  await apiFetch<unknown>(
    '/rest/v1/cart_items',
    {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ artwork_id: artworkId, qty }),
    },
    true
  );
}

export async function updateCartItemQtyInApi(artworkId: number, qty: number): Promise<void> {
  await apiFetch<unknown>(
    `/rest/v1/cart_items?artwork_id=eq.${artworkId}`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ qty }),
    },
    true
  );
}

export async function removeCartItemFromApi(artworkId: number): Promise<void> {
  await apiFetch<unknown>(
    `/rest/v1/cart_items?artwork_id=eq.${artworkId}`,
    { method: 'DELETE' },
    true
  );
}

export async function clearCartItemsFromApi(artworkIds: number[]): Promise<void> {
  if (artworkIds.length === 0) return;
  await apiFetch<unknown>(
    `/rest/v1/cart_items?artwork_id=in.(${artworkIds.join(',')})`,
    { method: 'DELETE' },
    true
  );
}

// --- Orders (/rest/v1/orders & /functions/v1/place-order) ---

export async function fetchUserOrdersFromApi(): Promise<OrderRecord[]> {
  return apiFetch<OrderRecord[]>(
    '/rest/v1/orders?select=id,order_number,customer_name,city,subtotal,shipping_cost,total_amount,status,created_at&order=created_at.desc',
    { method: 'GET' },
    true
  );
}

export interface PlaceOrderPayload {
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
  items: { artwork_id: number; qty: number }[];
}

export interface PlaceOrderResponse {
  ok: boolean;
  order: OrderRecord;
  items_count: number;
}

export async function placeOrderViaFunction(
  payload: PlaceOrderPayload
): Promise<PlaceOrderResponse> {
  return apiFetch<PlaceOrderResponse>(
    '/functions/v1/place-order',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
}
