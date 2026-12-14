import { useEffect, useState, type ReactNode } from "react";

type PermissionKey = "location" | "camera" | "courier";
type CookiePreferences = {
  analytics: boolean;
  marketing: boolean;
};
type ProfileSaveError = {
  key: PermissionKey;
  action: "enable" | "revoke";
};

const permissionCopy: Record<
  PermissionKey,
  { title: string; description: string }
> = {
  location: {
    title: "Prístup k polohe",
    description:
      "Používa sa na automatické vyhľadanie najbližšej predajne. Pri vypnutí: Predajne si budete vyberať ručne podľa mesta.",
  },
  camera: {
    title: "Prístup ku kamere",
    description:
      "Slúži na rýchle skenovanie vernostnej karty a bločkov. Pri vypnutí: Číslo karty zadáte manuálne.",
  },
  courier: {
    title: "Zdieľanie údajov s kuriérmi",
    description:
      "Nevyhnutné pre doručenie balíka na adresu. Pri vypnutí: Doručenie bude možné len na odberné miesta.",
  },
};

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: "pin" | "shield" | "user" | "check" | "close" | "store" | "lock";
  className?: string;
}) {
  const paths: Record<typeof name, ReactNode> = {
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="m18 6-12 12" />
      </>
    ),
    store: (
      <>
        <path d="M3 9h18l-2-5H5L3 9Z" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
        <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
        checked
          ? "border-white bg-white"
          : "border-[#525252] bg-[#292929]"
      } disabled:cursor-not-allowed disabled:opacity-70`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full transition-transform ${
          checked
            ? "translate-x-5 bg-black"
            : "translate-x-0 bg-[#A3A3A3]"
        }`}
      />
    </button>
  );
}

function Modal({
  children,
  onClose,
  label,
  width = "max-w-xl",
}: {
  children: ReactNode;
  onClose?: () => void;
  label: string;
  width?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose?.();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-[#333] bg-[#1E1E1E] p-6 shadow-2xl sm:rounded-3xl sm:p-8 ${width}`}
      >
        {children}
      </section>
    </div>
  );
}

function App() {
  const [networkError, setNetworkError] = useState(false);
  const [cookieBanner, setCookieBanner] = useState(true);
  const [cookieModal, setCookieModal] = useState(false);
  const [cookieSaveError, setCookieSaveError] = useState(false);
  const [cookies, setCookies] = useState<CookiePreferences>({
    analytics: false,
    marketing: false,
  });
  const [locationModal, setLocationModal] = useState(false);
  const [manualSelection, setManualSelection] = useState(false);
  const [selectedCity, setSelectedCity] = useState("Košice");
  const [storeResult, setStoreResult] = useState<"nearest" | "manual" | null>(
    null,
  );
  const [privacyCenter, setPrivacyCenter] = useState(false);
  const [permissions, setPermissions] = useState<
    Record<PermissionKey, boolean>
  >({
    location: false,
    camera: true,
    courier: true,
  });
  const [revokePermission, setRevokePermission] =
    useState<PermissionKey | null>(null);
  const [profileSaveError, setProfileSaveError] =
    useState<ProfileSaveError | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const showSavedToast = () =>
    setToast("Vaše nastavenia súkromia boli úspešne uložené");

  const acceptAllCookies = () => {
    setCookies({ analytics: true, marketing: true });
    if (networkError) {
      setCookieSaveError(true);
      setCookieModal(true);
      return;
    }
    setCookieBanner(false);
    showSavedToast();
  };

  const saveCookies = () => {
    if (networkError) {
      setCookieSaveError(true);
      return;
    }
    setCookieSaveError(false);
    setCookieModal(false);
    setCookieBanner(false);
    showSavedToast();
  };

  const setPermission = (key: PermissionKey) => {
    if (permissions[key]) {
      setProfileSaveError(null);
      setRevokePermission(key);
      return;
    }
    if (networkError) {
      setProfileSaveError({ key, action: "enable" });
      return;
    }
    setPermissions((current) => ({ ...current, [key]: true }));
    setProfileSaveError(null);
    setToast(`${permissionCopy[key].title} bol úspešne povolený`);
  };

  const revoke = () => {
    if (!revokePermission) return;
    if (networkError) {
      setProfileSaveError({ key: revokePermission, action: "revoke" });
      return;
    }
    setPermissions((current) => ({
      ...current,
      [revokePermission]: false,
    }));
    setProfileSaveError(null);
    setRevokePermission(null);
    setToast("Súhlas bol odvolaný a uložené dáta boli vymazané");
  };

  const retryProfileChange = () => {
    if (!profileSaveError || networkError) return;

    if (profileSaveError.action === "enable") {
      setPermissions((current) => ({
        ...current,
        [profileSaveError.key]: true,
      }));
      setToast(
        `${permissionCopy[profileSaveError.key].title} bol úspešne povolený`,
      );
    } else {
      setPermissions((current) => ({
        ...current,
        [profileSaveError.key]: false,
      }));
      setRevokePermission(null);
      setToast("Súhlas bol odvolaný a uložené dáta boli vymazané");
    }

    setProfileSaveError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#121212] text-white">
      <header className="sticky top-0 z-30 border-b border-[#333] bg-[#121212]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => {
              setPrivacyCenter(false);
              setLocationModal(false);
            }}
            className="flex items-center gap-3 rounded-lg"
            aria-label="Domovská stránka TechShop.sk"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-black">
              <span className="h-3.5 w-3.5 rounded-full bg-black" />
            </span>
            <span className="text-[17px] font-semibold tracking-tight">
              TechShop.sk
            </span>
          </button>

          <div className="flex items-center gap-3 sm:gap-5">
            <label className="hidden cursor-pointer items-center gap-2.5 text-xs text-[#A3A3A3] md:flex">
              <input
                type="checkbox"
                checked={networkError}
                onChange={(event) => {
                  setNetworkError(event.target.checked);
                  if (!event.target.checked) setCookieSaveError(false);
                }}
                className="h-4 w-4 accent-white"
              />
              Simulovať chybu siete
            </label>
            <button
              type="button"
              onClick={() => setPrivacyCenter(true)}
              className="flex items-center gap-2 rounded-full border border-[#525252] bg-[#1E1E1E] px-4 py-2.5 text-sm font-medium transition hover:border-[#777] hover:bg-[#292929]"
            >
              <Icon name="user" className="h-4 w-4" />
              <span className="hidden sm:inline">Môj profil</span>
              <span className="sm:hidden">Profil</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.025] blur-2xl" />
          <div className="absolute left-[8%] top-[18%] h-px w-32 bg-gradient-to-r from-transparent to-[#333]" />
          <div className="absolute bottom-[19%] right-[8%] h-px w-40 bg-gradient-to-l from-transparent to-[#333]" />
        </div>

        <section className="relative w-full max-w-2xl rounded-[28px] border border-[#333] bg-[#1E1E1E] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:p-12">
          <div className="mb-8 grid h-14 w-14 place-items-center rounded-2xl border border-[#3A3A3A] bg-[#272727]">
            <Icon name="pin" className="h-6 w-6" />
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]">
            Osobný odber
          </p>
          <h1 className="max-w-lg text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-[40px]">
            Kde si chcete vyzdvihnúť objednávku?
          </h1>
          <p className="mt-5 max-w-lg text-[15px] leading-7 text-[#A3A3A3] sm:text-base">
            Vyberte si odberné miesto alebo povolte vyhľadávanie podľa vašej
            aktuálnej polohy.
          </p>

          {manualSelection && (
            <div className="mt-8 rounded-2xl border border-[#333] bg-[#171717] p-5">
              <label
                htmlFor="city"
                className="mb-2 block text-sm font-medium text-[#D4D4D4]"
              >
                Vyberte mesto
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  id="city"
                  value={selectedCity}
                  onChange={(event) => setSelectedCity(event.target.value)}
                  className="min-h-12 flex-1 rounded-xl border border-[#525252] bg-[#242424] px-4 text-sm text-white"
                >
                  <option>Košice</option>
                  <option>Bratislava</option>
                  <option>Prešov</option>
                </select>
                <button
                  type="button"
                  onClick={() => setStoreResult("manual")}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#E5E5E5]"
                >
                  Zobraziť predajne
                </button>
              </div>
            </div>
          )}

          {storeResult && (
            <div className="mt-6 flex items-start gap-4 rounded-2xl border border-[#3F5A48] bg-[#17221B] p-5">
              <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#264530] text-[#7DD89A]">
                <Icon name="store" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">
                  TechShop {storeResult === "nearest" ? "Košice Optima" : selectedCity}
                </p>
                <p className="mt-1 text-sm text-[#A3A3A3]">
                  {storeResult === "nearest"
                    ? "Moldavská cesta 32 · 1,8 km od vás"
                    : "K dispozícii dnes do 20:00"}
                </p>
              </div>
            </div>
          )}

          {!manualSelection && !storeResult && (
            <button
              type="button"
              onClick={() => setLocationModal(true)}
              className="mt-9 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#E5E5E5] sm:w-auto"
            >
              <Icon name="pin" className="h-4 w-4" />
              Nájsť najbližšiu predajňu
            </button>
          )}
        </section>
      </main>

      <footer className="border-t border-[#333] bg-[#1A1A1A]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <nav
            aria-label="Pätička"
            className="flex items-center gap-6 text-sm text-[#A3A3A3]"
          >
            <a href="#onas" className="transition hover:text-white">
              O nás
            </a>
            <a href="#kontakt" className="transition hover:text-white">
              Kontakt
            </a>
            <a href="#podmienky" className="transition hover:text-white">
              Podmienky
            </a>
          </nav>
          <button
            type="button"
            onClick={() => setPrivacyCenter(true)}
            className="flex items-center gap-2 rounded-full border border-[#525252] bg-[#242424] px-4 py-2.5 text-xs font-medium transition hover:border-[#777] hover:bg-[#2E2E2E]"
          >
            <Icon name="shield" className="h-4 w-4" />
            Ochrana súkromia a súhlasy
          </button>
        </div>
      </footer>

      {cookieBanner && !cookieModal && (
        <aside
          aria-label="Nastavenie súkromia"
          className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-[#3B3B3B] bg-[#1E1E1E] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.65)] sm:bottom-6 sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#2B2B2B]">
              <Icon name="shield" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Nastavenie súkromia</h2>
              <p className="mt-1.5 text-sm leading-6 text-[#A3A3A3]">
                Vaše súkromie je pre nás dôležité. Vyberte si, ktoré údaje
                môžeme používať.
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={acceptAllCookies}
              className="rounded-xl bg-white px-3 py-3 text-sm font-semibold text-black transition hover:bg-[#E5E5E5]"
            >
              Prijať všetko
            </button>
            <button
              type="button"
              onClick={() => setCookieModal(true)}
              className="rounded-xl border border-[#525252] bg-[#2E2E2E] px-3 py-3 text-sm font-semibold transition hover:border-[#777]"
            >
              Prispôsobiť
            </button>
          </div>
        </aside>
      )}

      {cookieModal && (
        <Modal
          label="Podrobné nastavenia súkromia"
          onClose={() => setCookieModal(false)}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#A3A3A3]">
                Cookies
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">
                Podrobné nastavenia súkromia
              </h2>
            </div>
            <button
              type="button"
              aria-label="Zavrieť"
              onClick={() => setCookieModal(false)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#3B3B3B] text-[#A3A3A3] hover:text-white"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-7 divide-y divide-[#333] border-y border-[#333]">
            <CookieRow
              title="Nutné cookies"
              description="Nevyhnutné pre správne fungovanie webu"
              checked
              locked
              onChange={() => {}}
            />
            <CookieRow
              title="Analytické cookies"
              description="Pomáhajú nám pochopiť, ako návštevníci používajú stránku"
              checked={cookies.analytics}
              onChange={() =>
                setCookies((current) => ({
                  ...current,
                  analytics: !current.analytics,
                }))
              }
            />
            <CookieRow
              title="Marketingové cookies"
              description="Používajú sa na zobrazovanie relevantnej reklamy"
              checked={cookies.marketing}
              onChange={() =>
                setCookies((current) => ({
                  ...current,
                  marketing: !current.marketing,
                }))
              }
            />
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2.5 text-xs text-[#A3A3A3] md:hidden">
            <input
              type="checkbox"
              checked={networkError}
              onChange={(event) => {
                setNetworkError(event.target.checked);
                if (!event.target.checked) setCookieSaveError(false);
              }}
              className="h-4 w-4 accent-white"
            />
            Simulovať chybu siete
          </label>

          {cookieSaveError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-[#713333] bg-[#351B1B] p-4 text-sm leading-6 text-[#FCA5A5]"
            >
              Chyba spojenia. Nepodarilo sa uložiť nastavenia. Skúste to znova.
            </div>
          )}

          <button
            type="button"
            onClick={saveCookies}
            className="mt-6 w-full rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-[#E5E5E5]"
          >
            {cookieSaveError ? "Skúsiť znova" : "Uložiť nastavenia"}
          </button>
        </Modal>
      )}

      {locationModal && (
        <Modal
          label="Prístup k vašej polohe"
          onClose={() => setLocationModal(false)}
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-black">
            <Icon name="pin" className="h-5 w-5" />
          </div>
          <h2 className="mt-6 text-2xl font-semibold tracking-tight">
            Prístup k vašej polohe
          </h2>
          <p className="mt-4 text-sm leading-6 text-[#C7C7C7]">
            <strong className="font-semibold text-white">
              Na čo dávate súhlas:
            </strong>{" "}
            Zobrazenie 3 najbližších predajní v okolí do 5 km. Vaša presná
            poloha sa nikam neukladá.
          </p>
          <div className="mt-5 rounded-2xl border border-[#3C3C3C] bg-[#282828] p-5 text-sm leading-6 text-[#C7C7C7]">
            <strong className="block font-semibold text-white">
              Čo sa stane, ak odmietnete:
            </strong>
            Služba bude fungovať ďalej bez obmedzení, len si mesto a predajňu
            vyberiete ručne zo zoznamu.
          </div>
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setLocationModal(false);
                setManualSelection(true);
                setStoreResult(null);
              }}
              className="flex-1 rounded-xl border border-[#525252] bg-[#2E2E2E] px-4 py-3.5 text-sm font-semibold transition hover:border-[#777]"
            >
              Odmietnuť a vybrať ručne
            </button>
            <button
              type="button"
              onClick={() => {
                setPermissions((current) => ({
                  ...current,
                  location: true,
                }));
                setLocationModal(false);
                setStoreResult("nearest");
                setToast("Poloha bola povolená iba pre toto vyhľadanie");
              }}
              className="flex-1 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-black transition hover:bg-[#E5E5E5]"
            >
              Povoliť polohu
            </button>
          </div>
        </Modal>
      )}

      {privacyCenter && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-[#121212]">
          <div className="mx-auto min-h-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
            <div className="flex items-start justify-between gap-5">
              <div>
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-[#333] bg-[#1E1E1E]">
                  <Icon name="shield" className="h-5 w-5" />
                </div>
                <h1 className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                  Môj profil – Súkromie a súhlasy
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-[#A3A3A3] sm:text-base">
                  Tu máte plnú kontrolu nad svojimi údajmi a udelenými
                  povoleniami.
                </p>
              </div>
              <button
                type="button"
                aria-label="Zavrieť profil"
                onClick={() => setPrivacyCenter(false)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#3B3B3B] bg-[#1E1E1E] text-[#A3A3A3] transition hover:border-[#666] hover:text-white"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-10 overflow-hidden rounded-3xl border border-[#333] bg-[#1E1E1E]">
              {(Object.keys(permissionCopy) as PermissionKey[]).map(
                (key, index) => (
                  <div
                    key={key}
                    className={`flex items-start justify-between gap-5 p-6 sm:p-8 ${
                      index !== 2 ? "border-b border-[#333]" : ""
                    }`}
                  >
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-3">
                        <h2 className="font-semibold">
                          {permissionCopy[key].title}
                        </h2>
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                            permissions[key]
                              ? "bg-[#203A28] text-[#86D49D]"
                              : "bg-[#2B2B2B] text-[#A3A3A3]"
                          }`}
                        >
                          {permissions[key] ? "Povolené" : "Vypnuté"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[#A3A3A3]">
                        {permissionCopy[key].description}
                      </p>
                    </div>
                    <Toggle
                      checked={permissions[key]}
                      onChange={() => setPermission(key)}
                      label={permissionCopy[key].title}
                    />
                  </div>
                ),
              )}
            </div>
            {profileSaveError?.action === "enable" && (
              <NetworkErrorAlert
                className="mt-5"
                onRetry={retryProfileChange}
              />
            )}
            <p className="mt-6 text-center text-xs text-[#737373]">
              Zmeny sa prejavia okamžite na všetkých službách TechShop.sk.
            </p>
          </div>
        </div>
      )}

      {revokePermission && (
        <Modal
          label="Odvolať súhlas a vymazať dáta?"
          onClose={() => setRevokePermission(null)}
          width="max-w-lg"
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#3A1D1D] text-[#F87171]">
            <Icon name="lock" className="h-5 w-5" />
          </div>
          <h2 className="mt-6 text-2xl font-semibold tracking-tight">
            Odvolať súhlas a vymazať dáta?
          </h2>
          <p className="mt-4 text-sm leading-6 text-[#A3A3A3]">
            Po potvrdení okamžite vymažeme vaše uložené údaje pre toto
            povolenie. Služba sa prepne do manuálneho režimu.
          </p>
          {profileSaveError?.action === "revoke" &&
            profileSaveError.key === revokePermission && (
              <NetworkErrorAlert
                className="mt-5"
                onRetry={retryProfileChange}
              />
            )}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setProfileSaveError(null);
                setRevokePermission(null);
              }}
              className="flex-1 rounded-xl border border-[#525252] bg-[#2E2E2E] px-4 py-3.5 text-sm font-semibold transition hover:border-[#777]"
            >
              Ponechať zapnuté
            </button>
            <button
              type="button"
              onClick={revoke}
              className="flex-1 rounded-xl bg-[#DC2626] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C]"
            >
              Odvolať a vymazať dáta
            </button>
          </div>
        </Modal>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-5 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border border-[#356044] bg-[#193322] px-4 py-3.5 text-sm text-[#B9F6CA] shadow-2xl"
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2E6841]">
            <Icon name="check" className="h-3.5 w-3.5" />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

function CookieRow({
  title,
  description,
  checked,
  onChange,
  locked = false,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-5 py-5">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{title}</h3>
          {locked && (
            <span className="text-[#737373]">
              <Icon name="lock" className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs leading-5 text-[#A3A3A3]">{description}</p>
      </div>
      <Toggle
        checked={checked}
        onChange={onChange}
        label={title}
        disabled={locked}
      />
    </div>
  );
}

function NetworkErrorAlert({
  onRetry,
  className = "",
}: {
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-[#713333] bg-[#351B1B] p-4 ${className}`}
    >
      <p className="text-sm leading-6 text-[#FCA5A5]">
        Chyba spojenia. Nepodarilo sa uložiť zmeny. Skúste to znova.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-lg border border-[#A64A4A] bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#B91C1C]"
      >
        Skúsiť znova
      </button>
    </div>
  );
}

export default App;
