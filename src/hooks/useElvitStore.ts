import { useCallback, useEffect, useMemo, useState } from 'react';
import { ARTWORKS } from '../data/artworks';
import {
  addLikeToApi,
  checkApiHealth,
  clearCartItemsFromApi,
  fetchArtworksFromApi,
  fetchCurrentUser,
  fetchUserCartFromApi,
  fetchUserLikesFromApi,
  fetchUserOrdersFromApi,
  insertCartItemToApi,
  isApiConfigured,
  loginUser,
  logoutUser,
  placeOrderViaFunction,
  PlaceOrderPayload,
  removeCartItemFromApi,
  removeLikeFromApi,
  signupUser,
  updateCartItemQtyInApi,
} from '../lib/devEngineClient';
import {
  Artwork,
  AuthUser,
  CartItem,
  OrderConfirmation,
  OrderRecord,
} from '../types/artwork';

const CART_STORAGE_KEY = 'elvit_cart_v2';
const LIKES_STORAGE_KEY = 'elvit_likes_v2';

interface StoredCartEntry {
  artworkId: number;
  quantity: number;
}

function readStoredLikes(): number[] {
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is number => typeof id === 'number')
      : [];
  } catch {
    return [];
  }
}

function readStoredCart(catalog: Artwork[]): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const artworkById = new Map(catalog.map((item) => [item.id, item]));
    const items: CartItem[] = [];
    for (const entry of parsed) {
      if (
        typeof entry === 'object' &&
        entry !== null &&
        'artworkId' in entry &&
        'quantity' in entry
      ) {
        const typedEntry = entry as StoredCartEntry;
        const found = artworkById.get(Number(typedEntry.artworkId));
        if (found && typeof typedEntry.quantity === 'number' && typedEntry.quantity > 0) {
          items.push({ artwork: found, quantity: Math.min(typedEntry.quantity, 5) });
        }
      }
    }
    return items;
  } catch {
    return [];
  }
}

export function useElvitStore() {
  const [apiReady, setApiReady] = useState<boolean>(() => isApiConfigured());
  const [artworks, setArtworks] = useState<Artwork[]>(ARTWORKS);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [likedIds, setLikedIds] = useState<number[]>(() => readStoredLikes());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => readStoredCart(ARTWORKS));

  // Verify proxy health & load live catalog on mount
  useEffect(() => {
    let cancelled = false;

    async function bootstrapCatalog() {
      const healthy = await checkApiHealth();
      if (cancelled) return;
      setApiReady(healthy);

      if (!healthy) {
        setIsLoadingCatalog(false);
        return;
      }

      setIsLoadingCatalog(true);
      try {
        const rows = await fetchArtworksFromApi();
        if (!cancelled && rows.length > 0) {
          setArtworks(rows);
        }
      } catch (err) {
        console.warn('[Elvit Store] Не удалось загрузить каталог с сервера, показан локальный:', err);
      } finally {
        if (!cancelled) setIsLoadingCatalog(false);
      }
    }

    void bootstrapCatalog();

    return () => {
      cancelled = true;
    };
  }, []);

  const hydrateAuthenticatedUserData = useCallback(
    async (catalog: Artwork[]) => {
      try {
        const [remoteLikes, remoteCart, remoteOrders] = await Promise.all([
          fetchUserLikesFromApi(),
          fetchUserCartFromApi(),
          fetchUserOrdersFromApi(),
        ]);

        // Merge any guest likes onto server cleanly
        const localLikes = readStoredLikes();
        const missingLikes = localLikes.filter((id) => !remoteLikes.includes(id));
        if (missingLikes.length > 0) {
          await Promise.allSettled(missingLikes.map((id) => addLikeToApi(id)));
        }
        const mergedLikes = Array.from(new Set([...remoteLikes, ...missingLikes]));
        setLikedIds(mergedLikes);

        // Merge any guest cart items onto server cleanly
        const localCart = readStoredCart(catalog);
        const remoteMap = new Map(remoteCart.map((row) => [Number(row.artwork_id), row.qty]));
        for (const item of localCart) {
          if (!remoteMap.has(item.artwork.id)) {
            await insertCartItemToApi(item.artwork.id, item.quantity).catch(() => {});
            remoteMap.set(item.artwork.id, item.quantity);
          }
        }

        const artworkById = new Map(catalog.map((a) => [a.id, a]));
        const hydratedCart: CartItem[] = [];
        for (const [artId, qty] of remoteMap.entries()) {
          const found = artworkById.get(artId);
          if (found) {
            hydratedCart.push({ artwork: found, quantity: Math.min(qty, 5) });
          }
        }
        setCartItems(hydratedCart);
        setOrders(remoteOrders);
      } catch {
        // Ignore hydration errors safely
      }
    },
    []
  );

  // Restore user session on mount when API key is configured
  useEffect(() => {
    if (!apiReady) {
      setIsAuthChecking(false);
      return;
    }

    let cancelled = false;
    fetchCurrentUser()
      .then((currentUser) => {
        if (cancelled) return;
        setUser(currentUser);
        if (currentUser) {
          return hydrateAuthenticatedUserData(artworks);
        }
        return undefined;
      })
      .finally(() => {
        if (!cancelled) setIsAuthChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [apiReady, artworks, hydrateAuthenticatedUserData]);

  // Persist local fallback when guest (or mirror for offline continuity)
  useEffect(() => {
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage errors
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      const compact: StoredCartEntry[] = cartItems.map((item) => ({
        artworkId: item.artwork.id,
        quantity: item.quantity,
      }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const loggedIn = await loginUser(email, password);
      setUser(loggedIn);
      await hydrateAuthenticatedUserData(artworks);
      return loggedIn;
    },
    [artworks, hydrateAuthenticatedUserData]
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName?: string, phone?: string) => {
      const result = await signupUser(email, password, fullName, phone);
      if (result.user) {
        setUser(result.user);
        await hydrateAuthenticatedUserData(artworks);
      }
      return result;
    },
    [artworks, hydrateAuthenticatedUserData]
  );

  const signOut = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setOrders([]);
  }, []);

  const toggleLike = useCallback(
    (artworkId: number) => {
      const currentlyLiked = likedIds.includes(artworkId);
      setLikedIds((prev) =>
        currentlyLiked
          ? prev.filter((id) => id !== artworkId)
          : [...prev, artworkId]
      );

      if (apiReady && user) {
        if (currentlyLiked) {
          removeLikeFromApi(artworkId).catch(() => {
            setLikedIds((prev) =>
              prev.includes(artworkId) ? prev : [...prev, artworkId]
            );
          });
        } else {
          addLikeToApi(artworkId).catch(() => {
            setLikedIds((prev) => prev.filter((id) => id !== artworkId));
          });
        }
      }
    },
    [apiReady, user, likedIds]
  );

  const isLiked = useCallback(
    (artworkId: number) => likedIds.includes(artworkId),
    [likedIds]
  );

  const getLikeCount = useCallback(
    (artwork: Artwork) => artwork.baseLikes + (likedIds.includes(artwork.id) ? 1 : 0),
    [likedIds]
  );

  const addToCart = useCallback(
    (artwork: Artwork) => {
      const existing = cartItems.find((item) => item.artwork.id === artwork.id);
      const nextQty = existing ? Math.min(existing.quantity + 1, 5) : 1;

      setCartItems((prev) => {
        if (existing) {
          return prev.map((item) =>
            item.artwork.id === artwork.id ? { ...item, quantity: nextQty } : item
          );
        }
        return [...prev, { artwork, quantity: 1 }];
      });

      if (apiReady && user) {
        if (existing) {
          updateCartItemQtyInApi(artwork.id, nextQty).catch(() => {});
        } else {
          insertCartItemToApi(artwork.id, 1).catch(() => {});
        }
      }
    },
    [apiReady, user, cartItems]
  );

  const updateCartQuantity = useCallback(
    (artworkId: number, delta: number) => {
      const existing = cartItems.find((item) => item.artwork.id === artworkId);
      if (!existing) return;
      const nextQty = existing.quantity + delta;

      setCartItems((prev) =>
        prev
          .map((item) =>
            item.artwork.id === artworkId
              ? { ...item, quantity: Math.min(nextQty, 5) }
              : item
          )
          .filter((item) => item.quantity > 0)
      );

      if (apiReady && user) {
        if (nextQty <= 0) {
          removeCartItemFromApi(artworkId).catch(() => {});
        } else {
          updateCartItemQtyInApi(artworkId, Math.min(nextQty, 5)).catch(() => {});
        }
      }
    },
    [apiReady, user, cartItems]
  );

  const removeFromCart = useCallback(
    (artworkId: number) => {
      setCartItems((prev) => prev.filter((item) => item.artwork.id !== artworkId));
      if (apiReady && user) {
        removeCartItemFromApi(artworkId).catch(() => {});
      }
    },
    [apiReady, user]
  );

  const clearCart = useCallback(() => {
    const currentIds = cartItems.map((item) => item.artwork.id);
    setCartItems([]);
    if (apiReady && user && currentIds.length > 0) {
      clearCartItemsFromApi(currentIds).catch(() => {});
    }
  }, [apiReady, user, cartItems]);

  const submitOrder = useCallback(
    async (payload: PlaceOrderPayload): Promise<OrderConfirmation> => {
      if (apiReady && user) {
        const res = await placeOrderViaFunction(payload);
        const currentIds = cartItems.map((item) => item.artwork.id);
        setCartItems([]);
        if (currentIds.length > 0) {
          clearCartItemsFromApi(currentIds).catch(() => {});
        }
        fetchUserOrdersFromApi()
          .then(setOrders)
          .catch(() => {});

        return {
          orderNumber: res.order.order_number,
          createdAt: new Date(res.order.created_at).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          customerName: payload.customer_name,
          city: payload.city,
          totalAmount: res.order.total_amount,
          itemsCount: payload.items.reduce((acc, item) => acc + item.qty, 0),
        };
      }

      // Local demo fallback when API key isn't attached yet or guest checkout
      const subtotal = cartItems.reduce(
        (sum, item) => sum + item.artwork.price * item.quantity,
        0
      );
      const shippingCost = subtotal >= 40000 || subtotal === 0 ? 0 : 2500;
      const orderNumber = `ELV-${Math.floor(1000 + Math.random() * 9000)}`;
      const count = cartItems.reduce((acc, item) => acc + item.quantity, 0);
      setCartItems([]);

      return {
        orderNumber,
        createdAt: new Date().toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        customerName: payload.customer_name,
        city: payload.city,
        totalAmount: subtotal + shippingCost,
        itemsCount: count,
      };
    },
    [apiReady, user, cartItems]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.artwork.price * item.quantity, 0),
    [cartItems]
  );

  return {
    apiReady,
    artworks,
    isLoadingCatalog,
    user,
    isAuthChecking,
    orders,
    signIn,
    signUp,
    signOut,
    likedIds,
    likesCount: likedIds.length,
    toggleLike,
    isLiked,
    getLikeCount,
    cartItems,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    submitOrder,
  };
}
