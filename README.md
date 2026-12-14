# TechShop.sk – Zrozumiteľné udeľovanie a odvolanie súhlasu (Implementovaný prototyp)

Interaktívny webový prototyp vytvorený v rámci predmetu **Používateľské rozhrania a používateľský zážitok (KPI FEI TUKE)**. Aplikácia demonštruje férové získavanie súhlasov, kontextové žiadosti o povolenia (Just-in-time permissions) a centralizované centrum správy súkromia v používateľskom profile.

## 1. Návod na inštaláciu a spustenie projektu

Pre lokálne spustenie projektu je potrebné mať nainštalovaný **Node.js** (verzia 18 alebo novšia).

1. Naklonujte repozitár:
   ```bash
   git clone https://github.com/MykolaOst/ux-techshop-privacy
   cd ux-techshop-privacy
   ```
2. Nainštalujte závislosti:
   ```bash
   npm install
   ```
3. Spustite vývojový server:
   ```bash
   npm run dev
   ```
4. Otvorte v prehliadači lokálnu adresu zobrazenú v termináli (zvyčajne `http://localhost:5173`).

*(Poznámka: V pravom hornom rohu hlavičky sa nachádza prepínač „Simulovať chybu siete“, ktorý slúži na otestovanie problémového scenára výpadku pripojenia pri ukladaní alebo odvolávaní súhlasov).*

---

## 2. Odkaz na videoprezentáciu

* **Videoprezentácia finálneho prototypu (YouTube – Unlisted):** https://youtu.be/tOOi6c1TYpM

---

## 3. Kritická reflexia výsledku a zmien

### Ktoré pôvodné rozhodnutie sa ukázalo ako nesprávne?
Pôvodný koncept z prvých iterácií sa obmedzoval výhradne na vstupný cookie banner a odvolanie súhlasu skryté len v pätičke stránky. Po spätnej väzbe od mentora a používateľskom testovaní sa ukázalo, že takýto prístup nerieši reálnu správu dát počas používania produktu. Rozhodnutie bolo prehodnotené – do návrhu pribudli kontextové žiadosti o povolenia priamo v momente potreby (prístup k polohe pri hľadaní predajne) s explicitným vysvetlením dôsledkov odmietnutia, ako aj plnohodnotné Centrum súkromia v profile používateľa (vrátane tlačidla zatvorenia modálneho okna profilu na základe zistení z testovania).

### Ktorý problém zostal nevyriešený?
Prototyp aktuálne pracuje len so simulovaným lokálnym stavom v pamäti prehliadača (React state) bez prepojenia na reálny backend alebo trvalé úložisko (napr. `localStorage` či databázu). Po obnovení celej stránky (F5) sa nastavenia vrátia do východiskového stavu a chýba história auditných záznamov (logov), kedy presne bol konkrétny súhlas udelený alebo odvolaný.

### Čo by som testoval alebo zmenil v ďalšej iterácii?
V ďalšej iterácii by som implementoval ukladanie preferencií do lokálneho úložiska prehliadača a pridal časovú pečiatku ku každému udelenému povoleniu v Centre súkromia. Následne by som vykonal druhé kolo používateľského testovania s meraním času dokončenia úlohy (Task Completion Time) pri odvolávaní viacerých povolení naraz na mobilných zariadeniach.

---

## 4. Deklarácia použitia generatívnej AI

Generatívna AI (Figma Make) bola použitá v súlade s pravidlami predmetu na vygenerovanie základnej štruktúry React komponentov a štylizáciu tmavého rozhrania. Koncept riešenia, návrh interakčných scenárov, testovanie použiteľnosti, manuálne ladenie stavov chýb a záverečná kritická reflexia sú autorským dielom študenta.
