import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  LogOut,
  BarChart2,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  CheckCircle2,
  X,
  AlertCircle,
  FileCheck,
  Clock,
  Globe,
  Upload,
  DollarSign,
  Copy,
  Check,
  QrCode,
  Zap,
  TrendingUp,
  RefreshCw,
  Search,
  Activity,
  User,
  Mail,
  Phone,
  Calendar,
  Hash,
  Menu,
  Star,
  CandlestickChart,
  Gauge,
} from 'lucide-react';
// ==========================================
// 0. LIVE MARKET DATA FEED
// ==========================================
// Quotes (real bid/ask) are pushed by the back end over WebSocket. Leave these
// empty to talk to the same host that served the page; set them only if the API
// lives elsewhere (e.g. 'wss://api.example.com' and 'https://api.example.com').
const QUOTE_WS_URL = '';
const QUOTE_HTTP_URL = '';
const QUOTE_POLL_MS = 2000; // HTTP fallback interval while the socket is down
const QUOTE_SILENCE_MS = 6000; // reconnect if the socket goes quiet this long
// ==========================================
// 1. MULTI-ASSET MATRIX & INITIAL DATA
// ==========================================
const MULTI_ASSET_REGISTRY = {
  // ---------- FOREX : MAJORS ----------
  'EUR/USD': { name: 'EUR/USD (Euro / US Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:EURUSD' },
  'GBP/USD': { name: 'GBP/USD (British Pound)', digits: 5, category: 'Forex', tv: 'OANDA:GBPUSD' },
  'USD/JPY': { name: 'USD/JPY (US Dollar / Japanese Yen)', digits: 3, category: 'Forex', tv: 'OANDA:USDJPY' },
  'USD/CHF': { name: 'USD/CHF (US Dollar / Swiss Franc)', digits: 5, category: 'Forex', tv: 'OANDA:USDCHF' },
  'USD/CAD': { name: 'USD/CAD (US Dollar / Canadian Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:USDCAD' },
  'AUD/USD': { name: 'AUD/USD (Australian Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:AUDUSD' },
  'NZD/USD': { name: 'NZD/USD (New Zealand Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:NZDUSD' },
  // ---------- FOREX : MINORS / CROSSES ----------
  'EUR/GBP': { name: 'EUR/GBP (Euro / British Pound)', digits: 5, category: 'Forex', tv: 'OANDA:EURGBP' },
  'EUR/JPY': { name: 'EUR/JPY (Euro / Japanese Yen)', digits: 3, category: 'Forex', tv: 'OANDA:EURJPY' },
  'EUR/CHF': { name: 'EUR/CHF (Euro / Swiss Franc)', digits: 5, category: 'Forex', tv: 'OANDA:EURCHF' },
  'EUR/AUD': { name: 'EUR/AUD (Euro / Australian Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:EURAUD' },
  'EUR/CAD': { name: 'EUR/CAD (Euro / Canadian Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:EURCAD' },
  'EUR/NZD': { name: 'EUR/NZD (Euro / NZ Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:EURNZD' },
  'GBP/JPY': { name: 'GBP/JPY (British Pound / Yen)', digits: 3, category: 'Forex', tv: 'OANDA:GBPJPY' },
  'GBP/CHF': { name: 'GBP/CHF (British Pound / Franc)', digits: 5, category: 'Forex', tv: 'OANDA:GBPCHF' },
  'GBP/AUD': { name: 'GBP/AUD (British Pound / Aussie)', digits: 5, category: 'Forex', tv: 'OANDA:GBPAUD' },
  'GBP/CAD': { name: 'GBP/CAD (British Pound / CAD)', digits: 5, category: 'Forex', tv: 'OANDA:GBPCAD' },
  'GBP/NZD': { name: 'GBP/NZD (British Pound / NZD)', digits: 5, category: 'Forex', tv: 'OANDA:GBPNZD' },
  'AUD/JPY': { name: 'AUD/JPY (Australian Dollar / Yen)', digits: 3, category: 'Forex', tv: 'OANDA:AUDJPY' },
  'AUD/CHF': { name: 'AUD/CHF (Australian Dollar / Franc)', digits: 5, category: 'Forex', tv: 'OANDA:AUDCHF' },
  'AUD/CAD': { name: 'AUD/CAD (Australian Dollar / CAD)', digits: 5, category: 'Forex', tv: 'OANDA:AUDCAD' },
  'AUD/NZD': { name: 'AUD/NZD (Australian / NZ Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:AUDNZD' },
  'CAD/JPY': { name: 'CAD/JPY (Canadian Dollar / Yen)', digits: 3, category: 'Forex', tv: 'OANDA:CADJPY' },
  'CAD/CHF': { name: 'CAD/CHF (Canadian Dollar / Franc)', digits: 5, category: 'Forex', tv: 'OANDA:CADCHF' },
  'CHF/JPY': { name: 'CHF/JPY (Swiss Franc / Yen)', digits: 3, category: 'Forex', tv: 'OANDA:CHFJPY' },
  'NZD/JPY': { name: 'NZD/JPY (NZ Dollar / Yen)', digits: 3, category: 'Forex', tv: 'OANDA:NZDJPY' },
  'NZD/CAD': { name: 'NZD/CAD (NZ Dollar / CAD)', digits: 5, category: 'Forex', tv: 'OANDA:NZDCAD' },
  'NZD/CHF': { name: 'NZD/CHF (NZ Dollar / Franc)', digits: 5, category: 'Forex', tv: 'OANDA:NZDCHF' },
  // ---------- FOREX : EXOTICS ----------
  'USD/MXN': { name: 'USD/MXN (US Dollar / Mexican Peso)', digits: 4, category: 'Forex', tv: 'OANDA:USDMXN' },
  'USD/ZAR': { name: 'USD/ZAR (US Dollar / South African Rand)', digits: 4, category: 'Forex', tv: 'OANDA:USDZAR' },
  'USD/TRY': { name: 'USD/TRY (US Dollar / Turkish Lira)', digits: 4, category: 'Forex', tv: 'OANDA:USDTRY' },
  'USD/SGD': { name: 'USD/SGD (US Dollar / Singapore Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:USDSGD' },
  'USD/HKD': { name: 'USD/HKD (US Dollar / Hong Kong Dollar)', digits: 5, category: 'Forex', tv: 'OANDA:USDHKD' },
  'USD/NOK': { name: 'USD/NOK (US Dollar / Norwegian Krone)', digits: 4, category: 'Forex', tv: 'OANDA:USDNOK' },
  'USD/SEK': { name: 'USD/SEK (US Dollar / Swedish Krona)', digits: 4, category: 'Forex', tv: 'OANDA:USDSEK' },
  'USD/PLN': { name: 'USD/PLN (US Dollar / Polish Zloty)', digits: 5, category: 'Forex', tv: 'OANDA:USDPLN' },
  'USD/CNH': { name: 'USD/CNH (US Dollar / Offshore Yuan)', digits: 5, category: 'Forex', tv: 'OANDA:USDCNH' },
  'USD/THB': { name: 'USD/THB (US Dollar / Thai Baht)', digits: 4, category: 'Forex', tv: 'OANDA:USDTHB' },
  'EUR/SEK': { name: 'EUR/SEK (Euro / Swedish Krona)', digits: 4, category: 'Forex', tv: 'OANDA:EURSEK' },
  'EUR/NOK': { name: 'EUR/NOK (Euro / Norwegian Krone)', digits: 4, category: 'Forex', tv: 'OANDA:EURNOK' },
  'EUR/TRY': { name: 'EUR/TRY (Euro / Turkish Lira)', digits: 4, category: 'Forex', tv: 'OANDA:EURTRY' },
  // ---------- METALS ----------
  'XAU/USD': { name: 'XAU/USD (Gold Spot / US Dollar)', digits: 2, category: 'Metals', tv: 'OANDA:XAUUSD' },
  'XAG/USD': { name: 'XAG/USD (Silver Spot)', digits: 2, category: 'Metals', tv: 'OANDA:XAGUSD' },
  'XPT/USD': { name: 'XPT/USD (Platinum Spot)', digits: 2, category: 'Metals', tv: 'OANDA:XPTUSD' },
  'XPD/USD': { name: 'XPD/USD (Palladium Spot)', digits: 2, category: 'Metals', tv: 'OANDA:XPDUSD' },
  'XAU/EUR': { name: 'XAU/EUR (Gold Spot / Euro)', digits: 2, category: 'Metals', tv: 'OANDA:XAUEUR' },
  'XCU/USD': { name: 'XCU/USD (Copper Spot)', digits: 4, category: 'Metals', tv: 'OANDA:XCUUSD' },
  // ---------- COMMODITIES ----------
  USOIL: { name: 'USOIL (WTI Crude Oil)', digits: 3, category: 'Commodities', tv: 'TVC:USOIL' },
  UKOIL: { name: 'UKOIL (Brent Crude Oil)', digits: 3, category: 'Commodities', tv: 'TVC:UKOIL' },
  NATGAS: { name: 'NATGAS (Natural Gas)', digits: 4, category: 'Commodities', tv: 'NYMEX:NG1!' },
  WHEAT: { name: 'WHEAT (Chicago Wheat Futures)', digits: 2, category: 'Commodities', tv: 'CBOT:ZW1!' },
  CORN: { name: 'CORN (Chicago Corn Futures)', digits: 2, category: 'Commodities', tv: 'CBOT:ZC1!' },
  SOYBEAN: { name: 'SOYBEAN (Chicago Soybean Futures)', digits: 2, category: 'Commodities', tv: 'CBOT:ZS1!' },
  SUGAR: { name: 'SUGAR (No. 11 Raw Sugar)', digits: 2, category: 'Commodities', tv: 'ICEUS:SB1!' },
  COFFEE: { name: 'COFFEE (Arabica Coffee)', digits: 2, category: 'Commodities', tv: 'ICEUS:KC1!' },
  COCOA: { name: 'COCOA (ICE Cocoa Futures)', digits: 2, category: 'Commodities', tv: 'ICEUS:CC1!' },
  COTTON: { name: 'COTTON (No. 2 Cotton Futures)', digits: 2, category: 'Commodities', tv: 'ICEUS:CT1!' },
  // ---------- CRYPTO ----------
  'BTC/USD': { name: 'BTC/USD (Bitcoin Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:BTCUSDT' },
  'ETH/USD': { name: 'ETH/USD (Ethereum Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:ETHUSDT' },
  'BNB/USD': { name: 'BNB/USD (BNB Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:BNBUSDT' },
  'SOL/USD': { name: 'SOL/USD (Solana Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:SOLUSDT' },
  'XRP/USD': { name: 'XRP/USD (Ripple Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:XRPUSDT' },
  'ADA/USD': { name: 'ADA/USD (Cardano Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:ADAUSDT' },
  'DOGE/USD': { name: 'DOGE/USD (Dogecoin Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:DOGEUSDT' },
  'AVAX/USD': { name: 'AVAX/USD (Avalanche Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:AVAXUSDT' },
  'DOT/USD': { name: 'DOT/USD (Polkadot Spot)', digits: 3, category: 'Crypto', tv: 'BINANCE:DOTUSDT' },
  'LINK/USD': { name: 'LINK/USD (Chainlink Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:LINKUSDT' },
  'MATIC/USD': { name: 'MATIC/USD (Polygon Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:MATICUSDT' },
  'LTC/USD': { name: 'LTC/USD (Litecoin Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:LTCUSDT' },
  'BCH/USD': { name: 'BCH/USD (Bitcoin Cash Spot)', digits: 2, category: 'Crypto', tv: 'BINANCE:BCHUSDT' },
  'TRX/USD': { name: 'TRX/USD (Tron Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:TRXUSDT' },
  'ATOM/USD': { name: 'ATOM/USD (Cosmos Spot)', digits: 3, category: 'Crypto', tv: 'BINANCE:ATOMUSDT' },
  'XLM/USD': { name: 'XLM/USD (Stellar Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:XLMUSDT' },
  'NEAR/USD': { name: 'NEAR/USD (NEAR Protocol Spot)', digits: 3, category: 'Crypto', tv: 'BINANCE:NEARUSDT' },
  'ARB/USD': { name: 'ARB/USD (Arbitrum Spot)', digits: 4, category: 'Crypto', tv: 'BINANCE:ARBUSDT' },
  // ---------- STOCKS ----------
  NVDA: { name: 'NVIDIA Corp.', digits: 2, category: 'Stocks', tv: 'NASDAQ:NVDA' },
  AAPL: { name: 'Apple Inc.', digits: 2, category: 'Stocks', tv: 'NASDAQ:AAPL' },
  TSLA: { name: 'Tesla Inc.', digits: 2, category: 'Stocks', tv: 'NASDAQ:TSLA' },
  MSFT: { name: 'Microsoft Corp.', digits: 2, category: 'Stocks', tv: 'NASDAQ:MSFT' },
  AMZN: { name: 'Amazon.com Inc.', digits: 2, category: 'Stocks', tv: 'NASDAQ:AMZN' },
  GOOGL: { name: 'Alphabet Inc. Class A', digits: 2, category: 'Stocks', tv: 'NASDAQ:GOOGL' },
  META: { name: 'Meta Platforms Inc.', digits: 2, category: 'Stocks', tv: 'NASDAQ:META' },
  NFLX: { name: 'Netflix Inc.', digits: 2, category: 'Stocks', tv: 'NASDAQ:NFLX' },
  AMD: { name: 'Advanced Micro Devices', digits: 2, category: 'Stocks', tv: 'NASDAQ:AMD' },
  INTC: { name: 'Intel Corp.', digits: 2, category: 'Stocks', tv: 'NASDAQ:INTC' },
  PLTR: { name: 'Palantir Technologies', digits: 2, category: 'Stocks', tv: 'NASDAQ:PLTR' },
  PEP: { name: 'PepsiCo Inc.', digits: 2, category: 'Stocks', tv: 'NASDAQ:PEP' },
  JPM: { name: 'JPMorgan Chase & Co.', digits: 2, category: 'Stocks', tv: 'NYSE:JPM' },
  BAC: { name: 'Bank of America Corp.', digits: 2, category: 'Stocks', tv: 'NYSE:BAC' },
  GS: { name: 'Goldman Sachs Group', digits: 2, category: 'Stocks', tv: 'NYSE:GS' },
  V: { name: 'Visa Inc. Class A', digits: 2, category: 'Stocks', tv: 'NYSE:V' },
  MA: { name: 'Mastercard Inc.', digits: 2, category: 'Stocks', tv: 'NYSE:MA' },
  DIS: { name: 'Walt Disney Co.', digits: 2, category: 'Stocks', tv: 'NYSE:DIS' },
  BA: { name: 'Boeing Co.', digits: 2, category: 'Stocks', tv: 'NYSE:BA' },
  KO: { name: 'Coca-Cola Co.', digits: 2, category: 'Stocks', tv: 'NYSE:KO' },
  MCD: { name: "McDonald's Corp.", digits: 2, category: 'Stocks', tv: 'NYSE:MCD' },
  NKE: { name: 'Nike Inc. Class B', digits: 2, category: 'Stocks', tv: 'NYSE:NKE' },
  WMT: { name: 'Walmart Inc.', digits: 2, category: 'Stocks', tv: 'NYSE:WMT' },
  XOM: { name: 'Exxon Mobil Corp.', digits: 2, category: 'Stocks', tv: 'NYSE:XOM' },
  CVX: { name: 'Chevron Corp.', digits: 2, category: 'Stocks', tv: 'NYSE:CVX' },
  PFE: { name: 'Pfizer Inc.', digits: 2, category: 'Stocks', tv: 'NYSE:PFE' },
  JNJ: { name: 'Johnson & Johnson', digits: 2, category: 'Stocks', tv: 'NYSE:JNJ' },
  UBER: { name: 'Uber Technologies Inc.', digits: 2, category: 'Stocks', tv: 'NYSE:UBER' },
  // ---------- INDICES ----------
  US30: { name: 'US30 (Dow Jones Industrial)', digits: 2, category: 'Indices', tv: 'TVC:DJI' },
  NAS100: { name: 'NAS100 (US Tech 100 Index)', digits: 2, category: 'Indices', tv: 'TVC:NDX' },
  SPX500: { name: 'SPX500 (S&P 500 Index)', digits: 2, category: 'Indices', tv: 'TVC:SPX' },
  US2000: { name: 'US2000 (Russell 2000 Index)', digits: 2, category: 'Indices', tv: 'TVC:RUT' },
  GER40: { name: 'GER40 (DAX 40 Index)', digits: 2, category: 'Indices', tv: 'TVC:DAX' },
  UK100: { name: 'UK100 (FTSE 100 Index)', digits: 2, category: 'Indices', tv: 'TVC:UKX' },
  JPN225: { name: 'JPN225 (Nikkei 225 Index)', digits: 2, category: 'Indices', tv: 'TVC:NI225' },
  FRA40: { name: 'FRA40 (CAC 40 Index)', digits: 2, category: 'Indices', tv: 'TVC:CAC40' },
  HK50: { name: 'HK50 (Hang Seng Index)', digits: 2, category: 'Indices', tv: 'TVC:HSI' },
  AUS200: { name: 'AUS200 (ASX 200 Index)', digits: 2, category: 'Indices', tv: 'ASX:XJO' },
};
// ==========================================
// 2. CRYPTO-ONLY REGIONAL PAYMENT MATRIX
// ==========================================
const REGIONAL_CRYPTO_CONFIG = {
  Philippines: {
    country: 'Philippines',
    platform: 'Coins.ph',
    currency: 'USDT (TRC-20)',
    walletAddress: '', // loaded from the server (GET /api/deposit-addresses)
    network: 'Tron Network (TRC20)',
    instructions: 'Send USDT via Coins.ph app to the deposit address below.',
  },
  Malaysia: {
    country: 'Malaysia',
    platform: 'Luno',
    currency: 'USDT (TRC-20)',
    walletAddress: '', // loaded from the server (GET /api/deposit-addresses)
    network: 'Tron Network (TRC20)',
    instructions: 'Transfer USDT directly from your Luno Malaysia wallet.',
  },
  Thailand: {
    country: 'Thailand',
    platform: 'Binance',
    currency: 'USDT (TRC-20)',
    walletAddress: '', // loaded from the server (GET /api/deposit-addresses)
    network: 'Tron Network (TRC20)',
    instructions: 'Withdraw USDT via Binance Thailand to the official exchange address.',
  },
};
// ==========================================
// 3. EXPANDED CRYPTO WALLETS LIST
// ==========================================
const CRYPTO_WALLETS = [
  {
    id: 'usdt-erc20',
    currency: 'USDT',
    network: 'ERC20 (Ethereum)',
    address: '', // loaded from the server
    color: 'from-emerald-50 to-white',
    borderColor: 'border-emerald-200',
  },
  {
    id: 'usdt-trc20',
    currency: 'USDT',
    network: 'TRC20 (Tron)',
    address: '', // loaded from the server
    color: 'from-blue-50 to-white',
    borderColor: 'border-blue-200',
  },
  {
    id: 'eth-erc20',
    currency: 'ETH',
    network: 'ERC20 (Ethereum)',
    address: '', // loaded from the server
    color: 'from-indigo-50 to-white',
    borderColor: 'border-indigo-200',
  },
  {
    id: 'btc',
    currency: 'BTC',
    network: 'Bitcoin Native',
    address: '', // loaded from the server
    color: 'from-amber-50 to-white',
    borderColor: 'border-amber-200',
  },
];
// ==========================================
// 4. PRESENTATION LAYER (light white + blue theme)
// ==========================================
const ASSET_CATEGORIES = ['ALL', 'FOREX', 'STOCKS', 'METALS', 'COMMODITIES', 'CRYPTO', 'INDICES'];
const CHART_INTERVALS = [
  { label: '1m', value: '1' },
  { label: '5m', value: '5' },
  { label: '15m', value: '15' },
  { label: '1H', value: '60' },
  { label: '4H', value: '240' },
  { label: '1D', value: 'D' },
];
// The three primary views (persistent navigation)
const PRIMARY_TABS = [
  { key: 'assets', label: 'Assets', icon: Activity },
  { key: 'charts', label: 'Account & Charts', icon: CandlestickChart },
  { key: 'order', label: 'Order Execution', icon: Zap },
];
// Secondary pages (reachable from the account menu)
const SECONDARY_TABS = [
  { key: 'deposit', label: 'Deposit Funds', icon: Wallet },
  { key: 'kyc', label: 'KYC Compliance', icon: FileCheck },
  { key: 'profile', label: 'Profile', icon: User },
];
// Shared class strings
const LABEL = 'block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5';
const FIELD = 'td-field w-full rounded-xl px-4 py-3 text-sm';
const BTN_PRIMARY = 'td-primary font-bold text-white rounded-xl transition';
const BTN_GHOST =
  'bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 font-bold rounded-xl transition';
const fmtUSD = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// The client's own deposit / withdrawal requests and where each one stands
// Minimal QR Code encoder: byte mode, error correction L, versions 1-6 (up to 134 characters).
// Returns an array of rows (arrays of 0/1), or null when the text is too long.
function makeQr(text) {
  const bytes = Array.from(unescape(encodeURIComponent(String(text))), (c) => c.charCodeAt(0));
  const SPEC = [
    null,
    { cap: 19, ecc: 7, blocks: 1 },
    { cap: 34, ecc: 10, blocks: 1 },
    { cap: 55, ecc: 15, blocks: 1 },
    { cap: 80, ecc: 20, blocks: 1 },
    { cap: 108, ecc: 26, blocks: 1 },
    { cap: 136, ecc: 18, blocks: 2 },
  ];
  let ver = 0;
  for (let v = 1; v <= 6; v++) if (bytes.length <= SPEC[v].cap - 2) { ver = v; break; }
  if (!ver) return null;
  const { cap, ecc, blocks } = SPEC[ver];
  // --- data bits
  const bits = [];
  const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xec; data.length < cap; pad = pad === 0xec ? 0x11 : 0xec) data.push(pad);
  // --- Reed-Solomon over GF(256)
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  let gen = [1];
  for (let i = 0; i < ecc; i++) {
    const next = new Array(gen.length + 1).fill(0);
    gen.forEach((g, j) => { next[j] ^= g; next[j + 1] ^= mul(g, EXP[i]); });
    gen = next;
  }
  const rs = (blk) => {
    const rem = new Array(ecc).fill(0);
    blk.forEach((b) => {
      const f = b ^ rem[0];
      rem.shift(); rem.push(0);
      for (let i = 0; i < ecc; i++) rem[i] ^= mul(gen[i + 1], f);
    });
    return rem;
  };
  const per = cap / blocks;
  const dBlocks = [], eBlocks = [];
  for (let b = 0; b < blocks; b++) { const d = data.slice(b * per, (b + 1) * per); dBlocks.push(d); eBlocks.push(rs(d)); }
  const seq = [];
  for (let i = 0; i < per; i++) dBlocks.forEach((d) => seq.push(d[i]));
  for (let i = 0; i < ecc; i++) eBlocks.forEach((e) => seq.push(e[i]));
  const stream = [];
  seq.forEach((b) => put2(b));
  function put2(b) { for (let i = 7; i >= 0; i--) stream.push((b >>> i) & 1); }
  // --- matrix
  const n = 17 + ver * 4;
  const M = Array.from({ length: n }, () => new Array(n).fill(0));
  const F = Array.from({ length: n }, () => new Array(n).fill(false)); // function modules
  const set = (r, c, v) => { if (r >= 0 && r < n && c >= 0 && c < n) { M[r][c] = v ? 1 : 0; F[r][c] = true; } };
  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      set(r0 + r, c0 + c, inside && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)));
    }
  };
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  if (ver >= 2) {
    const p = [6, 4 * ver + 10];
    p.forEach((r) => p.forEach((c) => {
      if ((r === 6 && c === 6) || (r === 6 && c === p[1] && false)) return;
      if (F[r][c] && !(r === p[1] && c === p[1])) return; // overlaps a finder
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }));
  }
  set(n - 8, 8, 1); // dark module
  for (let i = 0; i < 9; i++) { if (!F[8][i]) set(8, i, 0); if (!F[i][8]) set(i, 8, 0); }
  for (let i = 0; i < 8; i++) { if (!F[8][n - 1 - i]) set(8, n - 1 - i, 0); if (!F[n - 1 - i][8]) set(n - 1 - i, 8, 0); }
  // data placement (zig-zag)
  const cells = [];
  for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) {
    if (c === 6) c--;
    for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (let k = 0; k < 2; k++) if (!F[r][c - k]) cells.push([r, c - k]); }
  }
  const masks = [
    (r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];
  const build = (mask) => {
    const G = M.map((row) => row.slice());
    cells.forEach(([r, c], i) => { const bit = i < stream.length ? stream[i] : 0; G[r][c] = bit ^ (masks[mask](r, c) ? 1 : 0); });
    // format info (ECC L = 01)
    let fmt = (1 << 3) | mask, rem = fmt;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    fmt = (((1 << 3) | mask) << 10 | (rem & 0x3ff)) ^ 0x5412;
    const bit = (i) => (fmt >>> i) & 1;
    for (let i = 0; i <= 5; i++) G[i][8] = bit(i);
    G[7][8] = bit(6); G[8][8] = bit(7); G[8][7] = bit(8);
    for (let i = 9; i < 15; i++) G[8][14 - i] = bit(i);
    for (let i = 0; i < 8; i++) G[8][n - 1 - i] = bit(i);
    for (let i = 8; i < 15; i++) G[n - 15 + i][8] = bit(i);
    G[n - 8][8] = 1;
    return G;
  };
  const penalty = (G) => {
    let p = 0;
    for (let pass = 0; pass < 2; pass++) for (let a = 0; a < n; a++) {
      let run = 1;
      for (let b = 1; b < n; b++) {
        const cur = pass ? G[b][a] : G[a][b], prev = pass ? G[b - 1][a] : G[a][b - 1];
        if (cur === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
      }
    }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) if (G[r][c] === G[r][c + 1] && G[r][c] === G[r + 1][c] && G[r][c] === G[r + 1][c + 1]) p += 3;
    let dark = 0; G.forEach((row) => row.forEach((v) => (dark += v)));
    p += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
    return p;
  };
  let best = null, bestP = Infinity;
  for (let m = 0; m < 8; m++) { const G = build(m); const p = penalty(G); if (p < bestP) { bestP = p; best = G; } }
  return best;
}
// Draws the QR code as one crisp SVG path (no image, no external service: the address never leaves the page).
function QrSvg({ value, size = 168 }) {
  const m = useMemo(() => (value ? makeQr(value) : null), [value]);
  if (!m) return null;
  const n = m.length;
  let d = '';
  m.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v) d += `M${c + 4} ${r + 4}h1v1h-1z`;
    })
  );
  return (
    <svg viewBox={`0 0 ${n + 8} ${n + 8}`} width={size} height={size} role="img" aria-label="QR code of the deposit address" shapeRendering="crispEdges" className="bg-white rounded-xl border border-slate-200">
      <rect width={n + 8} height={n + 8} fill="#fff" />
      <path d={d} fill="#0f172a" />
    </svg>
  );
}
const DEPOSIT_METHOD_WALLET = { 'USDT (TRC-20)': 'usdt-trc20', 'USDT (ERC-20)': 'usdt-erc20', 'Ethereum (ETH)': 'eth-erc20', 'Bitcoin (BTC)': 'btc' };
function CashRequests({ items }) {
  if (!items || items.length === 0) return null;
  const meta = {
    PENDING: { label: 'Pending review', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    APPROVED: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    REJECTED: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  };
  return (
    <div className="td-panel rounded-3xl p-5 sm:p-6 max-w-2xl mx-auto">
      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 mb-1 border-b border-slate-200">
        <Clock className="w-4 h-4 text-blue-600" />
        <span>Your recent requests</span>
      </h3>
      <ul className="divide-y divide-slate-100">
        {items.slice(0, 8).map((t) => {
          const m = meta[t.status] || meta.PENDING;
          const dep = t.type === 'DEPOSIT';
          return (
            <li key={t.id} className="py-3 flex items-center gap-3">
              <span className={`p-2 rounded-xl border ${dep ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
                {dep ? <Wallet className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-900">
                  {dep ? 'Deposit' : 'Withdrawal'} <span className="td-num">{fmtUSD(t.amount)}</span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {t.method || '—'} · {t.createdAt ? new Date(t.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                  {t.status === 'REJECTED' && t.note ? ` · ${t.note}` : ''}
                </div>
              </div>
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${m.cls}`}>{m.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
function TerminalStyles() {
  return (
    <style>{`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
html,body,#root,#__next{margin:0!important;padding:0!important;width:100%!important;max-width:none!important;min-height:100%;border:0!important;display:block!important;text-align:left!important;background:#F4F7FB}
body{overflow-x:hidden}
.td-root{
width:100%; max-width:none; min-height:100vh; min-height:100dvh; margin:0; border:0;
--td-blue:#2563EB; --td-blue-dark:#1D4ED8; --td-blue-soft:#EFF6FF; --td-blue-line:#BFDBFE;
--td-bg:#F4F7FB; --td-line:#E2E8F0; --td-ink:#0F172A;
font-family:'Inter',ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
-webkit-font-smoothing:antialiased; background:var(--td-bg); color:var(--td-ink);
}
.td-num{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
@keyframes tdFadeUp{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}
@keyframes tdPulseRing{0%{transform:scale(.85);opacity:.9}70%{transform:scale(2.2);opacity:0}100%{opacity:0}}
@keyframes tdMarquee{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
@keyframes tdFlashUp{0%{background-color:rgba(16,185,129,.22)}100%{background-color:transparent}}
@keyframes tdFlashDown{0%{background-color:rgba(244,63,94,.20)}100%{background-color:transparent}}
@keyframes tdGlow{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes tdSpin{to{transform:rotate(360deg)}}
@keyframes tdToast{0%{opacity:0;transform:translate3d(0,12px,0)}12%{opacity:1;transform:none}88%{opacity:1;transform:none}100%{opacity:0;transform:translate3d(0,12px,0)}}
.td-enter{animation:tdFadeUp .4s cubic-bezier(.16,1,.3,1) both}
.td-glow{animation:tdGlow 3.2s ease-in-out infinite}
.td-spin{animation:tdSpin 1.1s linear infinite}
.td-toast{animation:tdToast 2.6s ease both}
.td-flash-up{animation:tdFlashUp .7s ease-out}
.td-flash-down{animation:tdFlashDown .7s ease-out}
.td-marquee{display:flex;width:max-content;animation:tdMarquee 48s linear infinite}
.td-marquee:hover{animation-play-state:paused}
.td-fade-x{-webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent);mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}
.td-panel{background:#fff;border:1px solid var(--td-line);box-shadow:0 1px 2px rgba(15,23,42,.04),0 10px 28px -14px rgba(30,64,175,.16)}
.td-inset{background:#F8FAFC;border:1px solid var(--td-line)}
.td-field{background:#fff;border:1px solid #CBD5E1;color:var(--td-ink);transition:border-color .15s,box-shadow .15s}
.td-field::placeholder{color:#94A3B8}
.td-field:focus{outline:none;border-color:var(--td-blue);box-shadow:0 0 0 3px rgba(37,99,235,.16)}
.td-row{transition:background-color .18s,border-color .18s,box-shadow .18s}
.td-row:hover{background-color:var(--td-blue-soft)}
.td-primary{background:linear-gradient(96deg,#2563EB,#1D4ED8);box-shadow:0 8px 18px -10px rgba(37,99,235,.75)}
.td-primary:hover{filter:brightness(1.08)}
.td-buy{background:linear-gradient(96deg,#16A34A,#059669);transition:filter .25s,transform .25s,box-shadow .25s}
.td-buy:hover{filter:brightness(1.08);transform:translateY(-2px);box-shadow:0 14px 26px -14px rgba(5,150,105,.9)}
.td-sell{background:linear-gradient(96deg,#E11D48,#DC2626);transition:filter .25s,transform .25s,box-shadow .25s}
.td-sell:hover{filter:brightness(1.08);transform:translateY(-2px);box-shadow:0 14px 26px -14px rgba(225,29,72,.9)}
.td-scroll{scrollbar-width:thin;scrollbar-color:rgba(100,116,139,.35) transparent}
.td-scroll::-webkit-scrollbar{width:7px;height:7px}
.td-scroll::-webkit-scrollbar-track{background:transparent}
.td-scroll::-webkit-scrollbar-thumb{background:rgba(100,116,139,.3);border-radius:99px}
.td-scroll::-webkit-scrollbar-thumb:hover{background:rgba(37,99,235,.55)}
.td-bottomnav{padding-bottom:env(safe-area-inset-bottom)}
.td-root a:focus-visible,.td-root button:focus-visible,.td-root select:focus-visible,.td-root [role="button"]:focus-visible{outline:2px solid var(--td-blue);outline-offset:2px;border-radius:10px}
@media (prefers-reduced-motion: reduce){
.td-root *,.td-root *::before,.td-root *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}
}
`}</style>
  );
}
/* ---- TradingView loader (single shared promise) ---- */
let tvScriptPromise = null;
function loadTradingView() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.TradingView && window.TradingView.widget) return Promise.resolve(window.TradingView);
  if (tvScriptPromise) return tvScriptPromise;
  tvScriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://s3.tradingview.com/tv.js';
    s.async = true;
    s.onload = () => (window.TradingView ? resolve(window.TradingView) : reject(new Error('tv missing')));
    s.onerror = () => reject(new Error('tv blocked'));
    document.head.appendChild(s);
  });
  return tvScriptPromise;
}
/* ---- Fallback chart: the original simulated candle wave ---- */
function FallbackCandles() {
  return (
    <div className="h-full w-full relative overflow-hidden rounded-xl td-inset">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 grid grid-rows-4 grid-cols-6 opacity-60 pointer-events-none">
        {[...Array(24)].map((_, i) => (
          <div key={i} className="border-r border-b border-slate-200" />
        ))}
      </div>
      <div className="h-full w-full flex items-end justify-between space-x-1.5 p-4 pt-10 relative z-10">
        {[40, 55, 35, 60, 75, 50, 65, 80, 70, 85, 90, 60, 75, 95, 80, 100].map((h, idx) => (
          <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
            <div className="w-0.5 bg-slate-300 h-full" />
            <div
              style={{ height: `${h}%` }}
              className={`w-full rounded-sm transition-all duration-500 ${
                idx % 2 === 0 ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-gradient-to-t from-rose-600 to-rose-400'
              }`}
            />
          </div>
        ))}
      </div>
      <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center">
        <span className="text-[11px] td-num text-slate-600 bg-white/90 border border-slate-200 rounded-full px-3 py-1">
          Offline preview — chart feed unavailable
        </span>
      </div>
    </div>
  );
}
/* ---- Professional TradingView chart panel ---- */
function TradingViewChart({ tvSymbol, interval }) {
  const holderRef = useRef(null);
  const idRef = useRef(`tv_${Math.random().toString(36).slice(2, 10)}`);
  const [status, setStatus] = useState('loading'); // loading | ready | failed
  useEffect(() => {
    let cancelled = false;
    let widget = null;
    setStatus('loading');
    const timeout = setTimeout(() => {
      if (!cancelled) setStatus((s) => (s === 'loading' ? 'failed' : s));
    }, 9000);
    loadTradingView()
      .then((TV) => {
        if (cancelled || !holderRef.current) return;
        holderRef.current.innerHTML = '';
        const mount = document.createElement('div');
        mount.id = idRef.current;
        mount.style.height = '100%';
        mount.style.width = '100%';
        holderRef.current.appendChild(mount);
        widget = new TV.widget({
          container_id: idRef.current,
          symbol: tvSymbol,
          interval: interval,
          autosize: true,
          theme: 'light',
          style: '1',
          locale: 'en',
          timezone: 'Etc/UTC',
          toolbar_bg: '#F8FAFC',
          hide_top_toolbar: false,
          hide_legend: false,
          allow_symbol_change: false,
          save_image: false,
          withdateranges: true,
          details: false,
          backgroundColor: 'rgba(255,255,255,1)',
          gridColor: 'rgba(15,23,42,0.06)',
          studies: [],
        });
        clearTimeout(timeout);
        if (!cancelled) setStatus('ready');
      })
      .catch(() => {
        clearTimeout(timeout);
        if (!cancelled) setStatus('failed');
      });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      try {
        if (widget && typeof widget.remove === 'function') widget.remove();
      } catch (e) {
        /* widget already torn down */
      }
      if (holderRef.current) holderRef.current.innerHTML = '';
    };
  }, [tvSymbol, interval]);
  if (status === 'failed') return <FallbackCandles />;
  return (
    <div className="relative h-full w-full rounded-xl overflow-hidden td-inset">
      <div ref={holderRef} className="h-full w-full" />
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white">
          <RefreshCw className="w-5 h-5 text-blue-600 td-spin" />
          <span className="td-num text-[11px] text-slate-500">Connecting live chart feed…</span>
        </div>
      )}
    </div>
  );
}
/* ---- Price cell that flashes green/red on tick ---- */
function PriceTick({ value, digits, className = '' }) {
  const prev = useRef(value);
  const [dir, setDir] = useState(null);
  useEffect(() => {
    if (Number.isFinite(value) && Number.isFinite(prev.current)) {
      if (value > prev.current) setDir('up');
      else if (value < prev.current) setDir('down');
    }
    prev.current = value;
    const t = setTimeout(() => setDir(null), 700);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <span
      className={`td-num inline-block rounded px-1 ${className} ${dir === 'up' ? 'td-flash-up text-emerald-700' : dir === 'down' ? 'td-flash-down text-rose-600' : ''}`}
    >
      {Number.isFinite(value) ? Number(value).toFixed(digits) : '—'}
    </span>
  );
}
/* ---- Profile field: only renders what actually exists on the account ---- */
function ProfileField({ icon: Icon, label, value }) {
  const has = value !== undefined && value !== null && String(value).trim() !== '';
  return (
    <div className="td-inset rounded-xl p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase mb-2">
        <Icon className="w-3.5 h-3.5 text-blue-600" />
        <span>{label}</span>
      </div>
      {has ? (
        <div className="text-sm font-semibold text-slate-900 break-words">{String(value)}</div>
      ) : (
        <div className="text-sm text-slate-400 italic">Not on file</div>
      )}
    </div>
  );
}
/* ---- Small shared pieces ---- */
function PanelTitle({ icon: Icon, children, right }) {
  return (
    <div className="flex justify-between items-center gap-3 mb-4 pb-3 border-b border-slate-200">
      <h3 className="text-xs font-bold uppercase tracking-wide text-blue-700 flex items-center gap-2">
        <Icon className="w-4 h-4" />
        <span>{children}</span>
      </h3>
      {right}
    </div>
  );
}
// ==========================================
// 5. ACCOUNT SYNC + VALUATION HELPERS
// ==========================================
// The SERVER owns every balance, position and KYC decision (one database shared with the CRM).
// This page only displays what the server says; nothing financial is read from localStorage.
const getAccountKey = (user) => {
  const k = user && (user.id ?? user._id ?? user.clientId ?? user.email ?? user.username);
  return k ? String(k).trim().toLowerCase() : null;
};
const getClientId = (user) => {
  const raw = user && (user.id ?? user.clientId ?? user._id);
  const n = parseInt(String(raw ?? '').replace(/^CL-/i, ''), 10);
  return Number.isInteger(n) && n > 0 ? n : null;
};
// JSON helper for the server API. Throws an Error carrying the server's message and HTTP status.
const apiCall = async (method, path, { token, body } = {}) => {
  const res = await fetch(`${QUOTE_HTTP_URL || ''}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    /* non-JSON error page */
  }
  if (!res.ok || data.success === false) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
};
const toPosition = (p) => ({ ...p, type: p.type || p.side, live: true, time: p.openedAt ? new Date(p.openedAt).toLocaleTimeString() : '' });
const readFileAsBase64 = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(new Error('Could not read the selected file.'));
    r.readAsDataURL(file);
  });
// Keep the session object other pages read in step with the server balance (display only).
const mirrorSession = (balance) => {
  try {
    const raw = localStorage.getItem('current_user');
    if (!raw) return;
    const u = JSON.parse(raw);
    if (u.balance === balance && u.balanceUSD === balance) return;
    localStorage.setItem('current_user', JSON.stringify({ ...u, balance, balanceUSD: balance }));
  } catch (e) {
    /* storage unavailable */
  }
};
const KYC_UI = {
  unverified: { label: 'Unverified', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  pending: { label: 'Under review', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  verified: { label: 'Verified', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const contractMultiplierFor = (symbol) => (MULTI_ASSET_REGISTRY[symbol]?.category === 'Forex' ? 100000 : 100);

const round2 = (n) => parseFloat(Number(n).toFixed(2));

// ---------- Live quote helpers ----------
const fmtPnl = (p) => (p === null || p === undefined ? '—' : p >= 0 ? `+$${p.toFixed(2)}` : `-$${Math.abs(p).toFixed(2)}`);
const pnlColor = (p) => (p === null || p === undefined ? 'text-slate-400' : p >= 0 ? 'text-emerald-700' : 'text-rose-600');
const isQuoteLive = (q) => !!q && q.tradeable !== false && !q.stale;
const fmtPrice = (v, digits) => (Number.isFinite(v) ? Number(v).toFixed(digits) : '—');
const quoteMid = (q) => (q ? (q.bid + q.ask) / 2 : null);
const quoteChangePct = (q) => (q && q.open ? ((quoteMid(q) - q.open) / q.open) * 100 : null);
const formatSpread = (asset, q) => {
  if (!q) return '—';
  const diff = q.ask - q.bid;
  if (asset.category === 'Forex') {
    const pip = asset.digits >= 4 ? 0.0001 : 0.01; // JPY-style pairs: 0.01
    return `${(diff / pip).toFixed(1)} pips${q.est ? ' (est.)' : ''}`;
  }
  return `${diff.toFixed(asset.digits)}${q.est ? ' (est.)' : ''}`;
};

// P&L is computed in the pair's quote currency; convert it to USD with live rates.
const quoteToUsd = (symbol, quotes) => {
  if (!symbol.includes('/')) return 1;
  const quoteCcy = symbol.split('/')[1];
  if (quoteCcy === 'USD') return 1;
  const direct = quotes[`${quoteCcy}/USD`];
  if (direct) return quoteMid(direct);
  const inverse = quotes[`USD/${quoteCcy}`];
  if (inverse) return 1 / quoteMid(inverse);
  return null;
};

/* ---- Live quote subscription ----
   Primary transport is the back end's WebSocket (full snapshot on connect, then
   incremental ticks). If the socket drops, quotes are polled over HTTP until it
   reconnects; if both fail, every quote is flagged stale so nothing can trade on
   an old price. */
function useLiveQuotes(bridge) {
  const [quotes, setQuotes] = useState({});
  const [feed, setFeed] = useState({ status: 'connecting', lastTick: null, feeds: null });
  useEffect(() => {
    let alive = true;
    let ws = null;
    let reconnectTimer = null;
    let pollTimer = null;
    let watchdog = null;
    let attempt = 0;
    let lastMsg = 0;
    let pollFailures = 0;
    // Identify this socket to the server so it can push THIS client's balance / KYC / position updates.
    const sendAuth = () => {
      const b = bridge && bridge.current;
      if (!b || !b.clientId || !ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(JSON.stringify({ action: 'AUTH', token: b.token || undefined, clientId: b.clientId }));
    };
    if (bridge && bridge.current) bridge.current.reauth = sendAuth;

    const merge = (incoming, full, meta) => {
      if (!alive || !incoming) return;
      setQuotes((prev) => {
        const next = full ? {} : { ...prev };
        Object.keys(incoming).forEach((sym) => {
          const q = incoming[sym];
          if (q && Number.isFinite(q.bid) && Number.isFinite(q.ask)) next[sym] = q;
        });
        return next;
      });
      setFeed((f) => ({ status: meta.status, lastTick: Date.now(), feeds: meta.feeds || f.feeds }));
    };

    const markAllStale = () =>
      setQuotes((prev) => {
        const next = {};
        Object.keys(prev).forEach((k) => {
          next[k] = { ...prev[k], stale: true };
        });
        return next;
      });

    const base = () => QUOTE_HTTP_URL || '';
    const poll = async () => {
      try {
        const res = await fetch(`${base()}/api/quotes`, { cache: 'no-store' });
        const body = await res.json();
        if (!res.ok || !body.quotes) throw new Error('bad response');
        pollFailures = 0;
        merge(body.quotes, true, { status: 'polling', feeds: body.feeds });
      } catch (e) {
        pollFailures += 1;
        if (alive && pollFailures >= 2) {
          setFeed((f) => ({ ...f, status: 'offline' }));
          markAllStale();
        }
      }
    };
    const startPolling = () => {
      if (pollTimer) return;
      poll();
      pollTimer = setInterval(poll, QUOTE_POLL_MS);
    };
    const stopPolling = () => {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
      pollFailures = 0;
    };

    const connect = () => {
      if (!alive) return;
      const url = QUOTE_WS_URL || `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`;
      try {
        ws = new WebSocket(url);
      } catch (e) {
        startPolling();
        reconnectTimer = setTimeout(connect, 3000);
        return;
      }
      const socket = ws;
      socket.onopen = () => {
        attempt = 0;
        lastMsg = Date.now();
        stopPolling();
        sendAuth();
      };
      socket.onmessage = (evt) => {
        lastMsg = Date.now();
        let msg;
        try {
          msg = JSON.parse(evt.data);
        } catch (e) {
          return;
        }
        if (msg && msg.type === 'MARKET_TICK' && msg.data) {
          merge(msg.data.prices || {}, !!msg.data.full, { status: 'live', feeds: msg.data.feeds });
        } else if (msg && msg.type && bridge && bridge.current && bridge.current.onEvent) {
          bridge.current.onEvent(msg); // BALANCE_UPDATE, POSITIONS_UPDATE, KYC_UPDATE, ACCOUNT_DELETED ...
        }
      };
      socket.onclose = () => {
        if (!alive || socket !== ws) return;
        setFeed((f) => ({ ...f, status: f.status === 'offline' ? 'offline' : 'polling' }));
        startPolling();
        const delay = Math.min(1000 * 2 ** attempt, 10000);
        attempt += 1;
        reconnectTimer = setTimeout(connect, delay);
      };
      socket.onerror = () => {
        try {
          socket.close();
        } catch (e) {
          /* noop */
        }
      };
    };

    // A socket that stays open but silent is as bad as a closed one.
    watchdog = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN && Date.now() - lastMsg > QUOTE_SILENCE_MS) {
        try {
          ws.close();
        } catch (e) {
          /* noop */
        }
      }
    }, 2000);

    connect();
    return () => {
      alive = false;
      clearTimeout(reconnectTimer);
      clearInterval(watchdog);
      stopPolling();
      if (ws) {
        ws.onclose = null;
        ws.onerror = null;
        try {
          ws.close();
        } catch (e) {
          /* noop */
        }
      }
    };
  }, []);
  return { quotes, feed };
}

export default function TradingDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('assets');
  const [selectedCountry, setSelectedCountry] = useState('Philippines');
  // status: 'unverified' | 'pending' (under review) | 'verified' | 'rejected'. Always loaded from the server.
  const [kycState, setKycState] = useState({
    status: 'unverified',
    fullName: '',
    idNumber: '',
    documentType: 'Passport',
    note: '',
  });
  const [kycBusy, setKycBusy] = useState(false);
  const kycFileInputRef = useRef(null);
  const [kycFile, setKycFile] = useState(null);
  const [kycFileError, setKycFileError] = useState('');
  const handleKycFile = (file) => {
    if (!file) return;
    const typeOk =
      ['image/png', 'image/jpeg', 'application/pdf'].includes(file.type) || (!file.type && /\.(png|jpe?g|pdf)$/i.test(file.name));
    if (!typeOk) {
      setKycFile(null);
      setKycFileError('Unsupported file type. Please upload a PNG, JPG or PDF.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setKycFile(null);
      setKycFileError('File is too large. Maximum size is 10MB.');
      return;
    }
    setKycFileError('');
    setKycFile(file);
  };
  const [currentUser, setCurrentUser] = useState(null);
  // Profile details as stored on the server (account creation): the source of truth for name / email / phone
  const [serverProfile, setServerProfile] = useState(null);
  // Financial state. Everything below is a mirror of the server record; it is replaced by every
  // snapshot / pushed event. Equity is derived: balance + total floating PnL.
  const [balanceUSD, setBalanceUSD] = useState(0.0);
  const [bonusUSD, setBonusUSD] = useState(0.0);
  const [positionsState, setPositionsState] = useState([]);
  const [accountKey, setAccountKey] = useState(null); // set once the first server snapshot has arrived
  const [accountError, setAccountError] = useState('');
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [tradeBusy, setTradeBusy] = useState(false);
  // Deposit / withdrawal requests: the server is the source of truth (status changes arrive as pushed events)
  const [txList, setTxList] = useState([]);
  const [cashBusy, setCashBusy] = useState(false);
  const [cashError, setCashError] = useState('');
  const [closingId, setClosingId] = useState(null);
  const profileUser = useMemo(() => {
    const u = currentUser || {};
    const sp = serverProfile || {};
    const pick = (...v) => v.find((x) => typeof x === 'string' && x.trim()) || '';
    if (!currentUser && !serverProfile) return null;
    return {
      ...u,
      fullName: pick(sp.fullName, u.fullName, u.full_name, u.name),
      email: pick(sp.email, u.email),
      phone: pick(sp.phone, u.phone),
      createdAt: pick(sp.createdAt, u.createdAt, u.created_at),
      id: sp.id || u.id,
    };
  }, [currentUser, serverProfile]);
  const marginUsed = useMemo(() => round2(positionsState.reduce((sum, p) => sum + (Number(p.margin) || 0), 0)), [positionsState]);
  const accountKeyRef = useRef(null);
  const sessionRef = useRef({ token: null, clientId: null });
  const kycStatusRef = useRef('unverified');
  const handlersRef = useRef({});
  const accountBridge = useRef({ token: null, clientId: null, onEvent: null, reauth: null });
  // Watch for the logged-in account (login page writes `current_user`); detects account switches.
  useEffect(() => {
    const syncUserData = () => {
      try {
        const raw = localStorage.getItem('current_user');
        if (!raw) return;
        const user = JSON.parse(raw);
        setCurrentUser((prev) => (JSON.stringify(prev) === JSON.stringify(user) ? prev : user));
      } catch (e) {
        setCurrentUser(null);
      }
    };
    syncUserData();
    const interval = setInterval(syncUserData, 2000);
    return () => clearInterval(interval);
  }, []);
  // Server snapshot -> screen state (balance, KYC, forced password change)
  const applyClientSnapshot = (client) => {
    if (!client) return;
    const bal = Number(client.balance) || 0;
    setBalanceUSD(bal);
    setBonusUSD(Number(client.bonus) || 0);
    setMustChangePassword(!!client.must_change_password);
    setServerProfile((prev) => {
      const next = {
        fullName: client.fullName || client.full_name || '',
        email: client.email || '',
        phone: client.phone || '',
        createdAt: client.created_at || '',
        id: client.id,
      };
      return prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
    mirrorSession(bal);
    applyKyc(client);
  };
  const applyKyc = (k) => {
    const status = k.kyc_state || 'unverified';
    kycStatusRef.current = status;
    setKycState((prev) => ({
      ...prev,
      status,
      note: k.kyc_note || '',
      fullName: prev.fullName || k.kyc_full_name || '',
      idNumber: prev.idNumber || k.kyc_id_number || '',
      documentType: prev.fullName || prev.idNumber ? prev.documentType : k.kyc_doc_type || prev.documentType,
    }));
  };
  const upsertTx = (tx) => {
    if (!tx || !tx.id) return;
    setTxList((prev) => [tx, ...prev.filter((t) => t.id !== tx.id)].sort((a, b) => b.id - a.id).slice(0, 30));
  };
  const sessionEnded = () => {
    setServerProfile(null);
    try {
      localStorage.removeItem('current_user');
    } catch (e) {
      /* noop */
    }
    navigate('/');
  };
  // Pushed from the server the instant something changes (CRM balance edit, KYC decision, trade ...)
  const applyEvent = (msg) => {
    const myId = sessionRef.current.clientId;
    if (msg.type === 'AUTH_ERROR') return sessionEnded(); // token revoked (password reset / deleted / expired)
    if (msg.type === 'ACCOUNT_DELETED' && msg.clientId === myId) return sessionEnded();
    if (msg.clientId !== myId) return;
    if (msg.type === 'BALANCE_UPDATE') {
      setBalanceUSD(Number(msg.balance) || 0);
      setBonusUSD(Number(msg.bonus) || 0);
      mirrorSession(Number(msg.balance) || 0);
    } else if (msg.type === 'TRANSACTION_UPDATE' && msg.transaction) {
      const t = msg.transaction;
      upsertTx(t);
      if (t.status === 'APPROVED') {
        showToast(
          t.type === 'DEPOSIT' ? `Your deposit of ${fmtUSD(t.amount)} was approved and credited to your balance.` : `Your withdrawal of ${fmtUSD(t.amount)} was approved and deducted from your balance.`,
          'ok',
          6000
        );
      } else if (t.status === 'REJECTED') {
        showToast(`Your ${t.type === 'DEPOSIT' ? 'deposit' : 'withdrawal'} of ${fmtUSD(t.amount)} was rejected${t.note ? `: ${t.note}` : '.'}`, 'error', 7000);
      }
    } else if (msg.type === 'POSITION_AUTO_CLOSED') {
      const label = msg.reason === 'STOP_LOSS' ? 'Stop loss hit' : msg.reason === 'TAKE_PROFIT' ? 'Take profit hit' : 'Margin call: position closed';
      const pnl = Number(msg.realizedPnl) || 0;
      showToast(`${label}: ${msg.side} ${msg.volume} lots ${msg.symbol} closed · ${pnl >= 0 ? '+' : '-'}$${Math.abs(pnl).toFixed(2)}`, pnl >= 0 ? 'ok' : 'error', 7000);
    } else if (msg.type === 'POSITIONS_UPDATE') {
      setPositionsState((msg.positions || []).map(toPosition));
    } else if (msg.type === 'KYC_UPDATE') {
      const before = kycStatusRef.current;
      applyKyc(msg);
      if (before !== msg.kyc_state) {
        if (msg.kyc_state === 'verified') showToast('Your identity has been verified.');
        else if (msg.kyc_state === 'rejected') showToast(msg.kyc_note ? `KYC rejected: ${msg.kyc_note}` : 'Your KYC documents were rejected. Please resubmit.', 'error');
      }
    }
  };
  handlersRef.current = { applyClientSnapshot, applyEvent, sessionEnded };
  // Load the account from the server, bind the live socket to it, and re-sync every 5s as a safety net.
  const loginId = getClientId(currentUser);
  const loginToken = currentUser && currentUser.token ? currentUser.token : null;
  useEffect(() => {
    if (!loginId) return undefined;
    let alive = true;
    if (accountKeyRef.current !== String(loginId)) {
      // different account than before: never show the previous account's numbers
      accountKeyRef.current = String(loginId);
      setAccountKey(null);
      setBalanceUSD(0);
      setBonusUSD(0);
      setPositionsState([]);
      setTxList([]);
      setKycState({ status: 'unverified', fullName: '', idNumber: '', documentType: 'Passport', note: '' });
    }
    sessionRef.current = { token: loginToken, clientId: loginId };
    accountBridge.current.token = loginToken;
    accountBridge.current.clientId = loginId;
    accountBridge.current.onEvent = (m) => handlersRef.current.applyEvent(m);
    if (accountBridge.current.reauth) accountBridge.current.reauth();
    const load = async () => {
      try {
        const data = await apiCall('GET', `/api/client/account/${loginId}`, { token: loginToken });
        if (!alive) return;
        handlersRef.current.applyClientSnapshot(data.client);
        setPositionsState((data.positions || []).map(toPosition));
        setAccountKey(String(loginId));
        setAccountError('');
        apiCall('GET', '/api/client/transactions', { token: loginToken })
          .then((d) => alive && setTxList(Array.isArray(d.transactions) ? d.transactions : []))
          .catch(() => {});
      } catch (e) {
        if (!alive) return;
        if (e.status === 401 || e.status === 403 || e.status === 404) handlersRef.current.sessionEnded();
        else setAccountError(e.message || 'Cannot reach the server');
      }
    };
    load();
    const t = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [loginId, loginToken]);
  // Active Selected Market Ticker
  const [selectedAssetKey, setSelectedAssetKey] = useState('EUR/USD');
  const { quotes, feed } = useLiveQuotes(accountBridge);
  // Order Ticket State
  const [orderVolume, setOrderVolume] = useState('1.00');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  // Deposit addresses come from the server, so they cannot be edited in the browser.
  const [depositAddrs, setDepositAddrs] = useState({ regional: {}, wallets: {} });
  useEffect(() => {
    let alive = true;
    apiCall('GET', '/api/deposit-addresses')
      .then((d) => alive && setDepositAddrs({ regional: d.regional || {}, wallets: d.wallets || {} }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  // Margin shown on the order ticket is the server's own calculation for this instrument and size.
  const [marginQuote, setMarginQuote] = useState(null);
  const [stopOutLevel, setStopOutLevel] = useState(null);
  // Favourite instruments (kept in this browser)
  const [favs, setFavs] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem('meridian_favourites') || '[]');
      return Array.isArray(v) ? v.filter((k) => typeof k === 'string') : [];
    } catch (e) {
      return [];
    }
  });
  const toggleFav = (symbol) =>
    setFavs((prev) => {
      const next = prev.includes(symbol) ? prev.filter((k) => k !== symbol) : [...prev, symbol];
      try {
        localStorage.setItem('meridian_favourites', JSON.stringify(next));
      } catch (e) {
        /* storage unavailable: favourites last for this visit only */
      }
      return next;
    });
  // Funds menu in the header (green $): Deposit / Withdrawal / History
  const [cashMenuOpen, setCashMenuOpen] = useState(false);
  const [historyTx, setHistoryTx] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('ALL');
  // KYC page: identity verification / other documents (proof of funds ...)
  const [kycTab, setKycTab] = useState('identity');
  const [otherDocs, setOtherDocs] = useState([]);
  const [otherTypes, setOtherTypes] = useState(['Proof of funds', 'Proof of address', 'Bank statement', 'Source of wealth', 'Other']);
  const [otherType, setOtherType] = useState('Proof of funds');
  const [otherFile, setOtherFile] = useState(null);
  const [otherFileError, setOtherFileError] = useState('');
  const [otherBusy, setOtherBusy] = useState(false);
  const [otherLoaded, setOtherLoaded] = useState(false);
  const otherFileInputRef = useRef(null);
  // Edit stop loss / take profit of an open position
  const [editPos, setEditPos] = useState(null); // { id, symbol, type, sl, tp }
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState('');
  // Deposit page steps: 1 method, 2 address, 3 amount, 4 submitted
  const [depStep, setDepStep] = useState(1);
  // Header height, so the mobile account bar can stick right under it
  const headerRef = useRef(null);
  const [headerH, setHeaderH] = useState(57);
  useEffect(() => {
    const measure = () => headerRef.current && setHeaderH(headerRef.current.offsetHeight);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  useEffect(() => {
    const vol = parseFloat(orderVolume);
    if (!(vol > 0)) {
      setMarginQuote(null);
      return undefined;
    }
    let alive = true;
    const load = () =>
      apiCall('GET', `/api/trade/margin?symbol=${encodeURIComponent(selectedAssetKey)}&volume=${vol}`)
        .then((d) => {
          if (!alive) return;
          setMarginQuote(d.available ? d.margin : null);
          if (Number.isFinite(d.stopOut)) setStopOutLevel(d.stopOut);
        })
        .catch(() => alive && setMarginQuote(null));
    const t = setTimeout(load, 250);
    const iv = setInterval(load, 3000);
    return () => {
      alive = false;
      clearTimeout(t);
      clearInterval(iv);
    };
  }, [selectedAssetKey, orderVolume]);
  // Real-time valuation: every position is marked to the live market on each quote
  // update. Longs are valued at the bid (what you could sell at), shorts at the ask
  // (what it costs to buy back); P&L is converted to USD with live FX rates.
  // Positions saved before the live feed existed (no `live` flag) were opened at
  // simulated prices, so they are carried flat at 0 P&L instead of being compared
  // with real quotes.
  const openPositions = useMemo(
    () =>
      positionsState.map((pos) => {
        const q = quotes[pos.symbol];
        if (pos.live !== true) {
          return { ...pos, legacy: true, currentPrice: pos.openPrice, closable: true, pnl: 0 };
        }
        if (!q) return { ...pos, currentPrice: null, closable: false, pnl: null };
        const currentPrice = pos.type === 'BUY' ? q.bid : q.ask;
        const conv = quoteToUsd(pos.symbol, quotes);
        const priceDelta = pos.type === 'BUY' ? currentPrice - pos.openPrice : pos.openPrice - currentPrice;
        return {
          ...pos,
          currentPrice,
          closable: isQuoteLive(q),
          pnl: conv === null ? null : round2(priceDelta * pos.volume * contractMultiplierFor(pos.symbol) * conv),
        };
      }),
    [positionsState, quotes],
  );
  const floatingPnL = useMemo(() => round2(openPositions.reduce((sum, p) => sum + (p.pnl || 0), 0)), [openPositions]);
  // Equity = Balance + total floating PnL of all active positions
  const equityUSD = round2(balanceUSD + floatingPnL);
  // Integrated Deposit Form & Modal State
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [selectedDepositMethod, setSelectedDepositMethod] = useState('USDT (TRC-20)');
  const [depositAmountUsdt, setDepositAmountUsdt] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedWalletId, setCopiedWalletId] = useState(null);
  // Withdrawal Modal State
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({
    accountName: '',
    amount: '',
    paymentMethod: 'Bank Transfer',
    paymentDetails: '',
  });
  // Filter Assets by Category
  const [assetCategoryFilter, setAssetCategoryFilter] = useState('ALL');
  // Presentation-only state
  const [assetSearch, setAssetSearch] = useState('');
  const [chartInterval, setChartInterval] = useState('60');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  // Close the account menu with Escape
  useEffect(() => {
    if (!accountMenuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [accountMenuOpen]);
  // Scroll back to the top whenever the view changes
  useEffect(() => {
    try {
      window.scrollTo({ top: 0 });
    } catch (e) {
      /* non-browser env */
    }
  }, [activeTab]);
  const activeAsset = MULTI_ASSET_REGISTRY[selectedAssetKey];
  const activeQuote = quotes[selectedAssetKey] || null;
  const activeBid = activeQuote ? activeQuote.bid : null;
  const activeAsk = activeQuote ? activeQuote.ask : null;
  const canTrade = isQuoteLive(activeQuote) && feed.status !== 'offline';
  const tradeBlockReason = !activeQuote
    ? 'No live quote for this instrument.'
    : feed.status === 'offline'
      ? 'Price feed offline.'
      : activeQuote.tradeable === false || activeQuote.stale
        ? 'Market closed or quote stale.'
        : '';
  const activeCryptoConfig = { ...REGIONAL_CRYPTO_CONFIG[selectedCountry], walletAddress: depositAddrs.regional[selectedCountry] || '' };
  const depWalletId = DEPOSIT_METHOD_WALLET[selectedDepositMethod];
  const depWallet = CRYPTO_WALLETS.find((w) => w.id === depWalletId);
  const depAddress = depWallet ? depositAddrs.wallets[depWallet.id] || '' : activeCryptoConfig.walletAddress;
  const depNetwork = depWallet ? depWallet.network : activeCryptoConfig.network;
  const depCurrency = depWallet ? depWallet.currency : activeCryptoConfig.currency;
  const lastDeposit = txList.filter((t) => t.type === 'DEPOSIT').sort((x, y) => (Number(y.id) || 0) - (Number(x.id) || 0))[0];
  const goTo = (key) => {
    if (key === 'deposit') setDepStep(1);
    setActiveTab(key);
    setAccountMenuOpen(false);
  };
  const showToast = (msg, tone = 'ok', ms) => {
    const dur = ms || (tone === 'error' ? 4200 : 2600);
    const id = Date.now();
    setToast({ msg, tone, id, ms: dur });
    setTimeout(() => setToast((cur) => (cur && cur.id === id ? null : cur)), dur);
  };
  // Orders are filled by the SERVER at the live bid/ask; the screen only shows what it confirmed.
  const handleExecuteTrade = async (type) => {
    if (tradeBusy) return;
    if (!canTrade) {
      showToast(tradeBlockReason || 'Trading unavailable.', 'error');
      return;
    }
    const { token, clientId } = sessionRef.current;
    if (!clientId) {
      showToast('Please sign in again to trade.', 'error');
      return;
    }
    const vol = parseFloat(orderVolume) || 0.1;
    setTradeBusy(true);
    try {
      const data = await apiCall('POST', '/api/trade/open', {
        token,
        body: { clientId, symbol: selectedAssetKey, side: type, volume: vol, sl: parseFloat(stopLoss) || 0, tp: parseFloat(takeProfit) || 0 },
      });
      const pos = toPosition(data.position);
      setPositionsState((prev) => [pos, ...prev.filter((p) => p.id !== pos.id)]);
      if (Number.isFinite(data.balance)) setBalanceUSD(data.balance);
      showToast(`${type} ${vol} lots ${selectedAssetKey} @ ${Number(pos.openPrice).toFixed(activeAsset.digits)}`);
    } catch (e) {
      showToast(e.message || 'Order rejected.', 'error');
    } finally {
      setTradeBusy(false);
    }
  };
  const handleModifyPosition = async (e) => {
    e.preventDefault();
    if (!editPos || editBusy) return;
    const { token, clientId } = sessionRef.current;
    if (!clientId) {
      setEditError('Please sign in again.');
      return;
    }
    setEditBusy(true);
    setEditError('');
    try {
      const data = await apiCall('POST', '/api/trade/modify', {
        token,
        body: { clientId, positionId: editPos.id, sl: parseFloat(editPos.sl) || 0, tp: parseFloat(editPos.tp) || 0 },
      });
      const updated = toPosition(data.position);
      setPositionsState((prev) => prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
      setEditPos(null);
      showToast(`Stop loss / take profit updated on ${updated.symbol} #${updated.id}`);
    } catch (err) {
      setEditError(err.message || 'Could not update the position.');
    } finally {
      setEditBusy(false);
    }
  };
  const handleClosePosition = async (posId) => {
    if (closingId) return;
    const targetPos = openPositions.find((p) => p.id === posId); // carries live PnL
    if (!targetPos) return;
    if (!targetPos.closable || targetPos.pnl === null) {
      showToast('Cannot close right now: no live quote (market closed or feed down).', 'error');
      return;
    }
    const { token, clientId } = sessionRef.current;
    setClosingId(posId);
    try {
      const data = await apiCall('POST', '/api/trade/close', { token, body: { clientId, positionId: posId } });
      setPositionsState((prev) => prev.filter((p) => p.id !== posId));
      if (Number.isFinite(data.balance)) setBalanceUSD(data.balance);
      showToast(`Closed ${targetPos.symbol} · realised ${fmtPnl(data.realizedPnl)}`);
    } catch (e) {
      showToast(e.message || 'Could not close the position.', 'error');
      if (e.status === 404) setPositionsState((prev) => prev.filter((p) => p.id !== posId)); // already closed elsewhere
    } finally {
      setClosingId(null);
    }
  };
  const handleLogout = () => {
    const { token } = sessionRef.current;
    if (token) fetch(`${QUOTE_HTTP_URL || ''}/api/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    navigate('/');
  };
  const handleCopyAddress = (addr, id = null) => {
    const text = addr === undefined ? activeCryptoConfig.walletAddress : addr;
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (id) {
      setCopiedWalletId(id);
      setTimeout(() => setCopiedWalletId(null), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  // What can leave the account right now: never more than the balance, never margin that open positions need,
  // and not money already promised to another pending withdrawal (the server applies the same rule).
  const pendingWithdrawTotal = txList.filter((t) => t.status === 'PENDING' && t.type === 'WITHDRAWAL').reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const availableToWithdraw = Math.max(0, round2(Math.min(balanceUSD, equityUSD - marginUsed) - pendingWithdrawTotal));
  const submitCashRequest = async (path, body, okMessage, onDone) => {
    if (cashBusy) return;
    const { token, clientId } = sessionRef.current;
    if (!clientId) {
      setCashError('Please sign in again.');
      return;
    }
    setCashBusy(true);
    setCashError('');
    try {
      const data = await apiCall('POST', path, { token, body: { clientId, ...body } });
      upsertTx(data.transaction);
      onDone();
      showToast(okMessage, 'ok', 5000);
    } catch (err) {
      if (err.status === 401 || err.status === 403) return sessionEnded();
      setCashError(err.message || 'Could not submit the request. Please try again.');
    } finally {
      setCashBusy(false);
    }
  };
  useEffect(() => {
    setCashError('');
  }, [isDepositOpen, isWithdrawOpen, activeTab]);
  useEffect(() => {
    if (activeTab === 'deposit') setDepStep(1);
  }, [activeTab]);
  const handleDepositSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(depositAmountUsdt) || 0;
    if (amt <= 0) return setCashError('Please enter a valid deposit amount.');
    submitCashRequest('/api/cashier/deposit', { type: 'DEPOSIT', amount: amt, method: selectedDepositMethod }, `Deposit request of ${fmtUSD(amt)} submitted. It will be credited once our team confirms your payment.`, () => {
      setIsDepositOpen(false);
      setDepositAmountUsdt('');
      setDepStep(4);
    });
  };
  const handleWithdrawSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(withdrawForm.amount) || 0;
    if (amt <= 0) return setCashError('Please enter a valid withdrawal amount.');
    if (amt > availableToWithdraw + 1e-9) return setCashError(`You can withdraw up to ${fmtUSD(availableToWithdraw)} right now.`);
    submitCashRequest(
      '/api/cashier/withdraw',
      { amount: amt, accountName: withdrawForm.accountName, paymentMethod: withdrawForm.paymentMethod, paymentDetails: withdrawForm.paymentDetails },
      `Withdrawal request of ${fmtUSD(amt)} submitted for review.`,
      () => {
        setIsWithdrawOpen(false);
        setWithdrawForm({ accountName: '', amount: '', paymentMethod: 'Bank Transfer', paymentDetails: '' });
      }
    );
  };
  const handleOtherFile = (file) => {
    if (!file) return;
    const typeOk = ['image/png', 'image/jpeg', 'application/pdf'].includes(file.type) || (!file.type && /\.(png|jpe?g|pdf)$/i.test(file.name));
    if (!typeOk) {
      setOtherFile(null);
      setOtherFileError('Unsupported file type. Please upload a PNG, JPG or PDF.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setOtherFile(null);
      setOtherFileError('File is too large. Maximum size is 10MB.');
      return;
    }
    setOtherFileError('');
    setOtherFile(file);
  };
  const loadOtherDocs = async () => {
    const { token } = sessionRef.current;
    if (!token) return;
    try {
      const d = await apiCall('GET', '/api/client/documents', { token });
      if (Array.isArray(d.documents)) setOtherDocs(d.documents);
      if (Array.isArray(d.types) && d.types.length) setOtherTypes(d.types);
      setOtherLoaded(true);
    } catch (e) {
      /* the list refreshes the next time the tab is opened */
    }
  };
  const handleOtherSubmit = async (e) => {
    e.preventDefault();
    if (otherBusy) return;
    const { token } = sessionRef.current;
    if (!token) {
      showToast('Please sign in again to upload documents.', 'error');
      return;
    }
    if (!otherFile) {
      setOtherFileError('Please choose a file to upload.');
      return;
    }
    setOtherBusy(true);
    try {
      const dataBase64 = await readFileAsBase64(otherFile);
      await apiCall('POST', '/api/client/documents/upload', { token, body: { documentType: otherType, fileName: otherFile.name, dataBase64 } });
      setOtherFile(null);
      setOtherFileError('');
      showToast('Document received. Our team will review it.');
      loadOtherDocs();
    } catch (err) {
      setOtherFileError(err.message || 'Upload failed. Please try again.');
      showToast(err.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setOtherBusy(false);
    }
  };
  const loadHistory = async () => {
    const { token } = sessionRef.current;
    if (!token) return;
    try {
      const d = await apiCall('GET', '/api/client/history', { token });
      if (Array.isArray(d.transactions)) setHistoryTx(d.transactions);
      setHistoryLoaded(true);
    } catch (e) {
      /* retried on the next refresh */
    }
  };
  const txSignature = txList.map((t) => `${t.id}:${t.status}`).join('|');
  useEffect(() => {
    if (activeTab !== 'history') return undefined;
    loadHistory();
    const iv = setInterval(loadHistory, 15000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, txSignature, balanceUSD]);
  useEffect(() => {
    if (activeTab === 'kyc' && kycTab === 'other') loadOtherDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, kycTab]);
  const handleKycSubmit = async (e) => {
    e.preventDefault();
    if (kycBusy || kycState.status === 'verified') return;
    const { token, clientId } = sessionRef.current;
    if (!clientId) {
      showToast('Please sign in again to submit documents.', 'error');
      return;
    }
    if (!kycFile) {
      setKycFileError('Please attach a photo or scan of your ID document.');
      return;
    }
    setKycBusy(true);
    try {
      const dataBase64 = await readFileAsBase64(kycFile);
      const data = await apiCall('POST', '/api/client/kyc/submit', {
        token,
        body: {
          clientId,
          fullName: kycState.fullName,
          documentType: kycState.documentType,
          idNumber: kycState.idNumber,
          fileName: kycFile.name,
          dataBase64,
        },
      });
      handlersRef.current.applyClientSnapshot(data.client);
      setKycFile(null);
      setKycFileError('');
      showToast('Documents received. Awaiting compliance review.');
    } catch (err) {
      setKycFileError(err.message || 'Upload failed. Please try again.');
      showToast(err.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setKycBusy(false);
    }
  };
  // Forced after a CRM password reset
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.next.length < 6) return setPwError('Your new password must be at least 6 characters.');
    if (pwForm.next !== pwForm.confirm) return setPwError('The new passwords do not match.');
    const { token, clientId } = sessionRef.current;
    setPwBusy(true);
    try {
      await apiCall('POST', '/api/client/change-password', { token, body: { clientId, currentPassword: pwForm.current, newPassword: pwForm.next } });
      setMustChangePassword(false);
      setPwForm({ current: '', next: '', confirm: '' });
      showToast('Password updated.');
    } catch (err) {
      setPwError(err.message || 'Could not update the password.');
    } finally {
      setPwBusy(false);
    }
  };
  const filteredAssets = Object.keys(MULTI_ASSET_REGISTRY)
    .filter((key) => {
      if (assetCategoryFilter === 'ALL') return true;
      if (assetCategoryFilter === 'FAVS') return favs.includes(key);
      return MULTI_ASSET_REGISTRY[key].category.toUpperCase() === assetCategoryFilter.toUpperCase();
    })
    // favourites float to the top of the full list
    .sort((a, b) => (assetCategoryFilter === 'ALL' ? Number(favs.includes(b)) - Number(favs.includes(a)) : 0));
  const visibleAssets = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    if (!q) return filteredAssets;
    return filteredAssets.filter((k) => k.toLowerCase().includes(q) || MULTI_ASSET_REGISTRY[k].name.toLowerCase().includes(q));
  }, [filteredAssets, assetSearch]);
  const totalAssets = Object.keys(MULTI_ASSET_REGISTRY).length;
  const tickerStrip = useMemo(
    () => [
      'EUR/USD',
      'GBP/USD',
      'USD/JPY',
      'XAU/USD',
      'BTC/USD',
      'ETH/USD',
      'NAS100',
      'US30',
      'USOIL',
      'AAPL',
      'NVDA',
      'TSLA',
      'SPX500',
      'XAG/USD',
    ],
    [],
  );
  const freeMargin = equityUSD - marginUsed;
  const marginLevel = marginUsed > 0 ? (equityUSD / marginUsed) * 100 : 0;
  const isSecondary = SECONDARY_TABS.some((t) => t.key === activeTab);
  const activeChangePct = quoteChangePct(activeQuote) ?? 0;
  const liveQuoteCount = Object.keys(MULTI_ASSET_REGISTRY).filter((k) => isQuoteLive(quotes[k])).length;
  const feedUi = {
    live: { dot: 'bg-emerald-500', label: 'Live market feed' },
    polling: { dot: 'bg-amber-500', label: 'Live (HTTP fallback)' },
    connecting: { dot: 'bg-amber-500', label: 'Connecting to feed…' },
    offline: { dot: 'bg-rose-500', label: 'Feed offline' },
  }[feed.status] || { dot: 'bg-amber-500', label: 'Connecting to feed…' };
  // Connected to the server but no quotes flowing: say why instead of claiming "live".
  let feedHint = '';
  if ((feed.status === 'live' || feed.status === 'polling') && liveQuoteCount === 0) {
    feedUi.dot = 'bg-rose-500';
    feedUi.label = 'Connected, but no quotes received';
    const f = feed.feeds;
    if (!f) {
      feedHint = 'The server is not sending live quotes. Make sure the updated server.js is the one running (restart it).';
    } else if (f.keys && !f.keys.oanda && !f.keys.alpaca && !f.keys.twelvedata) {
      feedHint =
        'The server found no market-data API key. Check that TWELVEDATA_API_KEY is in the .env file next to server.js, then restart the server.';
    } else {
      const names = { oanda: 'OANDA', binance: 'Binance', alpaca: 'Alpaca', twelvedata: 'Twelve Data' };
      feedHint =
        'Provider status: ' +
        Object.keys(names)
          .map((k) => `${names[k]} ${f[k]}${f.notes && f.notes[k] ? ` (${f.notes[k]})` : ''}`)
          .join(', ') +
        '.';
    }
  } else if (feed.status === 'offline') {
    feedHint = 'The browser cannot reach the trading server. If this stays for more than a few seconds, the server is down or restarting.';
  }
  const kycUi = KYC_UI[kycState.status] || KYC_UI.unverified;
  const kycBadge = kycUi.cls;
  /* ---------- Reusable blocks ---------- */
  const activeAssetBar = (
    <div className="td-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Selected instrument</div>
        <div className="flex items-center gap-2 mt-0.5 min-w-0">
          <span className="td-num text-base font-extrabold text-slate-900">{selectedAssetKey}</span>
          <span className="td-num text-[11px] text-slate-500 truncate hidden sm:inline">{activeAsset.name}</span>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <PriceTick value={activeBid} digits={activeAsset.digits} className="text-base font-extrabold text-slate-900" />
        <button onClick={() => goTo('assets')} className={`${BTN_GHOST} px-3 py-2 text-xs`}>
          Change
        </button>
      </div>
    </div>
  );
  const tradeBarOn = activeTab === 'order' || activeTab === 'charts';
  const orderTicket = (
              <div className="td-panel rounded-2xl p-5">
                <PanelTitle
                  icon={Zap}
                  right={
                    <span className="td-num text-[11px] bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded font-semibold">
                      Market Instant
                    </span>
                  }
                >
                  Order Ticket
                </PanelTitle>
                <div className="mb-5 grid grid-cols-2 gap-2.5">
                  <div className="td-inset rounded-xl p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-rose-600 mb-1">Sell / Bid</div>
                    <PriceTick value={activeBid} digits={activeAsset.digits} className="text-base font-bold text-slate-900" />
                  </div>
                  <div className="td-inset rounded-xl p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-1">Buy / Ask</div>
                    <PriceTick value={activeAsk} digits={activeAsset.digits} className="text-base font-bold text-slate-900" />
                  </div>
                  <div className="col-span-2 flex items-center justify-between td-inset rounded-xl px-3 py-2 text-xs td-num">
                    <span className="text-slate-500">Spread</span>
                    <span className="text-amber-700 font-bold">{formatSpread(activeAsset, activeQuote)}</span>
                  </div>
                  {!canTrade && (
                    <div className="col-span-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{tradeBlockReason} Trading is paused until a live price arrives.</span>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={LABEL}>Trade Volume (Lots)</label>
                    <input
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      value={orderVolume}
                      onChange={(e) => setOrderVolume(e.target.value)}
                      className={`${FIELD} td-num`}
                    />
                    <div className="flex gap-1.5 mt-2">
                      {['0.01', '0.10', '1.00', '5.00'].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setOrderVolume(v)}
                          className={`td-num flex-1 py-2 rounded-lg border text-[11px] font-bold transition ${
                            orderVolume === v
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL}>Stop Loss (SL)</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="Optional"
                        value={stopLoss}
                        onChange={(e) => setStopLoss(e.target.value)}
                        className={`${FIELD} td-num`}
                      />
                    </div>
                    <div>
                      <label className={LABEL}>Take Profit (TP)</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="Optional"
                        value={takeProfit}
                        onChange={(e) => setTakeProfit(e.target.value)}
                        className={`${FIELD} td-num`}
                      />
                    </div>
                  </div>
                  <div className="td-inset rounded-xl p-3.5 space-y-2.5 text-xs td-num text-slate-600">
                    <div className="flex justify-between">
                      <span>Margin Required:</span>
                      <span className="text-slate-900 font-bold">{marginQuote === null ? '—' : `${fmtUSD(marginQuote)} USD`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Free Margin:</span>
                      <span className="text-slate-900 font-bold">{fmtUSD(freeMargin)} USD</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Free Margin After Order:</span>
                      <span className={`font-bold ${marginQuote !== null && freeMargin - marginQuote < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                        {marginQuote === null ? '—' : `${fmtUSD(freeMargin - marginQuote)} USD`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Margin Level:</span>
                      <span className="text-slate-900 font-bold">{marginUsed > 0 ? `${marginLevel.toFixed(2)}%` : '—'}</span>
                    </div>
                    <div className="flex justify-between" title="If the margin level falls to this value, your worst losing position is closed automatically.">
                      <span>Stop-Out Level:</span>
                      <span className="text-amber-700 font-bold">{stopOutLevel === null ? '—' : stopOutLevel > 0 ? `${stopOutLevel}%` : 'Off'}</span>
                    </div>
                    {marginQuote !== null && freeMargin - marginQuote < 0 && (
                      <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                        Not enough free margin for this order. Reduce the lot size or add funds.
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Execution Speed:</span>
                      <span className="text-emerald-700 font-bold">&lt; 10ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Instrument:</span>
                      <span className="text-blue-700 font-bold">{activeAsset.category}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 pt-5 mt-5 border-t border-slate-200">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleExecuteTrade('BUY')}
                      disabled={!canTrade || tradeBusy}
                      className="td-buy py-4 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-600/20 flex flex-col items-center leading-tight disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>BUY / LONG</span>
                      <span className="td-num text-[11px] font-bold opacity-90">{fmtPrice(activeAsk, activeAsset.digits)}</span>
                    </button>
                    <button
                      onClick={() => handleExecuteTrade('SELL')}
                      disabled={!canTrade || tradeBusy}
                      className="td-sell py-4 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-rose-600/20 flex flex-col items-center leading-tight disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>SELL / SHORT</span>
                      <span className="td-num text-[11px] font-bold opacity-90">{fmtPrice(activeBid, activeAsset.digits)}</span>
                    </button>
                  </div>
                  <div className="text-[11px] text-center text-slate-500 td-num">Direct Market Access (DMA) Execution</div>
                </div>
              </div>
  );
  const miniPositions = (
    <div className="td-panel rounded-2xl p-4">
      <PanelTitle icon={Layers}>Open Positions ({openPositions.length})</PanelTitle>
      {openPositions.length === 0 ? (
        <div className="text-xs text-slate-500 py-3 text-center">No active positions open</div>
      ) : (
        <div className="space-y-2 max-h-[300px] overflow-y-auto td-scroll">
          {openPositions.slice(0, 8).map((pos) => (
            <div key={pos.id} className="td-inset rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs td-num">
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">
                  {pos.symbol}{' '}
                  <span className={pos.type === 'BUY' ? 'text-emerald-700' : 'text-rose-600'}>{pos.type}</span>{' '}
                  <span className="text-slate-500 font-medium">{pos.volume}</span>
                </div>
                <div className={`font-bold ${pnlColor(pos.pnl)}`}>{fmtPnl(pos.pnl)}</div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  onClick={() => openEdit(pos)}
                  className="px-2 py-1 bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-bold"
                >
                  SL/TP
                </button>
                <button
                  onClick={() => handleClosePosition(pos.id)}
                  disabled={closingId === pos.id}
                  className="disabled:opacity-50 px-2 py-1 bg-white hover:bg-rose-600 hover:text-white border border-rose-300 text-rose-600 rounded-lg text-[11px] font-bold transition"
                >
                  Close
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
  const openEdit = (pos) => {
    setEditError('');
    setEditPos({ id: pos.id, symbol: pos.symbol, type: pos.type, sl: pos.sl ? String(pos.sl) : '', tp: pos.tp ? String(pos.tp) : '' });
  };
  return (
    <div className="td-root w-full min-h-screen flex flex-col selection:bg-blue-600 selection:text-white">
      <TerminalStyles />
      {/* HEADER / TOP NAVIGATION BAR */}
      <header ref={headerRef} className="bg-white/90 border-b border-slate-200 px-4 sm:px-6 py-3 flex justify-between items-center gap-3 sticky top-0 z-40 backdrop-blur-xl">
        <div className="flex items-center gap-5 min-w-0">
          <div className="flex items-center gap-3 cursor-pointer group shrink-0" onClick={() => navigate('/')}>
            <div className="relative p-2 bg-blue-50 border border-blue-200 rounded-xl group-hover:border-blue-400 transition">
              <Shield className="w-5 h-5 text-blue-600 group-hover:scale-110 transition" />
            </div>
            <div className="leading-none">
              <span className="text-sm font-extrabold tracking-tight text-slate-900 block group-hover:text-blue-700 transition">
                Meridian
              </span>
              <span className="td-num text-[9px] text-blue-600 tracking-[0.3em] uppercase font-bold">Markets</span>
            </div>
          </div>
          {/* Desktop tab bar */}
          <nav
            className="hidden md:flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
            aria-label="Primary"
          >
            {PRIMARY_TABS.map((item) => (
              <button
                key={item.key}
                onClick={() => goTo(item.key)}
                aria-current={activeTab === item.key ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-lg transition duration-200 flex items-center gap-2 ${
                  activeTab === item.key
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/25'
                    : 'text-slate-600 hover:text-blue-700 hover:bg-white'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 px-3 sm:px-4 py-1.5 rounded-xl td-num shrink-0"
            title="Account balance"
            aria-label="Account balance"
          >
            <Wallet className="w-4 h-4 text-blue-300" />
            <div className="leading-tight">
              <div className="text-[9px] uppercase tracking-[0.18em] text-slate-400 font-semibold">Balance</div>
              <div className="text-sm text-emerald-400 font-extrabold">{fmtUSD(balanceUSD)}</div>
            </div>
          </div>
          <div
            className="hidden sm:flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-2 rounded-xl text-xs td-num"
            title="Equity = Balance + floating PnL"
          >
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-slate-500 hidden md:inline">Equity:</span>
            <span className="text-blue-700 font-extrabold">{fmtUSD(equityUSD)}</span>
          </div>
          {/* Funds menu: Deposit / Withdrawal / History */}
          <div className="relative">
            <button
              onClick={() => setCashMenuOpen((v) => !v)}
              aria-expanded={cashMenuOpen}
              aria-haspopup="menu"
              aria-label="Funds menu: deposit, withdrawal and history"
              title="Deposit, withdraw and history"
              className={`relative w-10 h-10 rounded-full flex items-center justify-center text-white transition shadow-md shadow-emerald-500/30 ring-2 ${
                cashMenuOpen || activeTab === 'history' ? 'bg-emerald-600 ring-emerald-300' : 'bg-emerald-500 hover:bg-emerald-600 ring-emerald-200'
              }`}
            >
              <DollarSign className="w-5 h-5" strokeWidth={2.75} />
              {txList.some((t) => t.status === 'PENDING') && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-amber-400 border-2 border-white" aria-label="Pending request" />}
            </button>
            {cashMenuOpen && (
              <>
                <button aria-label="Close funds menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setCashMenuOpen(false)} />
                <div role="menu" className="absolute right-0 top-full mt-2 w-60 td-panel rounded-2xl p-2 z-50 td-enter">
                  <button
                    role="menuitem"
                    onClick={() => {
                      setCashMenuOpen(false);
                      goTo('deposit');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left flex items-center gap-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  >
                    <Wallet className="w-4 h-4 text-emerald-600" />
                    Deposit
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setCashMenuOpen(false);
                      setCashError('');
                      setIsWithdrawOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left flex items-center gap-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  >
                    <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                    Withdrawal
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setCashMenuOpen(false);
                      goTo('history');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left flex items-center gap-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  >
                    <Clock className="w-4 h-4 text-emerald-600" />
                    History
                    {txList.filter((t) => t.status === 'PENDING').length > 0 && (
                      <span className="ml-auto whitespace-nowrap text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        {txList.filter((t) => t.status === 'PENDING').length} pending
                      </span>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
          {/* Account menu: Deposit / KYC / Profile / Gateway */}
          <div className="relative">
            <button
              onClick={() => setAccountMenuOpen((v) => !v)}
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              className={`p-2 sm:px-3 border rounded-xl transition flex items-center gap-2 text-xs font-bold ${
                accountMenuOpen || isSecondary
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700'
              }`}
              title="Account menu"
            >
              {accountMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span className="hidden lg:inline">Account</span>
            </button>
            {accountMenuOpen && (
              <>
                <button aria-label="Close menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setAccountMenuOpen(false)} />
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] td-panel rounded-2xl p-2 z-50 td-enter"
                >
                  {SECONDARY_TABS.map((item) => (
                    <button
                      key={item.key}
                      role="menuitem"
                      onClick={() => goTo(item.key)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left flex items-center gap-3 transition ${
                        activeTab === item.key ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  ))}
                  <div className="my-2 border-t border-slate-200" />
                  <div className="px-3.5 py-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                      <Globe className="w-3.5 h-3.5 text-blue-600" /> Deposit gateway
                    </label>
                    <select
                      value={selectedCountry}
                      onChange={(e) => setSelectedCountry(e.target.value)}
                      className="td-field w-full rounded-lg px-3 py-2 text-sm font-semibold cursor-pointer"
                    >
                      {Object.keys(REGIONAL_CRYPTO_CONFIG).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="my-2 border-t border-slate-200" />
                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left flex items-center gap-3 text-rose-600 hover:bg-rose-50 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
      {/* ACCOUNT BAR (mobile): balance, equity and free margin stay in view on every page */}
      <div
        className="md:hidden sticky z-30 bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 py-1.5 grid grid-cols-3 gap-2 td-num text-[11px]"
        style={{ top: headerH }}
        aria-label="Account summary"
      >
        <div>
          <div className="text-slate-500 leading-none">Balance</div>
          <div className="font-bold text-emerald-600 truncate">{fmtUSD(balanceUSD)}</div>
        </div>
        <div>
          <div className="text-slate-500 leading-none">Equity</div>
          <div className="font-bold text-blue-700 truncate">{fmtUSD(equityUSD)}</div>
        </div>
        <div>
          <div className="text-slate-500 leading-none">Free margin</div>
          <div className="font-bold text-emerald-700 truncate">{fmtUSD(freeMargin)}</div>
        </div>
      </div>
      {/* LIVE TICKER STRIP */}
      <div className="bg-white border-b border-slate-200 py-2 td-fade-x overflow-hidden">
        <div className="td-marquee gap-7 pr-7">
          {[...tickerStrip, ...tickerStrip].map((sym, i) => {
            const cfg = MULTI_ASSET_REGISTRY[sym];
            if (!cfg) return null;
            const tq = quotes[sym];
            if (!tq) return null;
            const px = tq.bid;
            const up = (quoteChangePct(tq) ?? 0) >= 0;
            return (
              <button
                key={`${sym}-${i}`}
                onClick={() => {
                  setSelectedAssetKey(sym);
                  goTo('charts');
                }}
                className="flex items-center gap-2 text-[11px] whitespace-nowrap hover:opacity-70 transition"
              >
                <span className="font-semibold text-slate-500">{sym}</span>
                <span className="td-num text-slate-900">{fmtPrice(px, cfg.digits)}</span>
                {up ? <ArrowUpRight className="w-3 h-3 text-emerald-600" /> : <ArrowDownRight className="w-3 h-3 text-rose-600" />}
              </button>
            );
          })}
        </div>
      </div>
      {/* MAIN CONTAINER */}
      <main className={`flex-1 p-4 sm:p-6 ${tradeBarOn ? 'pb-44' : 'pb-28'} md:pb-8 w-full max-w-none`}>
        {/* ======================= VIEW 1: ASSETS ======================= */}
        {activeTab === 'assets' && (
          <div className="space-y-4 td-enter">
            <div className="td-panel rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    Assets Watchlist
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Live market quotes. Tap an instrument to select it, then open its chart or trade it.
                  </p>
                </div>
                <div className="flex items-center gap-3 td-num text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${feedUi.dot} td-glow`} />
                    {feedUi.label}
                  </span>
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-semibold">
                    {liveQuoteCount}/{totalAssets} quoting
                  </span>
                </div>
              </div>
              {feedHint && (
                <div className="flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{feedHint}</span>
                </div>
              )}
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative lg:w-80 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={assetSearch}
                    onChange={(e) => setAssetSearch(e.target.value)}
                    placeholder="Search symbol or name…"
                    className="td-field w-full rounded-xl pl-10 pr-3 py-2.5 text-sm"
                  />
                </div>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-bold overflow-x-auto td-scroll">
                  <button
                    onClick={() => setAssetCategoryFilter('FAVS')}
                    className={`px-3 py-2 rounded-lg transition shrink-0 flex items-center gap-1 ${
                      assetCategoryFilter === 'FAVS' ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30' : 'text-slate-600 hover:text-blue-700 hover:bg-white'
                    }`}
                    aria-label="Show favourites"
                  >
                    <Star className="w-3 h-3" /> FAVOURITES{favs.length > 0 ? ` (${favs.length})` : ''}
                  </button>
                  {ASSET_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setAssetCategoryFilter(cat)}
                      className={`px-3 py-2 rounded-lg transition shrink-0 ${
                        assetCategoryFilter === cat
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                          : 'text-slate-600 hover:text-blue-700 hover:bg-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {visibleAssets.length === 0 && (
              <div className="td-panel rounded-2xl text-center py-14 text-sm text-slate-500">
                {assetCategoryFilter === 'FAVS' && !assetSearch.trim() ? 'No favourites yet. Tap the star on any instrument to pin it here.' : 'No instruments match that search.'}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {visibleAssets.map((symbol) => {
                const asset = MULTI_ASSET_REGISTRY[symbol];
                const q = quotes[symbol];
                const price = q ? q.bid : null;
                const isSelected = selectedAssetKey === symbol;
                const changePct = quoteChangePct(q);
                const up = (changePct ?? 0) >= 0;
                const quoteOk = isQuoteLive(q);
                return (
                  <div
                    key={symbol}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedAssetKey(symbol)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedAssetKey(symbol);
                      }
                    }}
                    className={`td-row p-3.5 rounded-2xl border cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 shadow-md shadow-blue-600/10'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFav(symbol);
                            }}
                            aria-label={favs.includes(symbol) ? `Remove ${symbol} from favourites` : `Add ${symbol} to favourites`}
                            aria-pressed={favs.includes(symbol)}
                            className="p-0.5 -ml-0.5 rounded hover:bg-amber-50 shrink-0"
                          >
                            <Star className={`w-4 h-4 ${favs.includes(symbol) ? 'fill-amber-400 text-amber-500' : 'text-slate-300 hover:text-amber-400'}`} />
                          </button>
                          <span className="truncate">{symbol}</span>
                          <span className="td-num text-[10px] text-slate-500 font-medium bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 shrink-0">
                            {asset.category}
                          </span>
                        </div>
                        <div className="td-num text-[11px] text-amber-700 mt-1">
                          {q ? (
                            <>
                              Ask {fmtPrice(q.ask, asset.digits)} · Spread {formatSpread(asset, q)}
                            </>
                          ) : (
                            'No live feed'
                          )}
                          {q && !quoteOk && <span className="ml-1.5 text-slate-500">(closed)</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <PriceTick
                          value={price}
                          digits={asset.digits}
                          className={`text-sm font-bold ${isSelected ? 'text-blue-700' : 'text-slate-900'}`}
                        />
                        <div
                          className={`flex items-center justify-end gap-0.5 text-[11px] font-bold ${changePct === null ? 'text-slate-400' : up ? 'text-emerald-700' : 'text-rose-600'}`}
                        >
                          {changePct !== null && (up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />)}
                          <span className="td-num">{changePct === null ? '—' : `${changePct.toFixed(2)}%`}</span>
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-blue-200">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            goTo('charts');
                          }}
                          className={`${BTN_GHOST} py-2 text-xs flex items-center justify-center gap-1.5`}
                        >
                          <CandlestickChart className="w-3.5 h-3.5" /> View chart
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            goTo('order');
                          }}
                          className={`${BTN_PRIMARY} py-2 text-xs flex items-center justify-center gap-1.5`}
                        >
                          <Zap className="w-3.5 h-3.5" /> Trade
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* ================= VIEW 2: ACCOUNT & CHARTS ================= */}
        {activeTab === 'charts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 td-enter">
            {/* Account summary */}
            <div className="lg:col-span-3 xl:col-span-2 space-y-3">
              <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
                {[
                  {
                    l: 'Equity',
                    v: fmtUSD(equityUSD),
                    c: 'text-blue-700',
                    i: TrendingUp,
                    sub: `Floating P&L ${floatingPnL >= 0 ? '+' : '-'}${fmtUSD(Math.abs(floatingPnL))}`,
                  },
                  { l: 'Free Margin', v: fmtUSD(freeMargin), c: 'text-emerald-700', i: Layers },
                  { l: 'Margin Level', v: `${marginLevel.toFixed(2)}%`, c: 'text-amber-700', i: Gauge },
                ].map((s, i) => (
                  <div key={i} className="td-panel rounded-2xl p-4">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                      <s.i className="w-3.5 h-3.5 text-blue-600" />
                      {s.l}
                    </div>
                    <div className={`td-num text-lg font-bold truncate ${s.c}`}>{s.v}</div>
                    {s.sub && (
                      <div className={`td-num text-[11px] mt-0.5 ${floatingPnL >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{s.sub}</div>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => goTo('order')}
                className={`${BTN_PRIMARY} xl:hidden w-full py-3.5 text-sm flex items-center justify-center gap-2`}
              >
                <Zap className="w-4 h-4" /> Trade {selectedAssetKey}
              </button>
            </div>
            {/* Chart */}
            <div className="lg:col-span-9 xl:col-span-7">
              <div className="td-panel rounded-2xl p-4 sm:p-5 h-[540px] sm:h-[600px] lg:h-[680px] flex flex-col relative overflow-hidden">
                <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <select
                      value={selectedAssetKey}
                      onChange={(e) => setSelectedAssetKey(e.target.value)}
                      aria-label="Chart instrument"
                      className="td-field td-num rounded-xl pl-3 pr-8 py-2 text-base font-extrabold cursor-pointer max-w-[170px]"
                    >
                      {Object.keys(MULTI_ASSET_REGISTRY).map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                    <span className="td-num text-[11px] bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-200 truncate max-w-[220px] hidden sm:inline">
                      {activeAsset.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-[11px] font-bold">
                      {CHART_INTERVALS.map((iv) => (
                        <button
                          key={iv.value}
                          onClick={() => setChartInterval(iv.value)}
                          className={`px-2.5 py-1.5 rounded-md transition ${
                            chartInterval === iv.value
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-blue-700 hover:bg-white'
                          }`}
                        >
                          {iv.label}
                        </button>
                      ))}
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500 uppercase tracking-wide">Bid</div>
                      <PriceTick
                        value={activeBid}
                        digits={activeAsset.digits}
                        className={`text-base font-extrabold ${activeChangePct >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex-1 my-4 min-h-0">
                  <TradingViewChart tvSymbol={activeAsset.tv} interval={chartInterval} />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-2 justify-between items-center text-[11px] text-slate-500 td-num pt-3 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span
                        className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70"
                        style={{ animation: 'tdPulseRing 1.8s ease-out infinite' }}
                      />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span>{feedUi.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CandlestickChart className="w-3.5 h-3.5 text-blue-600" />
                    <span>Chart: {activeAsset.tv}</span>
                  </div>
                  <div>Leverage Mode: 1:500 ECN Direct</div>
                </div>
              </div>
            </div>
            {/* Order ticket + positions beside the chart (wide screens) */}
            <div className="hidden xl:block xl:col-span-3 space-y-4">
              {orderTicket}
              {miniPositions}
            </div>
          </div>
        )}
        {/* ================= VIEW 3: ORDER EXECUTION ================= */}
        {activeTab === 'order' && (
          <div className="space-y-4 td-enter">
            {activeAssetBar}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Trade ticket */}
              <div className="lg:col-span-5 xl:col-span-4">{orderTicket}</div>
              {/* Open positions */}
              <div className="lg:col-span-7 xl:col-span-8 td-panel rounded-2xl p-5">
                <PanelTitle
                  icon={Layers}
                  right={
                    openPositions.length > 0 && (
                      <span className="td-num text-[11px] text-slate-500 hidden sm:inline">
                        {feed.lastTick ? `Live · updated ${new Date(feed.lastTick).toLocaleTimeString()}` : 'Waiting for quotes…'}
                      </span>
                    )
                  }
                >
                  Open Positions ({openPositions.length})
                </PanelTitle>
                {openPositions.length === 0 ? (
                  <div className="text-center py-12 flex flex-col items-center gap-2.5">
                    <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100">
                      <Layers className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="text-sm font-semibold text-slate-700">No active positions open</div>
                    <div className="text-xs text-slate-500">Execute a trade from the order ticket to get started.</div>
                  </div>
                ) : (
                  <>
                    {/* Mobile: cards */}
                    <div className="md:hidden space-y-3">
                      {openPositions.map((pos) => (
                        <div key={pos.id} className="td-inset rounded-xl p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">
                                {pos.symbol}
                                {pos.legacy && (
                                  <span className="ml-1.5 text-[9px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded px-1 py-0.5 align-middle">
                                    LEGACY
                                  </span>
                                )}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${pos.type === 'BUY' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}
                              >
                                {pos.type}
                              </span>
                            </div>
                            <span className={`td-num text-sm font-bold ${pnlColor(pos.pnl)}`}>{fmtPnl(pos.pnl)}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 mt-3 td-num text-[11px]">
                            <div>
                              <div className="text-slate-500">Volume</div>
                              <div className="text-slate-800 font-semibold">{pos.volume} Lots</div>
                            </div>
                            <div>
                              <div className="text-slate-500">Open</div>
                              <div className="text-slate-800 font-semibold">
                                {fmtPrice(pos.openPrice, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5)}
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-500">Current</div>
                              <div className="text-slate-800 font-semibold">
                                {fmtPrice(pos.currentPrice, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5)}
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-3 td-num text-[11px]">
                            <div>
                              <div className="text-slate-500">Stop Loss</div>
                              <div className="text-slate-800 font-semibold">{pos.sl ? fmtPrice(pos.sl, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5) : '—'}</div>
                            </div>
                            <div>
                              <div className="text-slate-500">Take Profit</div>
                              <div className="text-slate-800 font-semibold">{pos.tp ? fmtPrice(pos.tp, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5) : '—'}</div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200">
                            <span className="td-num text-[11px] text-slate-500">#{pos.id}</span>
                            <button
                              onClick={() => openEdit(pos)}
                              className="ml-auto mr-2 px-3 py-1.5 bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
                            >
                              Edit SL/TP
                            </button>
                            <button
                              onClick={() => handleClosePosition(pos.id)}
                              disabled={closingId === pos.id}
                              className="disabled:opacity-50 px-3 py-1.5 bg-white hover:bg-rose-600 hover:text-white border border-rose-300 text-rose-600 rounded-lg text-xs font-bold transition"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {/* Desktop: table */}
                    <div className="hidden md:block overflow-x-auto td-scroll">
                      <table className="w-full min-w-[760px] text-left text-xs td-num">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wide">
                            <th className="pb-2.5 font-semibold">Order ID</th>
                            <th className="pb-2.5 font-semibold">Symbol</th>
                            <th className="pb-2.5 font-semibold">Type</th>
                            <th className="pb-2.5 font-semibold">Volume</th>
                            <th className="pb-2.5 font-semibold">Open Price</th>
                            <th className="pb-2.5 font-semibold">Current</th>
                            <th className="pb-2.5 font-semibold">SL</th>
                            <th className="pb-2.5 font-semibold">TP</th>
                            <th className="pb-2.5 font-semibold">PnL ($)</th>
                            <th className="pb-2.5 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {openPositions.map((pos) => (
                            <tr key={pos.id} className="td-row">
                              <td className="py-3 text-slate-500">#{pos.id}</td>
                              <td className="py-3 font-bold text-slate-900">
                                {pos.symbol}
                                {pos.legacy && (
                                  <span
                                    title="Opened before the live feed; carried flat at 0 P&L"
                                    className="ml-1.5 text-[9px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded px-1 py-0.5 align-middle"
                                  >
                                    LEGACY
                                  </span>
                                )}
                              </td>
                              <td className="py-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${pos.type === 'BUY' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}
                                >
                                  {pos.type}
                                </span>
                              </td>
                              <td className="py-3 text-slate-700">{pos.volume} Lots</td>
                              <td className="py-3 text-slate-700">
                                {fmtPrice(pos.openPrice, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5)}
                              </td>
                              <td className="py-3 text-slate-700">
                                {fmtPrice(pos.currentPrice, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5)}
                              </td>
                              <td className="py-3 text-slate-700">{pos.sl ? fmtPrice(pos.sl, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5) : '—'}</td>
                              <td className="py-3 text-slate-700">{pos.tp ? fmtPrice(pos.tp, MULTI_ASSET_REGISTRY[pos.symbol]?.digits ?? 5) : '—'}</td>
                              <td className={`py-3 font-bold ${pnlColor(pos.pnl)}`}>{fmtPnl(pos.pnl)}</td>
                              <td className="py-3 text-right whitespace-nowrap">
                                <button
                                  onClick={() => openEdit(pos)}
                                  className="mr-1.5 px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition"
                                >
                                  Edit SL/TP
                                </button>
                                <button
                                  onClick={() => handleClosePosition(pos.id)}
                                  disabled={closingId === pos.id}
                                  className="disabled:opacity-50 px-2.5 py-1 bg-white hover:bg-rose-600 hover:text-white border border-rose-300 text-rose-600 rounded-lg text-[11px] font-bold transition"
                                >
                                  Close
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
        {/* ======================= DEPOSIT PAGE ======================= */}
        {activeTab === 'deposit' && (
          <div className="max-w-4xl mx-auto space-y-8 py-2 td-enter">
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full text-xs text-blue-700 font-semibold">
                <Shield className="w-3.5 h-3.5" />
                <span>Instant Web3 &amp; Crypto Deposit Gateway</span>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Deposit Funds</h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Choose your preferred payment method and specify your transfer amount. All transactions are securely processed and credited
                to your trading account.
              </p>
            </div>
            <div className="td-panel rounded-3xl p-5 sm:p-8 max-w-2xl mx-auto space-y-6">
              <div className="flex justify-between items-center gap-3 pb-4 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-blue-600" />
                  <span>Deposit Details</span>
                </h3>
                <span className="td-num text-xs bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1 rounded-full font-semibold">
                  Zero Processing Fees
                </span>
              </div>
              {/* Step indicator */}
              <ol className="flex items-center gap-2 text-[11px] font-bold" aria-label="Deposit steps">
                {['Method', 'Address', 'Amount', 'Done'].map((label, i) => {
                  const n = i + 1;
                  const state = depStep === n ? 'now' : depStep > n ? 'past' : 'next';
                  return (
                    <li key={label} className="flex items-center gap-2 flex-1 last:flex-none" aria-current={state === 'now' ? 'step' : undefined}>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                          state === 'now' ? 'bg-blue-600 border-blue-600 text-white' : state === 'past' ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-white border-slate-200 text-slate-400'
                        }`}
                      >
                        {state === 'past' ? <Check className="w-3.5 h-3.5" /> : n}
                      </span>
                      <span className={`hidden sm:inline ${state === 'now' ? 'text-slate-900' : 'text-slate-400'}`}>{label}</span>
                      {n < 4 && <span className={`h-px flex-1 ${depStep > n ? 'bg-emerald-300' : 'bg-slate-200'}`} />}
                    </li>
                  );
                })}
              </ol>
              {depStep === 1 && (
                <div className="space-y-6">
              <div className="td-inset p-4 rounded-2xl space-y-2">
                <div className="text-[11px] text-slate-500 td-num uppercase tracking-wide font-semibold">Selected Regional Gateway</div>
                <div className="text-sm font-bold text-slate-900 flex justify-between items-center gap-2">
                  <span>
                    {activeCryptoConfig.platform} ({activeCryptoConfig.country})
                  </span>
                  <span className="text-blue-700 td-num">{activeCryptoConfig.currency}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className={LABEL}>Select Payment Method</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {['USDT (TRC-20)', 'USDT (ERC-20)', 'Ethereum (ETH)', 'Bitcoin (BTC)', 'Bank Wire'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setSelectedDepositMethod(method)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition text-center ${
                        selectedDepositMethod === method
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/20'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
                  <button type="button" onClick={() => setDepStep(2)} className={`${BTN_PRIMARY} w-full py-3.5 text-sm`}>
                    Continue
                  </button>
                </div>
              )}
              {depStep === 2 && (
                <div className="space-y-5">
                  <div className="td-inset p-4 rounded-2xl flex justify-between items-center gap-2 text-sm font-bold text-slate-900">
                    <span>{selectedDepositMethod}</span>
                    <span className="text-blue-700 td-num text-xs">{depNetwork}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <QrSvg value={depAddress} />
                    <div className="space-y-1.5 w-full min-w-0">
                      <label className={LABEL}>Deposit Address ({depNetwork})</label>
                      <div className="td-inset rounded-xl p-3.5 flex items-center justify-between gap-2 td-num text-xs">
                        <span className="text-blue-700 font-bold break-all">{depAddress || 'Loading address…'}</span>
                        <button
                          onClick={() => handleCopyAddress(depAddress)}
                          className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Send only {depCurrency} on the {depNetwork} network to this address. Funds sent on another network or in another coin may be lost for good.</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => setDepStep(1)} className={`${BTN_GHOST} py-3.5 text-sm`}>
                      Back
                    </button>
                    <button type="button" onClick={() => setDepStep(3)} disabled={!depAddress} className={`${BTN_PRIMARY} py-3.5 text-sm disabled:opacity-60`}>
                      I have sent it, continue
                    </button>
                  </div>
                </div>
              )}
              {depStep === 3 && (
                <div className="space-y-2">
                  <div className="td-inset p-3 rounded-xl flex justify-between items-center gap-2 text-xs td-num">
                    <span className="text-slate-500">Paying with</span>
                    <span className="font-bold text-slate-900">{selectedDepositMethod}</span>
                  </div>
              <form onSubmit={handleDepositSubmit} className="space-y-4 pt-2">
                <div>
                  <label className={LABEL}>Deposit Amount (USD)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 500"
                    min="1"
                    step="any"
                    value={depositAmountUsdt}
                    onChange={(e) => setDepositAmountUsdt(e.target.value)}
                    className={`${FIELD} td-num py-3.5`}
                  />
                </div>
                <div className="flex gap-2">
                  {['100', '250', '500', '1000', '5000'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmountUsdt(amt)}
                      className="flex-1 py-2 rounded-lg bg-white border border-slate-200 text-[11px] font-bold td-num text-slate-600 hover:text-blue-700 hover:border-blue-300 transition"
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
                {cashError && !isDepositOpen && (
                  <div role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5">
                    {cashError}
                  </div>
                )}
                <button type="submit" disabled={cashBusy} className={`${BTN_PRIMARY} w-full py-4 text-sm mt-2 disabled:opacity-60 disabled:cursor-not-allowed`}>
                  {cashBusy ? 'Submitting…' : 'Submit Deposit Request'}
                </button>
                <button type="button" onClick={() => setDepStep(2)} className="w-full text-xs font-bold text-slate-500 hover:text-blue-700 py-1">
                  ← Back to address
                </button>
              </form>
                </div>
              )}
              {depStep === 4 && (
                <div className="text-center space-y-4 py-2">
                  <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900">Deposit request submitted</div>
                    <p className="text-sm text-slate-500 mt-1">
                      {lastDeposit ? `${fmtUSD(lastDeposit.amount)} via ${lastDeposit.method || selectedDepositMethod}. ` : ''}
                      Status: <span className="font-bold text-amber-700">pending confirmation</span>. Our team will credit your balance once the payment is confirmed. You will get a notification here.
                    </p>
                  </div>
                  <button type="button" onClick={() => setDepStep(1)} className={`${BTN_PRIMARY} w-full py-3.5 text-sm`}>
                    Make another deposit
                  </button>
                </div>
              )}
            </div>
            <CashRequests items={txList} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              {CRYPTO_WALLETS.map((wallet) => (
                <div
                  key={wallet.id}
                  className={`bg-white border ${wallet.borderColor} bg-gradient-to-br ${wallet.color} rounded-2xl p-4 shadow-sm flex flex-col justify-between relative overflow-hidden`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-[11px] uppercase tracking-widest text-slate-500 font-bold block">Method / Network</span>
                      <h4 className="td-num text-lg font-extrabold text-slate-900 flex items-center gap-2 flex-wrap">
                        <span>{wallet.currency}</span>
                        <span className="text-xs text-blue-700 font-medium">[{wallet.network}]</span>
                      </h4>
                    </div>
                    <div className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600">
                      <QrCode className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-2.5 flex items-center justify-between td-num text-[11px]">
                    <span className="text-slate-800 font-semibold truncate mr-2">{depositAddrs.wallets[wallet.id] || 'Loading address…'}</span>
                    <button
                      onClick={() => handleCopyAddress(depositAddrs.wallets[wallet.id], wallet.id)}
                      className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 text-slate-700 border border-slate-200 rounded text-[11px] font-bold transition flex items-center gap-1 shrink-0"
                    >
                      {copiedWalletId === wallet.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedWalletId === wallet.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* ======================= KYC COMPLIANCE ======================= */}
        {activeTab === 'kyc' && (
          <div className="max-w-2xl mx-auto py-4 td-enter space-y-4">
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-sm font-bold" role="tablist" aria-label="KYC sections">
              {[
                ['identity', 'KYC Verification'],
                ['other', 'Other Documents'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={kycTab === k}
                  onClick={() => setKycTab(k)}
                  className={`flex-1 px-4 py-2.5 rounded-lg transition ${kycTab === k ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30' : 'text-slate-600 hover:text-blue-700 hover:bg-white'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {kycTab === 'other' && (
              <div className="td-panel rounded-2xl p-5 sm:p-8 space-y-6">
                <div className="border-b border-slate-200 pb-4">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-blue-600" />
                    <span>Other Documents</span>
                  </h2>
                  <p className="text-sm text-slate-500 mt-1.5">
                    Send extra documents such as proof of funds or proof of address whenever our team asks for them. You can upload at any time, including after your identity is verified.
                  </p>
                </div>
                <form onSubmit={handleOtherSubmit} className="space-y-4">
                  <div>
                    <label className={LABEL}>Document Type</label>
                    <select value={otherType} onChange={(e) => setOtherType(e.target.value)} className={FIELD}>
                      {otherTypes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    onClick={() => otherFileInputRef.current && otherFileInputRef.current.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleOtherFile(e.dataTransfer.files && e.dataTransfer.files[0]);
                    }}
                    className="border-2 border-dashed border-blue-200 hover:border-blue-500 rounded-xl p-8 text-center cursor-pointer transition bg-blue-50/50"
                  >
                    <input
                      ref={otherFileInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                      className="hidden"
                      aria-label="Choose a document to upload"
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        handleOtherFile(e.target.files && e.target.files[0]);
                        e.target.value = '';
                      }}
                    />
                    <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-sm font-bold text-slate-900">Click or drag your document here</div>
                    <div className={`text-xs mt-1 ${otherFileError ? 'text-red-600' : 'text-slate-500'}`}>
                      {otherFileError || (otherFile ? otherFile.name : 'PNG, JPG or PDF (Max 10MB)')}
                    </div>
                  </div>
                  <button type="submit" disabled={otherBusy} className={`${BTN_PRIMARY} w-full py-3.5 text-sm disabled:opacity-60`}>
                    {otherBusy ? 'Uploading…' : 'Upload document'}
                  </button>
                </form>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 mb-1 border-b border-slate-200">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>Your uploaded documents</span>
                  </h3>
                  {otherDocs.length === 0 ? (
                    <div className="text-xs text-slate-500 py-4 text-center">{otherLoaded ? 'No documents uploaded yet.' : 'Loading…'}</div>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {otherDocs.map((d) => (
                        <li key={d.id} className="py-3 flex items-center gap-3">
                          <span className="p-2 rounded-xl border bg-blue-50 border-blue-200 text-blue-700">
                            <FileCheck className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900">{d.type}</div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {d.name} · {d.uploadedAt ? new Date(d.uploadedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                            </div>
                          </div>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border whitespace-nowrap bg-emerald-50 text-emerald-700 border-emerald-200">Received</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
            <div className={`td-panel rounded-2xl p-5 sm:p-8 space-y-6 ${kycTab === 'other' ? 'hidden' : ''}`}>
              <div className="border-b border-slate-200 pb-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-blue-600" />
                    <span>KYC Identity Verification</span>
                  </h2>
                  <p className="text-sm text-slate-500 mt-1.5">Submit official identification to activate unverified withdrawal limits.</p>
                </div>
                <span className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${kycBadge}`}>{kycUi.label}</span>
              </div>
              {kycState.status === 'verified' && (
                <div className="rounded-xl p-4 flex items-start gap-3 bg-emerald-50 border border-emerald-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-emerald-800">Identity verified</div>
                    <p className="text-xs text-emerald-900/80 mt-0.5">Your documents were approved by Brokerage Compliance. No further action is needed.</p>
                  </div>
                </div>
              )}
              {kycState.status === 'pending' && (
                <div className="rounded-xl p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-amber-800">Documents received — under review</div>
                    <p className="text-xs text-amber-900/80 mt-0.5">Your status updates here automatically as soon as Compliance decides. You may add another document below if asked.</p>
                  </div>
                </div>
              )}
              {kycState.status === 'rejected' && (
                <div className="rounded-xl p-4 flex items-start gap-3 bg-rose-50 border border-rose-200">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-rose-800">Verification was not approved</div>
                    <p className="text-xs text-rose-900/80 mt-0.5 whitespace-pre-wrap">{kycState.note || 'Please check your details and upload a clear, complete photo of your ID document.'}</p>
                  </div>
                </div>
              )}
              {accountError && <p className="text-xs text-amber-700">Connection issue: {accountError}. Your status will refresh when the server is reachable.</p>}
              <form onSubmit={handleKycSubmit} className={`space-y-4 ${kycState.status === 'verified' ? 'hidden' : ''}`}>
                <div>
                  <label className={LABEL}>Full Legal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Matching Official ID"
                    value={kycState.fullName}
                    onChange={(e) => setKycState({ ...kycState, fullName: e.target.value })}
                    className={FIELD}
                  />
                </div>
                <div>
                  <label className={LABEL}>Document Type</label>
                  <select
                    value={kycState.documentType}
                    onChange={(e) => setKycState({ ...kycState, documentType: e.target.value })}
                    className={FIELD}
                  >
                    <option value="Passport">International Passport</option>
                    <option value="National ID">National ID Card</option>
                    <option value="Driver License">Driver License</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Document / ID Number</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Document ID Number"
                    value={kycState.idNumber}
                    onChange={(e) => setKycState({ ...kycState, idNumber: e.target.value })}
                    className={`${FIELD} td-num`}
                  />
                </div>
                <div
                  onClick={() => kycFileInputRef.current && kycFileInputRef.current.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleKycFile(e.dataTransfer.files && e.dataTransfer.files[0]);
                  }}
                  className="border-2 border-dashed border-blue-200 hover:border-blue-500 rounded-xl p-8 text-center cursor-pointer transition bg-blue-50/50"
                >
                  <input
                    ref={kycFileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                    className="hidden"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      handleKycFile(e.target.files && e.target.files[0]);
                      e.target.value = '';
                    }}
                  />
                  <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-sm font-bold text-slate-900">Click or drag front image of ID document</div>
                  <div className={`text-xs mt-1 ${kycFileError ? 'text-red-600' : 'text-slate-500'}`}>
                    {kycFileError || (kycFile ? kycFile.name : 'PNG, JPG or PDF (Max 10MB)')}
                  </div>
                </div>
                <button type="submit" disabled={kycBusy} className={`${BTN_PRIMARY} w-full py-3.5 text-sm disabled:opacity-60`}>
                  {kycBusy ? 'Uploading…' : kycState.status === 'pending' ? 'Submit additional document' : 'Submit KYC Documentation'}
                </button>
              </form>
            </div>
          </div>
        )}
        {/* ======================= HISTORY ======================= */}
        {activeTab === 'history' && (() => {
          const KIND = {
            DEPOSIT: { label: 'Deposit', sign: 1, icon: Wallet, tone: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
            WITHDRAWAL: { label: 'Withdrawal', sign: -1, icon: ArrowUpRight, tone: 'bg-blue-50 border-blue-200 text-blue-700' },
            CREDIT: { label: 'Balance credit', sign: 1, icon: Wallet, tone: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
            DEBIT: { label: 'Balance adjustment', sign: -1, icon: ArrowUpRight, tone: 'bg-slate-50 border-slate-200 text-slate-600' },
            BONUS: { label: 'Bonus', sign: 1, icon: Star, tone: 'bg-amber-50 border-amber-200 text-amber-700' },
          };
          const STATUS = {
            PENDING: { label: 'Pending review', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
            APPROVED: { label: 'Completed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            REJECTED: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
          };
          const FILTERS = [
            ['ALL', 'All'],
            ['DEPOSIT', 'Deposits'],
            ['WITHDRAWAL', 'Withdrawals'],
            ['OTHER', 'Credits & bonuses'],
          ];
          const rows = historyTx.filter((t) => (historyFilter === 'ALL' ? true : historyFilter === 'OTHER' ? !['DEPOSIT', 'WITHDRAWAL'].includes(t.type) : t.type === historyFilter));
          const done = historyTx.filter((t) => t.status === 'APPROVED');
          const totalIn = done.filter((t) => (KIND[t.type] || { sign: 0 }).sign > 0).reduce((a, t) => a + (Number(t.amount) || 0), 0);
          const totalOut = done.filter((t) => (KIND[t.type] || { sign: 0 }).sign < 0).reduce((a, t) => a + (Number(t.amount) || 0), 0);
          return (
            <div className="max-w-3xl mx-auto py-2 space-y-4 td-enter">
              <div className="td-panel rounded-2xl p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-emerald-600" />
                      <span>Transaction History</span>
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Every deposit, withdrawal, credit and bonus on your account.</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => goTo('deposit')} className={`${BTN_PRIMARY} px-4 py-2 text-xs flex items-center gap-1.5`}>
                      <Wallet className="w-3.5 h-3.5" /> Deposit
                    </button>
                    <button
                      onClick={() => {
                        setCashError('');
                        setIsWithdrawOpen(true);
                      }}
                      className={`${BTN_GHOST} px-4 py-2 text-xs flex items-center gap-1.5`}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 text-blue-600" /> Withdraw
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="td-inset rounded-xl p-3.5">
                    <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Total in</div>
                    <div className="td-num text-lg font-extrabold text-emerald-600">+{fmtUSD(totalIn)}</div>
                  </div>
                  <div className="td-inset rounded-xl p-3.5">
                    <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Total out</div>
                    <div className="td-num text-lg font-extrabold text-slate-900">-{fmtUSD(totalOut)}</div>
                  </div>
                </div>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-bold overflow-x-auto td-scroll mt-4" role="group" aria-label="Filter transactions">
                  {FILTERS.map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => setHistoryFilter(k)}
                      aria-pressed={historyFilter === k}
                      className={`px-3 py-2 rounded-lg transition shrink-0 ${historyFilter === k ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30' : 'text-slate-600 hover:text-blue-700 hover:bg-white'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {rows.length === 0 ? (
                  <div className="text-center py-12 text-sm text-slate-500">{historyLoaded ? 'No transactions yet.' : 'Loading…'}</div>
                ) : (
                  <ul className="divide-y divide-slate-100 mt-2">
                    {rows.map((t) => {
                      const k = KIND[t.type] || { label: t.type, sign: 1, icon: Wallet, tone: 'bg-slate-50 border-slate-200 text-slate-600' };
                      const st = STATUS[t.status] || STATUS.PENDING;
                      const Icon = k.icon;
                      const method = t.method === 'ADMIN_ADJUSTMENT' || t.method === 'ADMIN_BONUS' ? 'Added by our team' : t.method || '—';
                      return (
                        <li key={t.id} className="py-3.5 flex items-center gap-3">
                          <span className={`p-2 rounded-xl border ${k.tone}`}>
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900">{k.label}</div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {method} · {t.createdAt ? new Date(t.createdAt).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                              {t.status === 'REJECTED' && t.note ? ` · ${t.note}` : ''}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className={`td-num text-sm font-extrabold ${t.status === 'REJECTED' ? 'text-slate-400 line-through' : k.sign > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                              {k.sign > 0 ? '+' : '-'}
                              {fmtUSD(t.amount)}
                            </div>
                            <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${st.cls}`}>{st.label}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          );
        })()}
        {/* ======================= PROFILE ======================= */}
        {activeTab === 'profile' && (
          <div className="max-w-5xl mx-auto py-2 space-y-5 td-enter">
            <div className="td-panel rounded-2xl p-5 sm:p-7 relative overflow-hidden">
              <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-blue-500/10 blur-[80px] pointer-events-none" />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-extrabold text-blue-700">
                    {(profileUser?.fullName || 'A').toString().trim().charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight truncate">
                    {profileUser?.fullName || 'Account holder'}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1 break-all">{profileUser?.email || 'No email on file for this session'}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <span className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border ${kycBadge}`}>
                    KYC: {kycUi.label}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                </div>
              </div>
            </div>
            {!profileUser && (
              <div className="rounded-2xl p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-900/80 leading-relaxed">
                  No stored account record was found for this session. Profile fields below show only what the system actually holds —
                  nothing is filled in on your behalf. Log in again to repopulate it.
                </p>
              </div>
            )}
            <div className="td-panel rounded-2xl p-5 sm:p-6">
              <PanelTitle icon={User}>Account details</PanelTitle>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <ProfileField icon={User} label="Full name" value={profileUser?.fullName} />
                <ProfileField icon={Mail} label="Email address" value={profileUser?.email} />
                <ProfileField icon={Phone} label="Phone number" value={profileUser?.phone} />
                <ProfileField icon={Hash} label="Client ID" value={profileUser?.id || profileUser?.clientId || profileUser?._id} />
                <ProfileField
                  icon={Calendar}
                  label="Registered"
                  value={profileUser?.createdAt || profileUser?.registeredAt || profileUser?.registrationDate}
                />
                <ProfileField icon={Globe} label="Country / region" value={profileUser?.country || profileUser?.region} />
              </div>
            </div>
            <div className="td-panel rounded-2xl p-5 sm:p-6">
              <PanelTitle icon={BarChart2}>Trading account</PanelTitle>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <ProfileField
                  icon={Hash}
                  label="Account number"
                  value={profileUser?.accountNumber || profileUser?.tradingAccount || profileUser?.accountId}
                />
                <ProfileField icon={Star} label="Account type" value={profileUser?.accountType || profileUser?.tier || profileUser?.plan} />
                <ProfileField icon={Wallet} label="Balance" value={fmtUSD(balanceUSD)} />
                <ProfileField icon={Star} label="Bonus" value={fmtUSD(bonusUSD)} />
                <ProfileField icon={TrendingUp} label="Equity" value={fmtUSD(equityUSD)} />
                <ProfileField icon={Layers} label="Margin used" value={fmtUSD(marginUsed)} />
                <ProfileField icon={Gauge} label="Free margin" value={fmtUSD(freeMargin)} />
                <ProfileField icon={Activity} label="Open positions" value={String(openPositions.length)} />
                <ProfileField
                  icon={Globe}
                  label="Deposit gateway"
                  value={`${activeCryptoConfig.country} — ${activeCryptoConfig.platform}`}
                />
              </div>
              <p className="mt-5 text-xs text-slate-500 leading-relaxed">
                Fields marked “Not on file” are not present on your stored account record. Nothing here is generated or estimated — contact
                the desk to have missing details added.
              </p>
            </div>
          </div>
        )}
      </main>
      {/* TRADE TOAST */}
      {toast && (
        <div className="fixed inset-x-0 bottom-24 md:bottom-8 z-[80] flex justify-center px-4 pointer-events-none">
          <div
            key={toast.id}
            style={{ animationDuration: `${toast.ms || 2600}ms` }}
            className={`td-toast ${toast.tone === 'error' ? 'bg-rose-700' : 'bg-slate-900'} text-white text-xs font-semibold td-num px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 max-w-full sm:max-w-lg`}
            role="status"
          >
            {toast.tone === 'error' ? <AlertCircle className="w-4 h-4 text-white shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            <span className="break-words leading-snug">{toast.msg}</span>
          </div>
        </div>
      )}
      {/* PERSISTENT BOTTOM NAV (mobile / small tablet) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 td-bottomnav shadow-[0_-8px_24px_-16px_rgba(30,64,175,0.35)]"
        aria-label="Primary"
      >
        {tradeBarOn && (
          <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 px-3 pt-2 pb-1.5 border-b border-slate-100">
            <button
              onClick={() => handleExecuteTrade('SELL')}
              disabled={!canTrade || tradeBusy}
              className="td-sell py-2.5 text-white font-extrabold text-xs rounded-xl flex flex-col items-center leading-tight disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={`Sell ${selectedAssetKey}`}
            >
              <span>SELL</span>
              <span className="td-num text-[11px] font-bold opacity-90">{fmtPrice(activeBid, activeAsset.digits)}</span>
            </button>
            <button
              type="button"
              onClick={() => activeTab !== 'order' && goTo('order')}
              className="td-num text-center px-2 text-[11px] text-slate-600 leading-tight"
              aria-label="Order size"
            >
              <span className="block font-bold text-slate-900">{selectedAssetKey}</span>
              <span className="block">{orderVolume || '0.10'} lots</span>
            </button>
            <button
              onClick={() => handleExecuteTrade('BUY')}
              disabled={!canTrade || tradeBusy}
              className="td-buy py-2.5 text-white font-extrabold text-xs rounded-xl flex flex-col items-center leading-tight disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={`Buy ${selectedAssetKey}`}
            >
              <span>BUY</span>
              <span className="td-num text-[11px] font-bold opacity-90">{fmtPrice(activeAsk, activeAsset.digits)}</span>
            </button>
          </div>
        )}
        <div className="grid grid-cols-3">
          {PRIMARY_TABS.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => goTo(item.key)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 min-h-[60px] transition ${
                  active ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'
                }`}
              >
                {active && <span className="absolute top-0 left-1/2 -translate-x-1/2 h-[3px] w-10 rounded-b-full bg-blue-600" />}
                <span className={`px-4 py-1 rounded-full transition ${active ? 'bg-blue-50' : ''}`}>
                  <item.icon className="w-5 h-5" />
                </span>
                <span className={`text-[11px] leading-none whitespace-nowrap ${active ? 'font-bold' : 'font-semibold'}`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {/* FORCED PASSWORD CHANGE (after a CRM password reset) */}
      {mustChangePassword && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[70] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Choose a new password">
          <form onSubmit={handleChangePassword} className="td-panel rounded-3xl max-w-md w-full p-6 relative my-auto td-enter space-y-4">
            <div className="pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <span>Choose a new password</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1.5">Your password was reset to a temporary one. Set a personal password to keep using your account.</p>
            </div>
            <div>
              <label className={LABEL}>Temporary password</label>
              <input type="password" required autoComplete="current-password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} className={FIELD} />
            </div>
            <div>
              <label className={LABEL}>New password</label>
              <input type="password" required minLength={6} autoComplete="new-password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} className={FIELD} />
            </div>
            <div>
              <label className={LABEL}>Confirm new password</label>
              <input type="password" required minLength={6} autoComplete="new-password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} className={FIELD} />
            </div>
            {pwError && <p className="text-xs font-semibold text-red-600" role="alert">{pwError}</p>}
            <button type="submit" disabled={pwBusy} className={`${BTN_PRIMARY} w-full py-3.5 text-sm disabled:opacity-60`}>
              {pwBusy ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        </div>
      )}
      {/* EDIT STOP LOSS / TAKE PROFIT */}
      {editPos && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60]" role="dialog" aria-modal="true" aria-label="Edit stop loss and take profit">
          <form onSubmit={handleModifyPosition} className="td-panel rounded-3xl max-w-sm w-full p-6 relative td-enter space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                Edit SL / TP · {editPos.symbol} <span className={editPos.type === 'BUY' ? 'text-emerald-700' : 'text-rose-600'}>{editPos.type}</span>
              </h3>
              <button type="button" onClick={() => setEditPos(null)} className="text-slate-500 hover:text-slate-900 p-1.5 rounded-xl hover:bg-slate-100" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Stop Loss</label>
                <input type="number" inputMode="decimal" step="any" placeholder="None" value={editPos.sl} onChange={(e) => setEditPos({ ...editPos, sl: e.target.value })} className={`${FIELD} td-num`} />
              </div>
              <div>
                <label className={LABEL}>Take Profit</label>
                <input type="number" inputMode="decimal" step="any" placeholder="None" value={editPos.tp} onChange={(e) => setEditPos({ ...editPos, tp: e.target.value })} className={`${FIELD} td-num`} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              {editPos.type === 'BUY' ? 'For a Buy, stop loss sits below the current price and take profit above it.' : 'For a Sell, stop loss sits above the current price and take profit below it.'} Leave a box empty to remove that level.
            </p>
            {editError && (
              <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2" role="alert">
                {editError}
              </p>
            )}
            <button type="submit" disabled={editBusy} className={`${BTN_PRIMARY} w-full py-3 text-sm disabled:opacity-60`}>
              {editBusy ? 'Saving…' : 'Save levels'}
            </button>
          </form>
        </div>
      )}
      {/* DEPOSIT MODAL POPUP */}
      {isDepositOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <div className="td-panel rounded-3xl max-w-md w-full p-6 relative td-enter">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-blue-600" />
                <span>Instant Crypto Deposit</span>
              </h3>
              <button
                onClick={() => setIsDepositOpen(false)}
                className="text-slate-500 hover:text-slate-900 p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="td-inset p-4 rounded-2xl space-y-2">
                <div className="text-[11px] text-slate-500 td-num uppercase">Selected Region Payment Method</div>
                <div className="text-sm font-bold text-slate-900 flex justify-between">
                  <span>
                    {activeCryptoConfig.platform} ({activeCryptoConfig.country})
                  </span>
                  <span className="text-blue-700 td-num">{activeCryptoConfig.currency}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Deposit Address ({activeCryptoConfig.network})</label>
                <div className="td-inset rounded-xl p-3 flex items-center justify-between td-num text-xs">
                  <span className="text-blue-700 font-bold truncate mr-2">{activeCryptoConfig.walletAddress || 'Loading address…'}</span>
                  <button
                    onClick={() => handleCopyAddress()}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 rounded text-[11px] font-bold shrink-0"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <form onSubmit={handleDepositSubmit} className="space-y-4 pt-2">
                <div>
                  <label className={LABEL}>Amount (USDT)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 500"
                    value={depositAmountUsdt}
                    onChange={(e) => setDepositAmountUsdt(e.target.value)}
                    className={`${FIELD} td-num`}
                  />
                </div>
                {cashError && (
                  <div role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5">
                    {cashError}
                  </div>
                )}
                <button type="submit" disabled={cashBusy} className={`${BTN_PRIMARY} w-full py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed`}>
                  {cashBusy ? 'Submitting…' : 'Submit Deposit Request'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* WITHDRAWAL MODAL POPUP */}
      {isWithdrawOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60] overflow-y-auto">
          <div className="td-panel rounded-3xl max-w-md w-full p-6 relative my-auto td-enter">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-blue-600" />
                <span>Withdraw Funds</span>
              </h3>
              <button
                onClick={() => setIsWithdrawOpen(false)}
                className="text-slate-500 hover:text-slate-900 p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div className="td-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wide font-semibold">Available to withdraw</div>
                  <div className="td-num text-lg font-extrabold text-slate-900">{fmtUSD(availableToWithdraw)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setWithdrawForm({ ...withdrawForm, amount: availableToWithdraw > 0 ? String(availableToWithdraw) : '' })}
                  className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 rounded-lg text-[11px] font-bold transition"
                >
                  Max
                </button>
              </div>
              <div>
                <label className={LABEL}>Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="Beneficiary Legal Name"
                  value={withdrawForm.accountName}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, accountName: e.target.value })}
                  className={FIELD}
                />
              </div>
              <div>
                <label className={LABEL}>Withdrawal Amount ($)</label>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={withdrawForm.amount}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, amount: e.target.value })}
                  className={`${FIELD} td-num`}
                />
              </div>
              <div>
                <label className={LABEL}>Payment Method</label>
                <select
                  value={withdrawForm.paymentMethod}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, paymentMethod: e.target.value })}
                  className={FIELD}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="USDT TRC-20">USDT (TRC-20)</option>
                  <option value="Bitcoin (BTC)">Bitcoin (BTC)</option>
                </select>
              </div>
              <div>
                <label className={LABEL}>Payment Destination Details</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Bank IBAN / Account Number or Wallet Address"
                  value={withdrawForm.paymentDetails}
                  onChange={(e) => setWithdrawForm({ ...withdrawForm, paymentDetails: e.target.value })}
                  className={FIELD}
                />
              </div>
              {pendingWithdrawTotal > 0 && (
                <div className="text-[11px] text-slate-500">{fmtUSD(pendingWithdrawTotal)} is already reserved by a pending withdrawal.</div>
              )}
              {cashError && (
                <div role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5">
                  {cashError}
                </div>
              )}
              <button type="submit" disabled={cashBusy} className={`${BTN_PRIMARY} w-full py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed`}>
                {cashBusy ? 'Submitting…' : 'Submit Withdrawal Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
