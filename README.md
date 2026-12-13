# 🚀 PropPayouts BTC | Quant Trading Terminal
**Platformă:** [sergiubtc.online](https://sergiubtc.online)  
**Brand Identity:** *Sergiu Murgescu: The Prop Firm Nightmare | 96% Funding Rate*  
**Versiune:** 4.0 (Production-Verified Edition)  
**Stare:** ✅ 100% Funcțional, Date Reale (Zero Mock), Conectat la cTrader Open API

---

## 📑 1. Rezumat Executiv (Executive Summary)
Peste 90-96% dintre traderii retail eșuează în obținerea funding-ului de la firmele de tip prop (FTMO, G4 Markets) din cauza lipsei de disciplină și a dependenței de analiza discreționară. 

**PropPayouts BTC** este un terminal de trading cantitativ (Quant Trading Terminal) multi-modal, care unifică:
1. **Execuție Instituțională Reală:** cTrader Open API cu latență <20ms (conectat la conturi reale Pepperstone Demo/Live).
2. **Inteligență Artificială:** OpenRouter pentru sinteza Smart Money Concepts (SMC/ICT) și analiză macro.
3. **Machine Learning Validat:** Microsoft Qlib + LightGBM rulând ca microserviciu izolat, cu validare Walk-Forward.
4. **Motor de Backtestare Event-Driven:** Cu modelare realistă a slippage-ului, comisioanelor și simulări Monte Carlo.

---

## 🏛️ 2. Arhitectura Tehnică (The Quant Stack)
Arhitectura respectă principiul **izolării totale** și al **modularității**, garantând stabilitate, securitate și scalabilitate.

| Strat | Tehnologie & Rol | Detalii de Implementare Verificate |
| :--- | :--- | :--- |
| **Frontend** | Next.js 14+, React, TypeScript, Tailwind CSS | UI reactivă "Obsidian Dark" cu accente BTC Orange, TradingView Lightweight Charts. |
| **Backend (Node.js)** | Express, PM2 (`sergiubtc-server`) | Gestionează API-urile, autentificarea și proxy-ul către ML (**Port 3005**). |
| **ML Microservice** | Python 3, FastAPI, Microsoft Qlib, LightGBM | Rulează izolat. Pipeline de feature engineering și predicții (**Port 3007**). |
| **Data Ingestion** | cTrader Open API (Live), EODHD, Finnhub | Tick-uri reale pentru execuție. EODHD pentru antrenarea zilnică a ML. |
| **Bază de Date** | PostgreSQL + Redis | Stocarea tranzacțiilor, sesiunilor, cache și istoric chat AI. |
| **Deploy & Ops** | PM2, Docker, GitHub Actions, VPS (Ubuntu) | CI/CD automatizat, health checks automate și monitorizare continuă. |

---

## 🖥️ 3. Tourul Platformei (Module Funcționale Verificate)
Platforma este împărțită în module specializate, toate alimentate cu date reale din backend:

1. **Dashboard:** Feed cTrader Live, Account Overview (Balance, Equity, G4 Crypto Rules tracking), Quick Trade și 30-Day Equity Curve.
2. **Trading (Execution Lab):** Volume Profile (POC, VAH/VAL), Market Depth Chart, Live Order Flow (Time & Sales) și Open Positions Ledger.
3. **Signals:** AI Signals Matrix (Hit Rate, R:R mediu) și BTCUSD Macro Catalyst Schedule cu clasificarea impactului știrilor.
4. **Copy Trading:** Verified Master Traders, Connected Copy Traders management, Automated Copy Rules (guardrails FTMO/G4) și HWM/AUM Fee Simulator.
5. **Analytics:** Equity Curve, Underwater Drawdown Analysis, Trade Performance by Hour, Daily P&L Calendar Heatmap și Cross-Asset Correlation Matrix.
6. **AI Analysis:** SMC Pattern Scanner (BOS, CHoCH, FVG, OB) cu scoruri de probabilitate și FTMO Trade Suggestion Engine.
7. **Risk Lab:** Quantitative Risk & Monte Carlo Simulator (1,000+ iterații) și Trade Payoff & Expectancy Profile.
8. **Backtester:** Backtest Simulator, Grid Search și Walk-Forward Analysis cu modelare realistă a comisioanelor.
9. **AI Insights:** Daily Briefing, Personalized Coaching și News Impact Analyzer.
10. **ML Signals:** Status serviciu Qlib, acuratețe Out-of-Sample, top features (`return_5d`, `vol_ratio_20d`, etc.) și predicții next-day direction.
11. **Live Stream:** YouTube Broadcast Studio (API v3), OBS Stream Overlay (1920x1080) configurabil și Unified Multi-Platform Live Chat cu AI Bot.
12. **Trading Chat:** Trading Assistant dedicat pentru întrebări despre niveluri, risc sau setup-uri.
13. **Plans & Billing:** Membership Plans (Free, Pro $49/mo, Elite $149/mo), Billing Portal și Affiliate (20%).
14. **Courses:** Institutional Trading Academy (Self-Hosted/Teachable/Thinkific Ready).
15. **Indicators:** Premium Indicators (licențe perpetue Pine Script/MT5 EA).
16. **Merch Store:** Integrare Printful/Printify POD (Hoodies, Journals, Mugs).
17. **Settings:** Configurare cTrader Open API Live Feed (Client ID, Secret, Tokens) și Execution Preferences.

---

## 🧠 4. Filozofia și Strategia de Trading
Platforma se bazează pe strategii sistematice, mecanice, inspirate din microstructura pieței instituționale.

### 4.1. Strategia Flagship: "Drift VWAP Pullback"
- **Concept:** Exploatează comportamentul algoritmilor de execuție ai băncilor care vizează VWAP. Când prețul se retrage spre VWAP într-un trend confirmat, se creează un dezechilibru predictibil.
- **Reguli de Intrare (LONG):** Preț > VWAP + VWAP în creștere (15m) + Preț crescut ≥0.1% în ultima oră + Trigger: prima lumânare roșie de pullback.
- **Statistici Validate:** 4,000+ tranzacții backtestate. **Win Rate: 64%**. Simulare Monte Carlo arată o **probabilitate de 93.6%** de a trece un challenge prop firm în maxim 4 încercări.

### 4.2. Smart Money Concepts (SMC) & AI Synthesis
Motorul AI scanează în timp real structura pieței pentru a identifica BOS, CHoCH, FVG și Order Blocks, atribuind fiecărui pattern un **Scor de Încredere (Confidence Score)** filtrat automat de calendarul macroeconomic.

---

## 🛡️ 5. Gestionarea Riscului și Conformitate (Zero Mock Data)
Coloana vertebrală care diferențiază platforma de soluțiile retail nesigure:
1. **Date 100% Reale:** Toate tab-urile sunt alimentate de cTrader Open API și EODHD. Nu există date hardcodate sau "mock" în logica de trading.
2. **Prevenirea Overfitting-ului:** Utilizarea strictă a validării *Walk-Forward* în pipeline-ul Qlib. Parametrii optimizați "in-sample" sunt înghețați și testați "out-of-sample".
3. **Guardrails Hard-Codate (`lib/riskGuard.ts`):** Respinge automat orice ordin care încalcă regulile (ex: risk > 1%, depășirea limitei de pierdere zilnică de 3% pentru G4 Crypto, trading în ferestre interzise).
4. **Securitate:** Credential-urile cTrader sunt transmise securizat către server bridge. Autentificare JWT, rate limiting pe API și validare Zod.

---

## ⚙️ 6. Instalare și Dezvoltare Locală

### Cerințe Preliminare
- Node.js 18+ & npm
- Python 3.10+ & pip
- PostgreSQL & Redis
- PM2 (pentru gestionarea proceselor)

### 1. Clonare și Configurare Mediu
```bash
git clone https://github.com/sergiumurgescu88-lgtm/SergiuBTC.git
cd SergiuBTC
cp .env.example .env.local
# Completează variabilele din .env.local (API keys, DB credentials, cTrader tokens)
