import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  AuthUser,
  CartItem,
  CheckoutFormData,
  OrderConfirmation,
} from '../types/artwork';
import { PlaceOrderPayload } from '../lib/devEngineClient';
import { formatPriceRub } from '../utils/format';
import { ArtworkImage } from './ArtworkImage';

interface CartDrawerProps {
  isOpen: boolean;
  apiReady: boolean;
  user: AuthUser | null;
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQuantity: (artworkId: number, delta: number) => void;
  onRemoveItem: (artworkId: number) => void;
  onSubmitOrder: (payload: PlaceOrderPayload) => Promise<OrderConfirmation>;
  onOpenAuth: () => void;
}

const FREE_SHIPPING_THRESHOLD = 40000;
const SHIPPING_FEE = 2500;

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  address: '',
  comment: '',
};

export function CartDrawer({
  isOpen,
  apiReady,
  user,
  items,
  subtotal,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitOrder,
  onOpenAuth,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [formData, setFormData] = useState<CheckoutFormData>(INITIAL_FORM);
  const [formError, setFormError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (user?.email && !formData.email) {
      setFormData((prev) => ({ ...prev, email: user.email }));
    }
  }, [user?.email, formData.email]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingCost = isFreeShipping ? 0 : SHIPPING_FEE;
  const totalAmount = subtotal + shippingCost;
  const requiresLoginForServerCheckout = apiReady && !user;

  const handleCheckoutSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !formData.fullName.trim() ||
      !formData.phone.trim() ||
      !formData.city.trim() ||
      !formData.address.trim()
    ) {
      setFormError('Пожалуйста, заполните имя, телефон, город и адрес доставки.');
      return;
    }

    if (requiresLoginForServerCheckout) {
      setFormError('Войдите в аккаунт или зарегистрируйтесь, чтобы оформить заказ.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const orderResult = await onSubmitOrder({
        customer_name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        city: formData.city.trim(),
        address: formData.address.trim(),
        comment: formData.comment.trim(),
        items: items.map((item) => ({
          artwork_id: item.artwork.id,
          qty: item.quantity,
        })),
      });

      setConfirmation(orderResult);
      setFormData(INITIAL_FORM);
      setStep('confirmed');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Не удалось оформить заказ. Попробуйте ещё раз.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Корзина покупок"
      className="fixed inset-0 z-50 flex justify-end bg-[#111111]/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white border-l border-[#EAEAEA] flex flex-col shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#EAEAEA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Вернуться в корзину"
                className="p-1.5 text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
            <h2 className="font-serif text-2xl font-medium text-[#111111]">
              {step === 'cart' && 'Корзина'}
              {step === 'checkout' && 'Оформление заказа'}
              {step === 'confirmed' && 'Заказ подтверждён'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть корзину"
            className="w-9 h-9 flex items-center justify-center text-[#555555] hover:text-[#111111] border border-[#E5E5E5] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'confirmed' && confirmation && (
            <div className="py-8 space-y-6">
              <div className="w-12 h-12 bg-[#111111] text-white flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
              </div>

              <div>
                <p className="text-xs text-[#737373] tabular-nums">
                  Заказ #{confirmation.orderNumber} · {confirmation.createdAt}
                </p>
                <h3 className="mt-2 font-serif text-3xl font-medium text-[#111111]">
                  Благодарим за заказ, {confirmation.customerName}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#555555]">
                  Мы бережно подготовим ваши картины к отправке в защитном деревянном коробе и
                  свяжемся с вами для согласования удобного времени курьерской доставки в г.{' '}
                  {confirmation.city}.
                </p>
              </div>

              <div className="p-4 bg-[#FAFAFA] border border-[#EAEAEA] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#555555]">Количество работ</span>
                  <span className="tabular-nums font-medium text-[#111111]">
                    {confirmation.itemsCount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555555]">Итого к оплате</span>
                  <span className="tabular-nums font-semibold text-[#111111]">
                    {formatPriceRub(confirmation.totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  onClose();
                }}
                className="w-full py-3.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
              >
                Вернуться в галерею
              </button>
            </div>
          )}

          {step === 'cart' && items.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#A3A3A3] mb-4" strokeWidth={1.25} />
              <p className="font-serif text-2xl text-[#111111]">Ваша корзина пуста</p>
              <p className="mt-2 text-sm text-[#555555] max-w-xs">
                Выберите авторскую картину из войлока в каталоге, чтобы оформить заказ.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
              >
                Перейти к работам
              </button>
            </div>
          )}

          {step === 'cart' && items.length > 0 && (
            <div className="space-y-5">
              {/* Complimentary Shipping Notice */}
              <div className="p-3.5 bg-[#FAFAFA] border border-[#EAEAEA] text-xs text-[#444444] leading-relaxed">
                {isFreeShipping ? (
                  <span>
                    Для вашего заказа действует{' '}
                    <strong className="font-semibold text-[#111111]">
                      бесплатная застрахованная доставка
                    </strong>{' '}
                    в галерейной упаковке.
                  </span>
                ) : (
                  <span>
                    Добавьте работы ещё на{' '}
                    <strong className="tabular-nums font-semibold text-[#111111]">
                      {formatPriceRub(FREE_SHIPPING_THRESHOLD - subtotal)}
                    </strong>{' '}
                    для бесплатной доставки.
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#EAEAEA]">
                {items.map(({ artwork, quantity }) => (
                  <li key={artwork.id} className="py-4 flex gap-4">
                    <div className="w-24 aspect-[4/3] bg-[#F5F5F3] border border-[#EAEAEA] overflow-hidden shrink-0">
                      <ArtworkImage
                        src={artwork.imageUrl}
                        alt={artwork.title}
                        title={artwork.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif text-lg font-medium text-[#111111] leading-snug italic">
                            {artwork.title}
                          </h3>
                          <p className="text-xs text-[#737373] mt-0.5 tabular-nums">
                            {artwork.category} · {artwork.dimensions}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(artwork.id)}
                          aria-label={`Удалить «${artwork.title}» из корзины`}
                          className="text-[#737373] hover:text-[#111111] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#E5E5E5] bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(artwork.id, -1)}
                            aria-label="Уменьшить количество"
                            className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-[#111111] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums text-[#111111]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(artwork.id, 1)}
                            aria-label="Увеличить количество"
                            className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-[#111111] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>

                        <div className="tabular-nums text-sm font-semibold text-[#111111]">
                          {formatPriceRub(artwork.price * quantity)}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 'checkout' && (
            <form id="elvit-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {requiresLoginForServerCheckout && (
                <div className="p-4 bg-[#FAFAFA] border border-[#111111] space-y-3">
                  <p className="text-xs text-[#111111] leading-relaxed">
                    Для сохранения заказа в базе и отслеживания статуса необходимо войти в личный
                    кабинет.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="w-full py-2.5 text-xs font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
                  >
                    Войти или зарегистрироваться
                  </button>
                </div>
              )}

              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#111111] mb-1.5">
                  Имя и фамилия *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Анна Соколова"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#111111] mb-1.5">
                    Телефон *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+7 (999) 123-45-67"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-[#111111] mb-1.5">
                    Электронная почта
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-[#111111] mb-1.5">
                  Город доставки *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Москва"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-[#111111] mb-1.5">
                  Адрес доставки *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Улица, дом, квартира"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="checkout-comment" className="block text-xs font-medium text-[#111111] mb-1.5">
                  Пожелания к упаковке или креплению
                </label>
                <textarea
                  id="checkout-comment"
                  rows={2}
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  placeholder="Например, подарочная открытка или скрытый тросовый подвес"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-6 border-t border-[#EAEAEA] bg-[#FAFAFA] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#555555]">
                <span>Картины</span>
                <span className="tabular-nums text-[#111111]">{formatPriceRub(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#555555]">
                <span>Бережная доставка</span>
                <span className="tabular-nums text-[#111111]">
                  {shippingCost === 0 ? 'Бесплатно' : formatPriceRub(shippingCost)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#EAEAEA] flex justify-between font-semibold text-base text-[#111111]">
                <span>Итого</span>
                <span className="tabular-nums">{formatPriceRub(totalAmount)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
              >
                Перейти к оформлению
              </button>
            ) : (
              <button
                type="submit"
                form="elvit-checkout-form"
                disabled={isSubmitting || requiresLoginForServerCheckout}
                className="w-full py-3.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isSubmitting
                  ? 'Оформление заказа...'
                  : `Подтвердить заказ · ${formatPriceRub(totalAmount)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
