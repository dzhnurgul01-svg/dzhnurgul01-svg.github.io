import { FormEvent, useEffect, useState } from 'react';
import { LogOut, Package, User, X } from 'lucide-react';
import { AuthUser, OrderRecord } from '../types/artwork';
import { SignupResult } from '../lib/devEngineClient';
import { formatPriceRub } from '../utils/format';

interface AuthModalProps {
  isOpen: boolean;
  apiReady: boolean;
  user: AuthUser | null;
  orders: OrderRecord[];
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<AuthUser>;
  onSignUp: (
    email: string,
    password: string,
    fullName?: string,
    phone?: string
  ) => Promise<SignupResult>;
  onSignOut: () => Promise<void>;
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  new: 'Принят в работу',
  confirmed: 'Подтверждён',
  shipped: 'Передан в доставку',
  delivered: 'Доставлен',
};

export function AuthModal({
  isOpen,
  apiReady,
  user,
  orders,
  onClose,
  onSignIn,
  onSignUp,
  onSignOut,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await onSignIn(email.trim(), password);
        setPassword('');
      } else {
        const res = await onSignUp(
          email.trim(),
          password,
          fullName.trim(),
          phone.trim()
        );
        if (res.needsEmailConfirmation) {
          setInfoMsg(
            res.message ||
              'Регистрация выполнена. Подтвердите электронную почту по ссылке из письма.'
          );
          setMode('login');
        }
        setPassword('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Не удалось выполнить запрос');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Личный кабинет коллекционера"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-[#EAEAEA] p-6 sm:p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно кабинета"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center border border-[#E5E5E5] text-[#555555] hover:text-[#111111] hover:border-[#111111] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>

        {user ? (
          <div className="space-y-6">
            <div className="pr-10">
              <p className="text-xs uppercase tracking-[0.1em] text-[#737373]">
                Личный кабинет · Elvit
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#111111]">
                Профиль коллекционера
              </h2>
            </div>

            <div className="p-4 bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-[#111111] text-white flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#111111] truncate">
                    {user.email}
                  </div>
                  <div className="text-xs text-[#666666] mt-0.5">
                    {user.email_verified ? 'Почта подтверждена' : 'Аккаунт активен'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await onSignOut();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#555555] hover:text-[#111111] border border-[#E5E5E5] hover:border-[#111111] transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Выйти</span>
              </button>
            </div>

            {/* Order History */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] pb-2.5 border-b border-[#EAEAEA]">
                Ваши заказы ({orders.length})
              </h3>

              {orders.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#666666]">
                  <Package className="w-7 h-7 mx-auto mb-2 text-[#A3A3A3]" strokeWidth={1.25} />
                  У вас пока нет оформленных заказов.
                </div>
              ) : (
                <ul className="divide-y divide-[#EAEAEA]">
                  {orders.map((order) => (
                    <li key={order.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[#111111] tabular-nums">
                          Заказ #{order.order_number}
                        </div>
                        <div className="text-xs text-[#666666] mt-0.5">
                          {new Date(order.created_at).toLocaleDateString('ru-RU')} · г.{' '}
                          {order.city} · {ORDER_STATUS_LABELS[order.status] || order.status}
                        </div>
                      </div>
                      <div className="tabular-nums text-sm font-semibold text-[#111111] shrink-0">
                        {formatPriceRub(order.total_amount)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] transition-colors cursor-pointer"
            >
              Перейти в галерею
            </button>
          </div>
        ) : (
          <div>
            <div className="pr-10">
              <p className="text-xs uppercase tracking-[0.1em] text-[#737373]">
                Личный кабинет · Elvit
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#111111]">
                {mode === 'login' ? 'Вход в галерею' : 'Регистрация'}
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                Авторизация позволяет синхронизировать понравившиеся картины, корзину и историю
                заказов между устройствами.
              </p>
            </div>

            {!apiReady ? (
              <div className="mt-6 p-4 bg-[#FAFAFA] border border-[#EAEAEA] text-sm text-[#555555] leading-relaxed">
                Серверная авторизация станет активна сразу после подключения публичного ключа
                проекта. Сейчас лайки и корзина работают локально в вашем браузере.
              </div>
            ) : (
              <>
                {/* Mode Tabs */}
                <div className="mt-6 grid grid-cols-2 border border-[#E5E5E5]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg('');
                    }}
                    className={`py-2.5 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                      mode === 'login'
                        ? 'bg-[#111111] text-white'
                        : 'bg-white text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    Вход
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setErrorMsg('');
                    }}
                    className={`py-2.5 text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-[#111111] text-white'
                        : 'bg-white text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    Регистрация
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {errorMsg && (
                    <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                      {errorMsg}
                    </div>
                  )}
                  {infoMsg && (
                    <div className="p-3 bg-[#FAFAFA] border border-[#111111] text-xs text-[#111111]">
                      {infoMsg}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="auth-fullname"
                          className="block text-xs font-medium text-[#111111] mb-1.5"
                        >
                          Имя
                        </label>
                        <input
                          id="auth-fullname"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Анна"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="auth-phone"
                          className="block text-xs font-medium text-[#111111] mb-1.5"
                        >
                          Телефон
                        </label>
                        <input
                          id="auth-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+7 (999) 000-00-00"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-medium text-[#111111] mb-1.5"
                    >
                      Электронная почта *
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="collector@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-medium text-[#111111] mb-1.5"
                    >
                      Пароль *
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Минимум 6 символов"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E5] focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 text-sm font-medium bg-[#111111] text-white hover:bg-[#2B2B2B] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Подождите...'
                      : mode === 'login'
                        ? 'Войти'
                        : 'Создать аккаунт'}
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
