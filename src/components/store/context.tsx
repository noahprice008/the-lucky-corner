import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  ShoppingBasket,
  Bell,
  UserRound,
  ShoppingBag,
  MapPin,
  Clock,
  ArrowLeft,
  ArrowRight,
  Globe,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { languages, langInfo } from "@/data/languages";
import { translatePair } from "@/data/lang";
import { LOGO_PNG_URL, LOGO_SRCSET } from "@/lib/brand";
import { QuickShare } from "./quick-share";
import { copy, type CopyKey, type Lang, type Bilingual } from "@/data/translations";
import {
  products,
  users as initialUsers,
  notices as initialNotices,
  sampleOrders,
  type DemoUser,
  type Order,
  type Notice,
} from "@/data/mock";
import { sampleMessages, type InboxMessage } from "@/data/inbox";
import { canAccessAdult, calculateTotal, type PickupSlot } from "@/data/slots";
interface CartItem {
  productId: string;
  qty: number;
}
interface StoreState {
  registeredUsers: DemoUser[];
  setRegisteredUsers: React.Dispatch<React.SetStateAction<DemoUser[]>>;
  specialEnabled: boolean;
  setSpecialEnabled: (value: boolean) => void;
  lang: Lang;
  t: (key: CopyKey) => string;
  tr: (value: Bilingual) => string;
  setLang: (l: Lang) => void;
  cart: CartItem[];
  add: (id: string, qty?: number) => void;
  changeQty: (id: string, qty: number) => void;
  clearCart: () => void;
  user: DemoUser | null;
  setUser: (u: DemoUser | null) => void;
  adultConfirmed: boolean;
  confirmAdult: () => void;
  adultAllowed: boolean;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  slot: PickupSlot | null;
  setSlot: (s: PickupSlot | null) => void;
  discount: string;
  setDiscount: (s: string) => void;
  subtotal: number;
  total: number;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  lastOrder: Order | null;
  setLastOrder: (o: Order) => void;
  notices: Notice[];
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>;
  toast: (s: string) => void;
  stock: Record<string, number>;
  setStock: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  adultVisible: boolean;
  setAdultVisible: (b: boolean) => void;
  prices: Record<string, number>;
  setPrices: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  priceOf: (id: string) => number;
  messages: InboxMessage[];
  sendMessage: (orderId: string, text: string, from: InboxMessage["from"]) => void;
  markAllRead: () => void;
  markThreadRead: (orderId: string) => void;
}
const StoreContext = createContext<StoreState | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [registeredUsers, setRegisteredUsers] = useState(initialUsers);
  const [specialEnabled, setSpecialEnabled] = useState(true);
  const [lang, setLang] = useState<Lang>("he");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUserState] = useState<DemoUser | null>(null);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [slot, setSlot] = useState<PickupSlot | null>(null);
  const [discount, setDiscount] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [notices, setNotices] = useState(initialNotices);
  const [message, setMessage] = useState("");
  const [stock, setStock] = useState<Record<string, number>>(
    Object.fromEntries(products.map((p) => [p.id, p.stock])),
  );
  const [adultVisible, setAdultVisible] = useState(true);
  const [prices, setPrices] = useState<Record<string, number>>(
    Object.fromEntries(products.map((p) => [p.id, p.price])),
  );
  const priceOf = (id: string) => prices[id] ?? products.find((p) => p.id === id)?.price ?? 0;
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const sendMessage = (orderId: string, text: string, from: InboxMessage["from"]) =>
    setMessages((old) => [
      ...old,
      { id: `m${Date.now()}${old.length}`, orderId, from, text, at: new Date().toISOString(), read: from !== "customer" },
    ]);
  const markAllRead = () => setMessages((old) => old.map((m) => ({ ...m, read: true })));
  const markThreadRead = (orderId: string) =>
    setMessages((old) => old.map((m) => (m.orderId === orderId ? { ...m, read: true } : m)));
  const t = (key: CopyKey) => translatePair(lang, copy[key]);
  const tr = (v: Bilingual) => translatePair(lang, v);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("lucky-cart") ?? "[]") as unknown;
      if (Array.isArray(stored))
        setCart(
          stored.filter(
            (v): v is CartItem =>
              typeof v === "object" &&
              v !== null &&
              "productId" in v &&
              typeof v.productId === "string" &&
              products.some((p) => p.id === v.productId) &&
              "qty" in v &&
              typeof v.qty === "number" &&
              Number.isInteger(v.qty) &&
              v.qty > 0,
          ),
        );
    } catch {}
    setHydrated(true);
    const initial = sampleOrders();
    setOrders(initial);
    setMessages(sampleMessages(initial));
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem("lucky-cart", JSON.stringify(cart));
  }, [cart, hydrated]);
  useEffect(() => {
    document.documentElement.dir = langInfo(lang).dir;
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(id);
  }, [message]);
  const adultAllowed = canAccessAdult(user?.dob, adultConfirmed);
  const setUser = (u: DemoUser | null) => {
    setUserState(u);
    setAdultConfirmed(false);
  };
  const add = (id: string, qty = 1) => {
    const p = products.find((p) => p.id === id);
    if (!p || (stock[id] ?? 0) <= 0) return;
    if (p.isAdult18 && !adultAllowed) {
      setMessage(t("adultReason"));
      return;
    }
    setCart((old) => {
      const found = old.find((v) => v.productId === id);
      return found
        ? old.map((v) =>
            v.productId === id ? { ...v, qty: Math.min(v.qty + qty, stock[id] ?? 0) } : v,
          )
        : [...old, { productId: id, qty: Math.min(qty, stock[id] ?? 0) }];
    });
    setMessage(t(p.isAdult18 ? "idRequired" : "added"));
  };
  const subtotal = cart.reduce(
    (sum, item) => sum + (products.some((p) => p.id === item.productId) ? priceOf(item.productId) : 0) * item.qty,
    0,
  );
  return (
    <StoreContext.Provider
      value={{
        registeredUsers,
        setRegisteredUsers,
        specialEnabled,
        setSpecialEnabled,
        lang,
        t,
        tr,
        setLang,
        cart,
        add,
        changeQty: (id, qty) =>
          setCart((old) =>
            qty <= 0
              ? old.filter((v) => v.productId !== id)
              : old.map((v) =>
                  v.productId === id ? { ...v, qty: Math.min(qty, stock[id] ?? 0) } : v,
                ),
          ),
        clearCart: () => setCart([]),
        user,
        setUser,
        adultConfirmed,
        confirmAdult: () => setAdultConfirmed(true),
        adultAllowed,
        favorites,
        toggleFavorite: (id) =>
          setFavorites((old) => (old.includes(id) ? old.filter((v) => v !== id) : [...old, id])),
        slot,
        setSlot,
        discount,
        setDiscount,
        subtotal,
        total: calculateTotal(subtotal, discount),
        orders,
        setOrders,
        lastOrder,
        setLastOrder,
        notices,
        setNotices,
        toast: setMessage,
        stock,
        setStock,
        adultVisible,
        setAdultVisible,
        prices,
        setPrices,
        priceOf,
        messages,
        sendMessage,
        markAllRead,
        markThreadRead,
      }}
    >
      {children}
      {message && (
        <div role="status" className="toast-message">
          {message}
        </div>
      )}
    </StoreContext.Provider>
  );
}
export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Store provider missing");
  return value;
}
export function Price({ value }: { value: number }) {
  return <bdi className="price">₪{value.toFixed(2)}</bdi>;
}
export function DirectionArrow({ className = "" }: { className?: string }) {
  const { lang } = useStore();
  return langInfo(lang).dir === "rtl" ? (
    <ArrowLeft size={16} className={className} />
  ) : (
    <ArrowRight size={16} className={className} />
  );
}
export function StoreShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang, cart, user } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const staffView = pathname === "/staff" || pathname === "/owner";
  const nav = [
    { to: "/" as const, key: "home" as const, icon: Home },
    { to: "/shop" as const, key: "shop" as const, icon: ShoppingBasket },
    { to: "/notices" as const, key: "notices" as const, icon: Bell },
    { to: "/account" as const, key: "account" as const, icon: UserRound },
    { to: "/cart" as const, key: "cart" as const, icon: ShoppingBag },
  ];
  const day = new Date().getDay();
  const hours =
    day === 6 ? t("closed") : `${t("open").split("23:00")[0]}${day === 5 ? "15:00" : "23:00"}`;
  return (
    <div dir={langInfo(lang).dir}>
      <header className="store-header">
        <div className="header-inner">
          <Link to="/" className="brand-link">
            <picture>
              <source type="image/webp" srcSet={LOGO_SRCSET} sizes="80px" />
              <img className="brand-logo" src={LOGO_PNG_URL} srcSet={LOGO_SRCSET} sizes="80px" width={80} height={68} alt={t("brand")} decoding="async" />
            </picture>
            <div className="min-w-0">
              <div className="brand-title">{t("brand")}</div>
              <div className="brand-tagline">{t("tagline")}</div>
            </div>
          </Link>
          <nav className="header-nav" aria-label={t("shop")}>
            <Link to="/" activeOptions={{ exact: true }}>
              {t("home")}
            </Link>
            <Link to="/shop">{t("shop")}</Link>
            <Link to="/promotions">{t("promotions")}</Link>
            <Link to="/notices">{t("notices")}</Link>
            <Link to="/info">{t("info")}</Link>
          </nav>
          <div className="header-actions">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="language-trigger" aria-label={t("language")}>
                  <Globe size={16} />
                  <span>{languages.find((l) => l.code === lang)?.label}</span>
                  <ChevronDown size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="language-menu">
                <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(v as Lang)}>
                  {languages.map((l) => (
                    <DropdownMenuRadioItem key={l.code} value={l.code} lang={l.code} dir={l.dir}>
                      {l.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <QuickShare />
            <Button asChild variant="ghost" size="icon" className="header-account">
              <Link to="/account" aria-label={t("account")}>
                <UserRound />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="header-cart">
              <Link to="/cart" aria-label={t("cart")}>
                <ShoppingBag />
                {cart.length > 0 && (
                  <span className="count-badge">{cart.reduce((n, v) => n + v.qty, 0)}</span>
                )}
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <div className="store-strip">
        <span>
          <span className="status-dot" />
          {hours}
        </span>
        <span>
          <ShoppingBag size={13} />
          {t("pickup")}
        </span>
        <span className="strip-location">
          <MapPin size={13} />
          {t("tagline")}
        </span>
      </div>
      {children}
      <footer className="footer">
        <div className="footer-inner">
          <div>
            <div className="footer-name">{t("brand")}</div>
            <div className="footer-tagline">{t("footer")}</div>
            <div className="footer-credit">{t("photoCredit")}</div>
          </div>
          <div className="footer-links">
            <Link to="/entry">{t("entry")}</Link>
            <Link to="/info">{t("info")}</Link>
            <Link to="/support">{t("support")}</Link>
            <Link to="/promotions">{t("promotions")}</Link>
            <Link to="/login">{t("login")}</Link>
            {user?.role === "owner" && <Link to="/owner">{t("owner")}</Link>}
            {user?.role === "staff" && <Link to="/staff">{t("staff")}</Link>}
            <span>{t("demo")}</span>
          </div>
        </div>
      </footer>
      {!staffView && (
        <nav className="bottom-nav" aria-label={t("home")}>
          {nav.map(({ to, key, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }}>
              <Icon />
              <span>
                {t(key)}
                {key === "cart" && cart.length > 0
                  ? ` (${cart.reduce((s, c) => s + c.qty, 0)})`
                  : ""}
              </span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
