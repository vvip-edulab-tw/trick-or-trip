import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import {
  Plus,
  Heart,
  MessageSquare,
  MessageCircle,
  MapPin,
  Clock,
  Calendar,
  Wallet,
  Users,
  Lock,
  Unlock,
  ExternalLink,
  Upload,
  Camera,
  Trash2,
  Pencil,
  Check,
  X,
  Copy,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  Send,
  ShieldCheck,
  Eye,
  LogIn,
  LogOut,
  Settings,
  Sparkles,
  AlertCircle,
  FolderPlus,
  Globe,
  Plane,
  Building2,
  Phone,
  FileText,
  Receipt,
  Share2,
  CheckCircle2,
  Navigation,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { auth, db, googleProvider, isFirebaseConfigured } from './firebase.js';
import { compressAndUploadToCloudinary } from './cloudinary.js';

// ============================================================================
// Trick or TRIP 糖果手帳塗鴉風：專屬樣式與可愛內嵌 SVG 插圖元件
// ============================================================================

const CRAYON_THEME_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Huninn&family=Patrick+Hand&display=swap');

  .tot-root {
    font-family: 'Huninn', 'PingFang TC', 'Microsoft JhengHei UI', 'Noto Sans TC', system-ui, sans-serif;
    letter-spacing: 0.015em;
    color: #433730;
    background-color: #FBF4E6;
  }

  .tot-font-hand {
    font-family: 'Patrick Hand', 'Huninn', cursive, sans-serif;
    letter-spacing: 0.02em;
  }

  /* 暖象牙手帳方格紙＋角落極淡粉彩水彩暈染 */
  .tot-paper-bg {
    background-color: #FBF4E6;
    background-image:
      radial-gradient(circle at 8% 12%, rgba(242, 140, 56, 0.11) 0%, transparent 32%),
      radial-gradient(circle at 92% 18%, rgba(141, 123, 184, 0.10) 0%, transparent 30%),
      radial-gradient(circle at 85% 88%, rgba(78, 168, 152, 0.11) 0%, transparent 34%),
      linear-gradient(to right, rgba(67, 55, 48, 0.055) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(67, 55, 48, 0.055) 1px, transparent 1px);
    background-size: 100% 100%, 100% 100%, 100% 100%, 24px 24px, 24px 24px;
  }

  /* 聊天室細點筆記紙底紋 */
  .tot-dot-paper {
    background-color: #FCF6EA;
    background-image: radial-gradient(rgba(67, 55, 48, 0.12) 1.15px, transparent 1.15px);
    background-size: 18px 18px;
  }

  /* 手繪貼紙卡片（濃縮可可描邊＋微硬偏移陰影） */
  .tot-card {
    background-color: #FFFEFA;
    border: 2px solid #433730;
    border-radius: 24px;
    box-shadow: 4px 4px 0px #433730;
  }

  .tot-card-soft {
    background-color: #FFFEFA;
    border: 2px solid #433730;
    border-radius: 20px;
    box-shadow: 3px 3px 0px rgba(67, 55, 48, 0.18);
  }

  .tot-card-interactive {
    transition: transform 0.16s ease, box-shadow 0.16s ease;
  }
  .tot-card-interactive:hover {
    transform: translate(-1.5px, -2px);
    box-shadow: 6px 6px 0px #433730;
  }
  .tot-card-interactive:active {
    transform: translate(1.5px, 1.5px);
    box-shadow: 2px 2px 0px #433730;
  }

  /* Q 彈軟糖貼紙按鈕 */
  .tot-btn {
    border: 2px solid #433730;
    box-shadow: 2.5px 2.5px 0px #433730;
    transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease;
  }
  .tot-btn:hover:not(:disabled) {
    transform: translate(-1px, -1px);
    box-shadow: 3.5px 3.5px 0px #433730;
  }
  .tot-btn:active:not(:disabled) {
    transform: translate(2px, 2px);
    box-shadow: 0.5px 0.5px 0px #433730;
  }
  .tot-btn:disabled {
    opacity: 0.55;
    box-shadow: none;
    cursor: not-allowed;
  }

  .tot-btn-primary {
    background-color: #F49746;
    color: #433730;
  }
  .tot-btn-primary:hover:not(:disabled) {
    background-color: #F8A75E;
  }

  .tot-btn-mint {
    background-color: #82CEC0;
    color: #433730;
  }
  .tot-btn-mint:hover:not(:disabled) {
    background-color: #93D8CB;
  }

  .tot-btn-yellow {
    background-color: #F6C453;
    color: #433730;
  }
  .tot-btn-yellow:hover:not(:disabled) {
    background-color: #F9D174;
  }

  .tot-btn-lavender {
    background-color: #E7DEF6;
    color: #433730;
  }
  .tot-btn-lavender:hover:not(:disabled) {
    background-color: #DBD0F0;
  }

  .tot-btn-cream {
    background-color: #FFFEFA;
    color: #433730;
  }
  .tot-btn-cream:hover:not(:disabled) {
    background-color: #FFF2DC;
  }

  .tot-btn-cocoa {
    background-color: #433730;
    color: #FBF4E6;
  }
  .tot-btn-cocoa:hover:not(:disabled) {
    background-color: #57483F;
  }

  .tot-btn-danger {
    background-color: #FAD4D0;
    color: #7F2622;
  }
  .tot-btn-danger:hover:not(:disabled) {
    background-color: #F6BEB8;
  }

  /* 手繪輸入框 */
  .tot-input {
    background-color: #FFFEFA;
    border: 2px solid #C9B5A0;
    border-radius: 14px;
    color: #433730;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .tot-input::placeholder {
    color: #9E8C7D;
  }
  .tot-input:focus {
    outline: none;
    border-color: #433730;
    box-shadow: 0 0 0 3px rgba(242, 140, 56, 0.28);
  }
  .tot-input:disabled {
    background-color: #F3EBDC;
    color: #847468;
  }

  /* 蠟筆螢光筆底線 */
  .tot-highlight-orange {
    background: linear-gradient(transparent 58%, rgba(246, 155, 75, 0.48) 58%, rgba(246, 155, 75, 0.48) 92%, transparent 92%);
    padding: 0 4px;
    border-radius: 4px;
  }
  .tot-highlight-yellow {
    background: linear-gradient(transparent 55%, rgba(246, 196, 83, 0.58) 55%, rgba(246, 196, 83, 0.58) 92%, transparent 92%);
    padding: 0 4px;
    border-radius: 4px;
  }
  .tot-highlight-mint {
    background: linear-gradient(transparent 58%, rgba(78, 168, 152, 0.36) 58%, rgba(78, 168, 152, 0.36) 92%, transparent 92%);
    padding: 0 4px;
    border-radius: 4px;
  }

  /* 半透明斜貼紙膠帶 */
  .tot-washi {
    height: 18px;
    width: 78px;
    opacity: 0.9;
    border-left: 2px dashed rgba(67, 55, 48, 0.22);
    border-right: 2px dashed rgba(67, 55, 48, 0.22);
    box-shadow: 0 1px 2px rgba(67, 55, 48, 0.14);
    border-radius: 2px;
  }
  .tot-washi-orange {
    background: repeating-linear-gradient(
      -45deg,
      rgba(242, 140, 56, 0.62),
      rgba(242, 140, 56, 0.62) 7px,
      rgba(255, 240, 214, 0.82) 7px,
      rgba(255, 240, 214, 0.82) 14px
    );
  }
  .tot-washi-mint {
    background-color: rgba(126, 206, 192, 0.72);
    background-image: radial-gradient(rgba(255, 254, 250, 0.85) 2px, transparent 2px);
    background-size: 10px 10px;
  }
  .tot-washi-yellow {
    background-color: rgba(246, 196, 83, 0.65);
    background-image:
      linear-gradient(90deg, rgba(255, 254, 250, 0.5) 50%, transparent 50%),
      linear-gradient(rgba(255, 254, 250, 0.45) 50%, transparent 50%);
    background-size: 12px 12px;
  }
  .tot-washi-lavender {
    background: repeating-linear-gradient(
      45deg,
      rgba(141, 123, 184, 0.52),
      rgba(141, 123, 184, 0.52) 6px,
      rgba(240, 236, 248, 0.82) 6px,
      rgba(240, 236, 248, 0.82) 12px
    );
  }

  /* 封面蠟筆斜線淡紋理 */
  .tot-cover-texture {
    background-image: repeating-linear-gradient(
      -35deg,
      rgba(255, 254, 250, 0.14) 0px,
      rgba(255, 254, 250, 0.14) 6px,
      transparent 6px,
      transparent 16px
    );
  }

  /* 微傾斜拍立得相框 */
  .tot-polaroid {
    background-color: #FFFEFA;
    border: 2px solid #433730;
    border-radius: 6px;
    padding: 6px 6px 18px 6px;
    box-shadow: 3px 4px 0px rgba(67, 55, 48, 0.28);
    transform: rotate(-1.6deg);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .tot-polaroid:hover {
    transform: rotate(0deg) scale(1.03);
    box-shadow: 5px 6px 0px rgba(67, 55, 48, 0.32);
  }

  /* 鋸齒紙邊小收據 */
  .tot-receipt {
    filter: drop-shadow(3px 3px 0px rgba(67, 55, 48, 0.22));
  }

  /* 漫畫對話泡泡 */
  .tot-bubble-mine {
    position: relative;
    background-color: #FFE7B8;
    border: 2px solid #433730;
    border-radius: 20px 20px 6px 20px;
    box-shadow: 2px 2px 0px rgba(67, 55, 48, 0.2);
  }
  .tot-bubble-other {
    position: relative;
    background-color: #FFFEFA;
    border: 2px solid #433730;
    border-radius: 20px 20px 20px 6px;
    box-shadow: 2px 2px 0px rgba(67, 55, 48, 0.16);
  }

  /* Toast 輕盈浮入動畫 */
  @keyframes totToastIn {
    0% { opacity: 0; transform: translateY(-10px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  .tot-toast {
    animation: totToastIn 0.22s ease-out;
  }

  /* 手帳小插圖輕飄動畫 */
  @keyframes totFloat {
    0%, 100% { transform: translateY(0px) rotate(-4deg); }
    50% { transform: translateY(-5px) rotate(2deg); }
  }
  .tot-float {
    animation: totFloat 4.2s ease-in-out infinite;
  }
`;

/**
 * Trick or TRIP 專屬手繪 SVG Logo：蠟筆小紙飛機＋旅人星星小糖果
 */
function TrickOrTripLogo({ size = 44 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-2xl bg-[#F49746] border-2 border-[#433730] shadow-[3px_3px_0_#433730] flex items-center justify-center shrink-0 rotate-[-3deg]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="w-[82%] h-[82%]" fill="none">
        {/* 小星星光點 */}
        <path
          d="M11 11 L12.5 14.5 L16 16 L12.5 17.5 L11 21 L9.5 17.5 L6 16 L9.5 14.5 Z"
          fill="#FEF5DA"
          stroke="#433730"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* 迷你小糖果點綴 */}
        <g transform="translate(33 34) rotate(-25)">
          <path d="M-9 -3.5 L-5 0 L-9 3.5 Z" fill="#F6C453" stroke="#433730" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 -3.5 L5 0 L9 3.5 Z" fill="#F6C453" stroke="#433730" strokeWidth="1.6" strokeLinejoin="round" />
          <ellipse cx="0" cy="0" rx="5.5" ry="4" fill="#82CEC0" stroke="#433730" strokeWidth="1.8" />
          <path d="M-2 -1.5 Q0 0 2 -1.5" stroke="#FFFEFA" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        {/* 蠟筆小紙飛機 */}
        <path
          d="M9 28 L39 10 L31 35 L22.5 26.5 Z"
          fill="#FFFEFA"
          stroke="#433730"
          strokeWidth="2.3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M39 10 L22.5 26.5 L20.5 34 L26 29.5"
          fill="#F6C453"
          stroke="#433730"
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* 飛過虛線軌跡 */}
        <path
          d="M7 38 Q12 36 16 32"
          stroke="#433730"
          strokeWidth="1.8"
          strokeDasharray="2.5 3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * 可愛小糖果星星裝飾 SVG
 */
function CrayonStarIcon({ className = 'w-4 h-4', color = '#F6C453' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2.5 L14.7 8.4 L21 9.1 L16.3 13.6 L17.6 20 L12 16.8 L6.4 20 L7.7 13.6 L3 9.1 L9.3 8.4 Z"
        fill={color}
        stroke="#433730"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 可愛手繪紙飛機裝飾 SVG（空狀態插圖）
 */
function CrayonPlaneDoodle({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M8 46 Q20 48 26 37"
        stroke="#C9B5A0"
        strokeWidth="2.2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle cx="14" cy="20" r="3.5" fill="#F6C453" stroke="#433730" strokeWidth="1.8" />
      <path d="M48 44 L50 48 L54 50 L50 52 L48 56 L46 52 L42 50 L46 48 Z" fill="#E7DEF6" stroke="#433730" strokeWidth="1.6" strokeLinejoin="round" />
      <path
        d="M16 32 L54 14 L42 46 L32 35 Z"
        fill="#FFFEFA"
        stroke="#433730"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M54 14 L32 35 L29 44 L36 39"
        fill="#F49746"
        stroke="#433730"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 可愛小糖果插圖 SVG（空狀態／彩蛋）
 */
function CrayonCandyDoodle({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" className="w-16 h-16 mx-auto" aria-hidden="true">
      <path
        d="M24 38 C24 34 19 30 19 23 A13 13 0 1 1 45 23 C45 30 40 34 40 38 Z"
        fill="#FEF5DA"
        stroke="#433730"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M28 28 Q32 22 36 28"
        fill="none"
        stroke="#F28C38"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="25" y="40" width="14" height="6" rx="2" fill="#F6B668" stroke="#433730" strokeWidth="2.5" />
      <path d="M27.5 49 H36.5" stroke="#433730" strokeWidth="3" strokeLinecap="round" />
      <line x1="32" y1="3.5" x2="32" y2="6.5" stroke="#F28C38" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="16" y1="10" x2="18.5" y2="12" stroke="#F28C38" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="48" y1="10" x2="45.5" y2="12" stroke="#F28C38" strokeWidth="2.8" strokeLinecap="round" />
   </svg>  );
}

/**
 * 復古郵戳狀態小印章（已發佈 / 規劃中）
 */
function PostmarkStamp({ status }) {
  if (status === 'published') {
    return (
      <div className="rotate-[-8deg] bg-[#FFFEFA]/92 border-2 border-[#357E71] text-[#2F7064] rounded-full w-[58px] h-[58px] flex flex-col items-center justify-center shadow-[1.5px_1.5px_0_rgba(53,126,113,0.3)] shrink-0">
        <div className="w-[48px] h-[48px] rounded-full border border-dashed border-[#357E71] flex flex-col items-center justify-center leading-none">
          <span className="tot-font-hand text-[8.5px] font-bold tracking-wider">TRIP</span>
          <span className="text-[11px] font-black my-0.5">已發佈</span>
          <span className="tot-font-hand text-[7.5px] font-bold">READY!</span>
        </div>
      </div>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rotate-[-3deg] px-2.5 py-1 rounded-xl bg-[#FEF5DA] border-2 border-[#433730] text-[#433730] text-[11px] font-bold shadow-[2px_2px_0_#433730]">
      <Pencil className="w-3 h-3 text-[#D47022]" /> 規劃中
    </span>
  );
}

// ============================================================================
// 常數設定：糖果手帳蠟筆色分類標籤、幣別預設匯率、封面主題、範例帳號
// ============================================================================

const CATEGORY_STYLES = {
  景點: 'bg-[#E1F4EE] text-[#286357] border-[#4EA898]',
  餐食: 'bg-[#FFF0DA] text-[#9A4B11] border-[#F28C38]',
  交通: 'bg-[#E2F0FA] text-[#2A5E7A] border-[#78A9C7]',
  住宿: 'bg-[#EFEAF9] text-[#53427E] border-[#8D7BB8]',
  購物: 'bg-[#FDE7EC] text-[#913549] border-[#E8859A]',
  門票: 'bg-[#FEF5DA] text-[#855B0A] border-[#E5B63A]',
  機票: 'bg-[#E5ECFA] text-[#354E85] border-[#7D98D1]',
  其他: 'bg-[#F2EAE0] text-[#5C4C42] border-[#B6A392]'
};

const WASHI_TAPE_CLASSES = [
  { cls: 'tot-washi-orange', tilt: 'rotate-[-2deg]' },
  { cls: 'tot-washi-mint', tilt: 'rotate-[2deg]' },
  { cls: 'tot-washi-yellow', tilt: 'rotate-[-1.5deg]' },
  { cls: 'tot-washi-lavender', tilt: 'rotate-[1.8deg]' }
];

const DEFAULT_CURRENCY_META = {
  TWD: { symbol: 'NT$', label: '台幣 (TWD)', defaultRate: 1 },
  JPY: { symbol: '¥', label: '日圓 (JPY)', defaultRate: 0.215 },
  KRW: { symbol: '₩', label: '韓元 (KRW)', defaultRate: 0.0235 },
  USD: { symbol: '$', label: '美金 (USD)', defaultRate: 32.0 },
  EUR: { symbol: '€', label: '歐元 (EUR)', defaultRate: 35.3 },
  THB: { symbol: '฿', label: '泰銖 (THB)', defaultRate: 0.92 },
  VND: { symbol: '₫', label: '越南盾 (VND)', defaultRate: 0.00127 },
  AUD: { symbol: 'A$', label: '澳幣 (AUD)', defaultRate: 21.5 }
};

const CUSTOM_CURRENCIES_KEY = 'tot_custom_currencies';

function loadCustomCurrencies() {
  try {
    const raw = localStorage.getItem(CUSTOM_CURRENCIES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

const CURRENCY_META = { ...DEFAULT_CURRENCY_META, ...loadCustomCurrencies() };

const COVER_THEMES = [
  { id: 'pumpkin', label: '南瓜糖果橘', gradient: 'from-[#F8B66D] via-[#F28C38] to-[#F6C453]' },
  { id: 'matcha', label: '蘇打抹茶綠', gradient: 'from-[#8CD4C6] via-[#4EA898] to-[#7FB3A7]' },
  { id: 'grape', label: '柔霧葡萄紫', gradient: 'from-[#B8A7DC] via-[#8D7BB8] to-[#E9A6BA]' },
  { id: 'honey', label: '蜂蜜晴空藍', gradient: 'from-[#9EC6DD] via-[#7BAAC7] to-[#F6C453]' },
  { id: 'peach', label: '蜜桃繪本粉', gradient: 'from-[#F6B4A8] via-[#EE9384] to-[#F7C97E]' }
];
function coverGradientStyle(grad) {
  const from = grad?.match(/from-\[(#[0-9A-Fa-f]{3,8})\]/)?.[1];
  const via = grad?.match(/via-\[(#[0-9A-Fa-f]{3,8})\]/)?.[1];
  const to = grad?.match(/to-\[(#[0-9A-Fa-f]{3,8})\]/)?.[1];
  if (from && via && to) {
    return { backgroundImage: `linear-gradient(135deg, ${from}, ${via}, ${to})` };
  }

  if (from && to) {
    return { backgroundImage: `linear-gradient(135deg, ${from}, ${to})` };
  }
  return { backgroundImage: 'linear-gradient(135deg, #F8B66D, #F28C38, #F6C453)' };
}

// 相容舊版 localStorage 儲存的封面漸層，自動轉換為糖果手帳配色
const LEGACY_GRADIENT_MAP = {
  'from-indigo-500 via-blue-500 to-cyan-500': 'from-[#F8B66D] via-[#F28C38] to-[#F6C453]',
  'from-amber-500 via-orange-500 to-rose-500': 'from-[#8CD4C6] via-[#4EA898] to-[#F6C453]',
  'from-emerald-500 via-teal-500 to-cyan-600': 'from-[#8CD4C6] via-[#4EA898] to-[#7FB3A7]',
  'from-violet-600 via-purple-500 to-pink-500': 'from-[#B8A7DC] via-[#8D7BB8] to-[#E9A6BA]',
  'from-slate-700 via-slate-600 to-sky-700': 'from-[#9EC6DD] via-[#7BAAC7] to-[#F6C453]'
};

function resolveCoverGradient(grad) {
  return LEGACY_GRADIENT_MAP[grad] || grad || COVER_THEMES[0].gradient;
}

const COVER_EMOJIS = ['🗼', '🍁', '⛩️', '🍬', '🌊', '🏔️', '🥐', '🏝️', '🎡', '✈️'];

const POST_CATEGORIES = ['全部', '景點', '餐食', '交通', '住宿', '購物', '門票', '其他'];

const EXPENSE_CATEGORIES = ['機票', '住宿', '交通', '餐食', '門票', '購物', '其他'];

const DEFAULT_ACCOUNTS = [
  {
    key: 'admin',
    name: '我 (管理員)',
    email: 'admin@gmail.com',
    avatar: '🧑‍💻',
    roleLabel: '管理員',
    isAdmin: true
  },
  {
    key: 'alex',
    name: 'Alex',
    email: 'alex.chen@gmail.com',
    avatar: '😎',
    roleLabel: '編輯者',
    isAdmin: false
  },
  {
    key: 'mia',
    name: 'Mia',
    email: 'mia.lin@gmail.com',
    avatar: '🌸',
    roleLabel: '編輯者',
    isAdmin: false
  },
  {
    key: 'guest',
    name: '免登入檢視者',
    email: '',
    avatar: '👀',
    roleLabel: '檢視者',
    isAdmin: false
  }
];

const STORAGE_KEY = 'tripsync_projects_v2';

// ============================================================================
// 工具函式：日期計算、每日行程產生、最佳化分帳演算法、圖片前端壓縮
// ============================================================================

const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];
const GLOBAL_ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();
const IS_CLOUDINARY_CONFIGURED = Boolean(
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME && import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
);
const IS_LINE_IN_APP =
  typeof navigator !== 'undefined' && /Line\//i.test(navigator.userAgent || '');

const GUEST_USER = {
  key: 'guest',
  uid: '',
  name: '免登入檢視者',
  email: '',
  avatar: '👀',
  photoURL: '',
  roleLabel: '檢視者',
  isAdmin: false
};

function formatTimestampLabel(dateObj = new Date()) {
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const min = String(dateObj.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

function buildShareUrl(shareToken) {
  if (typeof window === 'undefined') return `https://trick-or-trip/?trip=${shareToken}`;
  const cleanBase = `${window.location.origin}${window.location.pathname}`;
  return `${cleanBase}?trip=${encodeURIComponent(shareToken)}`;
}

function extractShareToken(rawInput) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('trip=')) {
    try {
      const parsedUrl = new URL(trimmed);
      return (parsedUrl.searchParams.get('trip') || '').trim();
    } catch {
      const match = trimmed.match(/[?&]trip=([^&#]+)/);
      if (match) return decodeURIComponent(match[1]).trim();
    }
  }
  if (trimmed.includes('/')) {
    return trimmed.split('/').filter(Boolean).pop() || '';
  }
  return trimmed;
}

function syncTripQueryParam(token) {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  const url = new URL(window.location.href);
  if (token) url.searchParams.set('trip', token);
  else url.searchParams.delete('trip');
  window.history.replaceState({}, '', url.toString());
}

function mapFirebaseError(err) {
  const code = err?.code || '';
  if (code === 'auth/popup-closed-by-user') return '你已關閉 Google 登入視窗，請再試一次。';
  if (code === 'auth/popup-blocked') return '瀏覽器擋住了登入彈窗，請允許彈出視窗後重試。';
  if (code === 'auth/unauthorized-domain') {
    return '此網域尚未加入 Firebase Authentication 的 Authorized domains！';
  }
  if (code === 'permission-denied') return '權限不足，請確認你的 Google 信箱是否已在白名單中。';
  if (code === 'unavailable') return '目前網路連線不穩，暫時連不上雲端資料庫。';
  return err?.message || '發生未預期的錯誤，請稍後再試。';
}

/**
 * 解析 YYYY-MM-DD 字串為本地時間 Date 物件，避免時區偏移
 */
function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * 格式化日期為 MM/DD (週X)
 */
function formatDisplayDate(dateObj) {
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const w = WEEKDAYS_ZH[dateObj.getDay()];
  return `${mm}/${dd} (${w})`;
}

/**
 * 計算起訖日之間的總天數與夜數
 */
function calculateTripDuration(startDate, endDate) {
  if (!startDate || !endDate) return { days: 1, nights: 0, valid: false };
  const s = parseLocalDate(startDate);
  const e = parseLocalDate(endDate);
  const diffMs = e.getTime() - s.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  if (diffDays < 1) return { days: 0, nights: 0, valid: false };
  return { days: diffDays, nights: Math.max(0, diffDays - 1), valid: true };
}

/**
 * 依據出發日與回程日自動建立每一天的空白行程結構
 */
function generateItineraryDays(startDate, endDate) {
  const { days, valid } = calculateTripDuration(startDate, endDate);
  const count = valid ? Math.min(days, 30) : 1; // 防呆上限 30 天
  const start = parseLocalDate(startDate);
  const result = [];

  for (let i = 0; i < count; i++) {
    const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const subtitle =
      i === 0 ? '出發與抵達' : i === count - 1 ? '自由活動與返程' : `Day ${i + 1} 探索行程`;
    result.push({
      day: i + 1,
      date: formatDisplayDate(cur),
      fullDate: `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(
        cur.getDate()
      ).padStart(2, '0')}`,
      title: subtitle,
      items: []
    });
  }
  return result;
}

/**
 * 產生分享用隨機權杖
 */
function generateShareToken() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(18);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `tk-${suffix}`;
}
/**
 * 計算專案最佳化分帳結算（貪婪債務簡化演算法）
 * 將每筆花費換算成台幣 (TWD) 後，回傳每個人的淨額與最少轉帳次數的還款建議
 */
function calculateSettlement(expenses, members, exchangeRates) {
  const balances = {};
  const paidTotals = {};
  const shareTotals = {};

  (members || []).forEach((m) => {
    balances[m.name] = 0;
    paidTotals[m.name] = 0;
    shareTotals[m.name] = 0;
  });

  let totalTWD = 0;

  (expenses || []).forEach((exp) => {
    const rate = exchangeRates?.[exp.currency] ?? CURRENCY_META[exp.currency]?.defaultRate ?? 1;
    const amountTWD = Math.round(Number(exp.amount || 0) * rate);
    if (amountTWD <= 0) return;

    totalTWD += amountTWD;
    const payer = exp.paidBy;
    if (balances[payer] === undefined) {
      balances[payer] = 0;
      paidTotals[payer] = 0;
      shareTotals[payer] = 0;
    }
    balances[payer] += amountTWD;
    paidTotals[payer] += amountTWD;

    if (exp.splitMode === 'custom' && exp.customSplits) {
      Object.entries(exp.customSplits).forEach(([person, rawVal]) => {
        const personTWD = Math.round(Number(rawVal || 0) * rate);
        if (personTWD <= 0) return;
        if (balances[person] === undefined) {
          balances[person] = 0;
          paidTotals[person] = 0;
          shareTotals[person] = 0;
        }
        balances[person] -= personTWD;
        shareTotals[person] += personTWD;
      });
    } else {
      const participants = exp.participants && exp.participants.length > 0 ? exp.participants : members.map((m) => m.name);
      if (participants.length === 0) return;
      const baseShare = Math.floor(amountTWD / participants.length);
      let remainder = amountTWD - baseShare * participants.length;
      participants.forEach((person) => {
        const share = baseShare + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder -= 1;
        if (balances[person] === undefined) {
          balances[person] = 0;
          paidTotals[person] = 0;
          shareTotals[person] = 0;
        }
        balances[person] -= share;
        shareTotals[person] += share;
      });
    }
  });

  // 貪婪配對債權人與債務人
  const debtors = [];
  const creditors = [];

  Object.entries(balances).forEach(([person, bal]) => {
    if (bal < -1) debtors.push({ person, amount: Math.abs(bal) });
    else if (bal > 1) creditors.push({ person, amount: bal });
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0) {
      transfers.push({
        from: debtors[i].person,
        to: creditors[j].person,
        amount: Math.round(pay)
      });
    }
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount <= 1) i += 1;
    if (creditors[j].amount <= 1) j += 1;
  }

  return { totalTWD, balances, paidTotals, shareTotals, transfers };
}

/**
 * 前端自動壓縮上傳照片（Canvas 縮放至最大邊 1000px，壓縮品質 0.72）
 */
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.onload = (event) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('圖片格式無法解析'));
      img.onload = () => {
        const maxDim = 1000;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        const approxKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({ dataUrl, approxKB });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * 複製文字到剪貼簿（含舊式瀏覽器 fallback）
 */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 繼續嘗試 fallback
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}

/**
 * 將文字中的 URL 自動轉為可點擊連結
 */
function renderTextWithLinks(text) {
  if (!text) return null;
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-current/60 hover:opacity-80 break-all"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

// ============================================================================
// 初始範例資料：兩個獨立完整的旅遊專案
// ============================================================================

function createInitialProjects() {
  return [
    {
      id: 'proj-tokyo-2026',
      title: '2026 東京五日美食購物行',
      description: '澀谷、新宿、淺草與河口湖輕鬆散步，吃遍必排漢堡排與咖啡店！',
      startDate: '2026-07-15',
      endDate: '2026-07-19',
      defaultCurrency: 'JPY',
      exchangeRates: { TWD: 1, JPY: 0.215, KRW: 0.0235, USD: 32.0, EUR: 34.8, THB: 0.92 },
      coverGradient: 'from-[#F8B66D] via-[#F28C38] to-[#F6C453]',
      coverEmoji: '🗼',
      status: 'planning', // 'planning' | 'published'
      shareToken: 'tk-8x9m-2026',
      showExpensesToViewers: true,
      showDiscussionToViewers: false,
      adminEmail: 'admin@gmail.com',
      allowedEditors: [
        { name: 'Alex', email: 'alex.chen@gmail.com', avatar: '😎' },
        { name: 'Mia', email: 'mia.lin@gmail.com', avatar: '🌸' }
      ],
      members: [
        { name: '我 (管理員)', email: 'admin@gmail.com', avatar: '🧑‍💻' },
        { name: 'Alex', email: 'alex.chen@gmail.com', avatar: '😎' },
        { name: 'Mia', email: 'mia.lin@gmail.com', avatar: '🌸' }
      ],
      pinnedInfo: {
        flightOut: 'BR198 桃園(TPE) 08:50 → 成田(NRT) 13:15',
        flightIn: 'BR197 成田(NRT) 14:15 → 桃園(TPE) 16:55',
        hotelName: 'Hotel Gracery Shinjuku（哥吉拉飯店）',
        hotelAddress: '東京都新宿区歌舞伎町1-19-1',
        hotelPhone: '+81 3-6833-1111',
        emergencyContact: '駐日代表處急難救助：080-1009-7179',
        insuranceNo: '富邦旅平險 #FB-20260715-8832'
      },
      posts: [
        {
          id: 'p-101',
          category: '餐食',
          title: '挽肉と米 澀谷店（炭火漢堡排）',
          content: '早上 9:00 要先去現場領整理券，建議可以派一個人先去抽！每人三顆漢堡排配生蛋黃超讚。',
          link: 'https://maps.google.com/?q=Hikiniku+to+Come+Shibuya',
          authorName: 'Mia',
          authorEmail: 'mia.lin@gmail.com',
          authorAvatar: '🌸',
          createdAt: '昨天 21:15',
          likes: ['admin@gmail.com', 'alex.chen@gmail.com'],
          comments: [
            {
              id: 'c-1',
              authorName: 'Alex',
              authorAvatar: '😎',
              text: '這間我超想吃！我可以早起去排整理券～',
              createdAt: '昨天 22:02'
            }
          ],
          promoted: false
        },
        {
          id: 'p-102',
          category: '景點',
          title: 'SHIBUYA SKY 夕陽展望台',
          content: '17:00 的日落時段超級搶手，出發前 4 週一定要先上網搶票，記得先確認當天風速會不會關閉頂樓。',
          link: 'https://maps.google.com/?q=SHIBUYA+SKY',
          authorName: 'Alex',
          authorEmail: 'alex.chen@gmail.com',
          authorAvatar: '😎',
          createdAt: '今天 09:40',
          likes: ['admin@gmail.com', 'mia.lin@gmail.com'],
          comments: [],
          promoted: true
        },
        {
          id: 'p-103',
          category: '交通',
          title: '成田特快 N’EX 來回優惠套票',
          content: '外國人護照買來回票只要 ¥5,000（比單買省超多），直達新宿免轉車，14 天內回程都有效。',
          link: 'https://maps.google.com/?q=Shinjuku+Station',
          authorName: '我 (管理員)',
          authorEmail: 'admin@gmail.com',
          authorAvatar: '🧑‍💻',
          createdAt: '今天 11:20',
          likes: ['alex.chen@gmail.com'],
          comments: [],
          promoted: false
        },
        {
          id: 'p-104',
          category: '住宿',
          title: 'Hotel Gracery Shinjuku 確認完成',
          content: '已訂好 1 間雙人房＋1 間單人房（含早餐），樓下就是唐吉訶德和 7-11，半夜想逛街超方便。',
          link: 'https://maps.google.com/?q=Hotel+Gracery+Shinjuku',
          authorName: '我 (管理員)',
          authorEmail: 'admin@gmail.com',
          authorAvatar: '🧑‍💻',
          createdAt: '2 天前',
          likes: ['mia.lin@gmail.com', 'alex.chen@gmail.com'],
          comments: [],
          promoted: false
        }
      ],
      messages: [
        {
          id: 'm-1',
          authorName: '我 (管理員)',
          authorEmail: 'admin@gmail.com',
          authorAvatar: '🧑‍💻',
          roleLabel: '管理員',
          text: '哈囉大家！東京專案建好了，有想去的景點或餐廳都先丟到「討論牆」分類按讚～',
          createdAt: '昨天 20:10'
        },
        {
          id: 'm-2',
          authorName: 'Mia',
          authorEmail: 'mia.lin@gmail.com',
          authorAvatar: '🌸',
          roleLabel: '編輯者',
          text: '太棒了！我剛貼了挽肉と米，超想吃那間的！',
          createdAt: '昨天 21:17'
        },
        {
          id: 'm-3',
          authorName: 'Alex',
          authorEmail: 'alex.chen@gmail.com',
          authorAvatar: '😎',
          roleLabel: '編輯者',
          text: '機票錢我已經先幫忙記在「記帳分帳」了，SHIBUYA SKY 的門票開賣前我會設鬧鐘提醒大家！',
          createdAt: '今天 09:45'
        }
      ],
      itinerary: [
        {
          day: 1,
          date: '07/15 (三)',
          fullDate: '2026-07-15',
          title: '出發與抵達新宿',
          items: [
            {
              id: 'it-1',
              time: '13:15',
              title: '抵達成田機場 & 搭乘 N’EX',
              category: '交通',
              transportTime: 'N’EX 直達約 85 分鐘',
              cost: 5000,
              currency: 'JPY',
              mapUrl: 'https://maps.google.com/?q=Narita+Airport',
              notes: '出關後至 B1 JR 東日本服務中心兌換來回票。',
              photoUrl: ''
            },
            {
              id: 'it-2',
              time: '15:30',
              title: 'Hotel Gracery Shinjuku Check-in',
              category: '住宿',
              transportTime: '新宿站東口步行 5 分鐘',
              cost: 0,
              currency: 'JPY',
              mapUrl: 'https://maps.google.com/?q=Hotel+Gracery+Shinjuku',
              notes: '先寄放行李或直接進房休息，再去歌舞伎町周邊逛街。',
              photoUrl: ''
            },
            {
              id: 'it-3',
              time: '18:30',
              title: '思出橫丁串燒晚餐',
              category: '餐食',
              transportTime: '飯店步行 7 分鐘',
              cost: 3500,
              currency: 'JPY',
              mapUrl: 'https://maps.google.com/?q=Omoide+Yokocho+Shinjuku',
              notes: '建議早點過去卡位，小店多收現金。',
              photoUrl: ''
            }
          ]
        },
        {
          day: 2,
          date: '07/16 (四)',
          fullDate: '2026-07-16',
          title: '澀谷潮流與日落展望',
          items: [
            {
              id: 'it-4',
              time: '10:30',
              title: '明治神宮散步參拜',
              category: '景點',
              transportTime: 'JR 山手線 10 分鐘',
              cost: 0,
              currency: 'JPY',
              mapUrl: 'https://maps.google.com/?q=Meiji+Jingu',
              notes: '早上人潮較少，森林步道很涼爽。',
              photoUrl: ''
            },
            {
              id: 'it-5',
              time: '16:40',
              title: 'SHIBUYA SKY 展望台看夕陽',
              category: '景點',
              transportTime: '步行 15 分鐘至 Scramble Square',
              cost: 2500,
              currency: 'JPY',
              mapUrl: 'https://maps.google.com/?q=SHIBUYA+SKY',
              notes: '電子票 QR Code 先截圖，需提前寄放隨身包包。',
              photoUrl: ''
            }
          ]
        },
        {
          day: 3,
          date: '07/17 (五)',
          fullDate: '2026-07-17',
          title: '淺草寺與晴空塔',
          items: [
            {
              id: 'it-6',
              time: '09:30',
              title: '淺草雷門 & 仲見世通',
              category: '景點',
              transportTime: '地鐵約 35 分鐘',
              cost: 0,
              currency: 'JPY',
              mapUrl: 'https://maps.google.com/?q=Senso-ji+Temple',
              notes: '早起避開觀光團拍照！',
              photoUrl: ''
            }
          ]
        },
        {
          day: 4,
          date: '07/18 (六)',
          fullDate: '2026-07-18',
          title: '河口湖一日包車',
          items: []
        },
        {
          day: 5,
          date: '07/19 (日)',
          fullDate: '2026-07-19',
          title: '最後採買與返台',
          items: []
        }
      ],
      expenses: [
        {
          id: 'ex-1',
          stage: 'prepaid',
          title: '長榮東京來回機票 (3人)',
          category: '機票',
          amount: 42600,
          currency: 'TWD',
          paidBy: 'Alex',
          splitMode: 'equal',
          participants: ['我 (管理員)', 'Alex', 'Mia'],
          customSplits: {},
          date: '2026-05-12',
          notes: '含 23kg 托運行李各 1 件'
        },
        {
          id: 'ex-2',
          stage: 'prepaid',
          title: '哥吉拉飯店 4 晚訂金',
          category: '住宿',
          amount: 148000,
          currency: 'JPY',
          paidBy: '我 (管理員)',
          splitMode: 'equal',
          participants: ['我 (管理員)', 'Alex', 'Mia'],
          customSplits: {},
          date: '2026-05-20',
          notes: '刷卡當日匯率約 0.215'
        },
        {
          id: 'ex-3',
          stage: 'prepaid',
          title: 'SHIBUYA SKY 門票 (2張先訂)',
          category: '門票',
          amount: 5000,
          currency: 'JPY',
          paidBy: 'Mia',
          splitMode: 'equal',
          participants: ['Alex', 'Mia'],
          customSplits: {},
          date: '2026-06-18',
          notes: '管理員另行自訂票'
        }
      ]
    },
    {
      id: 'proj-seoul-2026',
      title: '2026 首爾賞楓之旅',
      description: '已上鎖發佈！可切換為「免登入檢視者」直接瀏覽完整行程表。',
      startDate: '2026-11-05',
      endDate: '2026-11-08',
      defaultCurrency: 'KRW',
      exchangeRates: { TWD: 1, JPY: 0.215, KRW: 0.0235, USD: 32.0, EUR: 34.8, THB: 0.92 },
      coverGradient: 'from-[#8CD4C6] via-[#4EA898] to-[#F6C453]',
      coverEmoji: '🍁',
      status: 'published',
      shareToken: 'tk-seoul-1105',
      showExpensesToViewers: true,
      showDiscussionToViewers: false,
      adminEmail: 'admin@gmail.com',
      allowedEditors: [{ name: 'Alex', email: 'alex.chen@gmail.com', avatar: '😎' }],
      members: [
        { name: '我 (管理員)', email: 'admin@gmail.com', avatar: '🧑‍💻' },
        { name: 'Alex', email: 'alex.chen@gmail.com', avatar: '😎' }
      ],
      pinnedInfo: {
        flightOut: 'CI160 桃園(TPE) 07:45 → 仁川(ICN) 11:15',
        flightIn: 'CI163 仁川(ICN) 20:45 → 桃園(TPE) 22:30',
        hotelName: 'L7 Hongdae by LOTTE',
        hotelAddress: '서울 마포구 양화로 141',
        hotelPhone: '+82 2-2289-1000',
        emergencyContact: '駐韓國代表處急難救助：010-9080-2761',
        insuranceNo: '南山旅平險 #NS-20261105-4410'
      },
      posts: [
        {
          id: 'sp-1',
          category: '景點',
          title: '南山公園 & 首爾塔賞楓',
          content: '11 月初銀杏和楓葉最漂亮，傍晚可以順便看首爾夜景！',
          link: 'https://maps.google.com/?q=N+Seoul+Tower',
          authorName: 'Alex',
          authorEmail: 'alex.chen@gmail.com',
          authorAvatar: '😎',
          createdAt: '上週',
          likes: ['admin@gmail.com'],
          comments: [],
          promoted: true
        }
      ],
      messages: [
        {
          id: 'sm-1',
          authorName: '我 (管理員)',
          authorEmail: 'admin@gmail.com',
          authorAvatar: '🧑‍💻',
          roleLabel: '管理員',
          text: '首爾行程已全部定案並上鎖發佈囉！旅途中買東西直接在記帳頁新增就好～',
          createdAt: '昨天 18:00'
        }
      ],
      itinerary: [
        {
          day: 1,
          date: '11/05 (四)',
          fullDate: '2026-11-05',
          title: '抵達弘大 & 烤肉之夜',
          items: [
            {
              id: 'sit-1',
              time: '13:00',
              title: 'AREX 機場快線直達弘大',
              category: '交通',
              transportTime: '約 53 分鐘',
              cost: 4950,
              currency: 'KRW',
              mapUrl: 'https://maps.google.com/?q=Hongik+University+Station',
              notes: '記得刷 T-Money 卡進站。',
              photoUrl: ''
            },
            {
              id: 'sit-2',
              time: '18:30',
              title: '弘大炭烤五花肉',
              category: '餐食',
              transportTime: '步行 6 分鐘',
              cost: 38000,
              currency: 'KRW',
              mapUrl: 'https://maps.google.com/?q=Hongdae+Seoul',
              notes: '現場候位用 CatchTable。',
              photoUrl: ''
            }
          ]
        },
        {
          day: 2,
          date: '11/06 (五)',
          fullDate: '2026-11-06',
          title: '景福宮韓服 & 北村',
          items: [
            {
              id: 'sit-3',
              time: '10:00',
              title: '景福宮韓服體驗',
              category: '景點',
              transportTime: '地鐵 25 分鐘',
              cost: 30000,
              currency: 'KRW',
              mapUrl: 'https://maps.google.com/?q=Gyeongbokgung+Palace',
              notes: '穿韓服免門票入場。',
              photoUrl: ''
            }
          ]
        },
        {
          day: 3,
          date: '11/07 (六)',
          fullDate: '2026-11-07',
          title: '聖水洞咖啡街',
          items: []
        },
        {
          day: 4,
          date: '11/08 (日)',
          fullDate: '2026-11-08',
          title: '樂天超市採買返程',
          items: []
        }
      ],
      expenses: [
        {
          id: 'sex-1',
          stage: 'prepaid',
          title: '首爾 L7 弘大飯店 3 晚',
          category: '住宿',
          amount: 720000,
          currency: 'KRW',
          paidBy: '我 (管理員)',
          splitMode: 'equal',
          participants: ['我 (管理員)', 'Alex'],
          customSplits: {},
          date: '2026-09-10',
          notes: '已全額刷卡'
        },
        {
          id: 'sex-2',
          stage: 'trip',
          title: '機場快線與 T-Money 儲值',
          category: '交通',
          amount: 50000,
          currency: 'KRW',
          paidBy: 'Alex',
          splitMode: 'equal',
          participants: ['我 (管理員)', 'Alex'],
          customSplits: {},
          date: '2026-11-05',
          notes: '發佈後旅途現場新增'
        }
      ]
    }
  ];
}

// ============================================================================
// 主應用程式元件
// ============================================================================

function parseIsoUtc(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function calcTripDuration(startDate, endDate) {
  const s = parseIsoUtc(startDate);
  const e = parseIsoUtc(endDate);
  if (s === null || e === null) return { valid: false, days: 0, nights: 0 };
  const diff = Math.round((e - s) / 86400000);
  if (diff < 0) return { valid: false, days: 0, nights: 0 };
  return { valid: true, days: diff + 1, nights: diff };
}

function countDayEntries(dayObj) {
  if (!dayObj || typeof dayObj !== 'object') return 0;
  for (const key of ['items', 'activities', 'events', 'stops', 'schedule', 'plans', 'cards', 'entries']) {
    if (Array.isArray(dayObj[key])) return dayObj[key].length;
  }
  for (const val of Object.values(dayObj)) {
    if (Array.isArray(val) && val.length > 0) return val.length;
  }
  return 0;
}
export default function App() {
  // --------------------------------------------------------------------------
  // 1. Firebase 登入狀態與網址 ?trip= 參數解析
  // --------------------------------------------------------------------------
  const [currentUser, setCurrentUser] = useState(GUEST_USER);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const initialTripToken = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('trip')?.trim() || '';
  }, []);

  const [activeProjectId, setActiveProjectId] = useState(initialTripToken || null);
  const [activeShareProjectId, setActiveShareProjectId] = useState(initialTripToken || null);
  const [viaShareLink, setViaShareLink] = useState(Boolean(initialTripToken));
  const [viewerShareInput, setViewerShareInput] = useState('');

  // 雲端資料狀態
  const [dashboardProjects, setDashboardProjects] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [loadingProject, setLoadingProject] = useState(Boolean(initialTripToken));
  const [projectAccessError, setProjectAccessError] = useState(null); // 'not_found' | 'unauthorized' | 'error' | null

  // 子集合即時資料
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // 介面導覽與管理員檢視者預覽
  const [activeTab, setActiveTab] = useState('itinerary');
  const [isViewerPreview, setIsViewerPreview] = useState(false);

  // Toast 通知與確認彈窗
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [confirmState, setConfirmState] = useState(null);

  const triggerToast = (message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  // 彈窗顯示控制
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showItineraryModal, setShowItineraryModal] = useState(false);
  const [showPinnedModal, setShowPinnedModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [loginTargetProject, setLoginTargetProject] = useState(null);

  // 監聽 Firebase Google 登入狀態
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser && fbUser.email) {
        const email = fbUser.email.trim().toLowerCase();
        const isGlobal = Boolean(GLOBAL_ADMIN_EMAIL && email === GLOBAL_ADMIN_EMAIL);
        setCurrentUser({
          key: fbUser.uid,
          uid: fbUser.uid,
          name: fbUser.displayName || email.split('@')[0],
          email,
          avatar: isGlobal ? '🧑‍💻' : '🧳',
          photoURL: fbUser.photoURL || '',
          roleLabel: isGlobal ? '站長管理員' : '成員',
          isAdmin: isGlobal
        });
      } else {
        setCurrentUser(GUEST_USER);
        setIsViewerPreview(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const userEmail = currentUser.email ? currentUser.email.toLowerCase() : '';
  const isGuestMode = !userEmail;

  // --------------------------------------------------------------------------
  // 2. 訂閱大廳專案列表（嚴格遵守 Firestore Rules 查詢條件）
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady || !userEmail) {
      setDashboardProjects([]);
      setLoadingDashboard(false);
      return;
    }

    setLoadingDashboard(true);
    const mergedMap = new Map();

    const syncList = () => {
      const sorted = Array.from(mergedMap.values()).sort(
        (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
      );
      setDashboardProjects(sorted);
      setLoadingDashboard(false);
    };

    const unsubs = [];

    // 查詢 1：自己建立（擔任管理員）的專案
    const qAdmin = query(collection(db, 'projects'), where('adminEmail', '==', userEmail));
    unsubs.push(
      onSnapshot(
        qAdmin,
        (snap) => {
          for (const [key, val] of mergedMap.entries()) {
            if (val.adminEmail === userEmail) mergedMap.delete(key);
          }
          snap.forEach((docSnap) => {
            mergedMap.set(docSnap.id, { ...docSnap.data(), id: docSnap.id });
          });
          syncList();
        },
        (err) => {
          console.error('讀取管理員專案列表失敗：', err);
          setLoadingDashboard(false);
        }
      )
    );

    // 查詢 2：受邀擔任編輯者的專案（allowedEditorEmails 包含自己）
    const qEditor = query(
      collection(db, 'projects'),
      where('allowedEditorEmails', 'array-contains', userEmail)
    );
    unsubs.push(
      onSnapshot(
        qEditor,
        (snap) => {
          for (const [key, val] of mergedMap.entries()) {
            if (val.adminEmail !== userEmail) mergedMap.delete(key);
          }
          snap.forEach((docSnap) => {
            mergedMap.set(docSnap.id, { ...docSnap.data(), id: docSnap.id });
          });
          syncList();
        },
        (err) => {
          console.error('讀取受邀專案列表失敗：', err);
          setLoadingDashboard(false);
        }
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, userEmail]);

  // --------------------------------------------------------------------------
  // 3. 訂閱當前開啟的單一專案主文件（支援免登入憑 shareToken 讀取已發佈專案）
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !authReady) return;
    if (!activeProjectId) {
      setActiveProject(null);
      setProjectAccessError(null);
      setLoadingProject(false);
      setPosts([]);
      setMessages([]);
      setExpenses([]);
      return;
    }

    setLoadingProject(true);
    setProjectAccessError(null);

    const projectRef = doc(db, 'projects', activeProjectId);
    const unsub = onSnapshot(
      projectRef,
      (snap) => {
        if (!snap.exists()) {
          setActiveProject(null);
          setProjectAccessError('not_found');
          setLoadingProject(false);
          return;
        }
        setActiveProject({ ...snap.data(), id: snap.id });
        setProjectAccessError(null);
        setLoadingProject(false);
      },
      (err) => {
        console.error('讀取專案失敗：', err);
        setActiveProject(null);
        setProjectAccessError(err?.code === 'permission-denied' ? 'unauthorized' : 'error');
        setLoadingProject(false);
      }
    );

    return () => unsub();
  }, [authReady, activeProjectId, userEmail]);

  // 權限判斷邏輯（對齊 Firestore 安全規則）
  const getUserRoleForProject = (proj, user) => {
    if (!proj || !user || !user.email) return 'viewer';
    const email = user.email.toLowerCase();
    if (email === (proj.adminEmail || '').toLowerCase()) return 'admin';
    if (
      proj.allowedEditorEmails?.includes(email) ||
      proj.allowedEditors?.some((ed) => ed.email?.toLowerCase() === email)
    ) {
      return 'editor';
    }
    return 'unauthorized';
  };

  const isProjectMember = Boolean(
    activeProject &&
      userEmail &&
      (activeProject.adminEmail?.toLowerCase() === userEmail ||
        activeProject.allowedEditorEmails?.includes(userEmail) ||
        activeProject.allowedEditors?.some((ed) => ed.email?.toLowerCase() === userEmail))
  );

  const canReadDiscussion = Boolean(
    activeProject &&
      (isProjectMember ||
        (activeProject.status === 'published' && activeProject.showDiscussionToViewers))
  );
  const canReadExpenses = Boolean(
    activeProject &&
      (isProjectMember ||
        (activeProject.status === 'published' && activeProject.showExpensesToViewers))
  );

  // --------------------------------------------------------------------------
  // 4. 訂閱子集合：討論牆 posts、聊天室 messages、記帳 expenses
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !activeProjectId || !canReadDiscussion) {
      setPosts([]);
      return;
    }
    const qPosts = query(
      collection(db, 'projects', activeProjectId, 'posts'),
      orderBy('createdAtMs', 'desc')
    );
    return onSnapshot(
      qPosts,
      (snap) => {
        setPosts(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
      },
      (err) => console.error('讀取討論牆失敗：', err)
    );
  }, [activeProjectId, canReadDiscussion]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !activeProjectId || !canReadDiscussion) {
      setMessages([]);
      return;
    }
    const qMsgs = query(
      collection(db, 'projects', activeProjectId, 'messages'),
      orderBy('createdAtMs', 'asc')
    );
    return onSnapshot(
      qMsgs,
      (snap) => {
        setMessages(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
      },
      (err) => console.error('讀取聊天室失敗：', err)
    );
  }, [activeProjectId, canReadDiscussion]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !activeProjectId || !canReadExpenses) {
      setExpenses([]);
      return;
    }
    const qExp = query(
      collection(db, 'projects', activeProjectId, 'expenses'),
      orderBy('createdAtMs', 'desc')
    );
    return onSnapshot(
      qExp,
      (snap) => {
        setExpenses(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
      },
      (err) => console.error('讀取記帳明細失敗：', err)
    );
  }, [activeProjectId, canReadExpenses]);

  // 合併主文件與子集合，讓原本的 UI JSX 不用大改
  const project = useMemo(() => {
    if (!activeProject) return null;
    return {
      ...activeProject,
      members: activeProject.members || [],
      allowedEditors: activeProject.allowedEditors || [],
      itinerary: activeProject.itinerary || [],
      pinnedInfo: activeProject.pinnedInfo || {},
      posts,
      messages,
      expenses
    };
  }, [activeProject, posts, messages, expenses]);

  // 更新當前專案主文件（只送出實際有變動的欄位，確保編輯者通過 hasOnly 安全規則）
  const updateActiveProject = async (updater) => {
    if (!activeProjectId || !activeProject || !db) return;
    const prevSnap = activeProject;
    const nextObj = typeof updater === 'function' ? updater(activeProject) : updater;
    const allowedKeys = [
      'title',
      'description',
      'status',
      'shareToken',
      'showExpensesToViewers',
      'showDiscussionToViewers',
      'allowedEditors',
      'allowedEditorEmails',
      'members',
      'exchangeRates',
      'pinnedInfo',
      'itinerary'
    ];
    const patch = {};
    allowedKeys.forEach((key) => {
      if (nextObj[key] !== activeProject[key]) {
        patch[key] = nextObj[key];
      }
    });
    if (Object.keys(patch).length === 0) return;

    setActiveProject((prev) => (prev ? { ...prev, ...patch } : prev));
    try {
      await updateDoc(doc(db, 'projects', activeProjectId), patch);
    } catch (err) {
      console.error('更新專案失敗：', err);
      setActiveProject(prevSnap);
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  const rawUserRole = useMemo(() => {
    if (!activeProject || !userEmail) return 'viewer';
    const role = getUserRoleForProject(activeProject, currentUser);
    if (role === 'unauthorized' && activeProject.status === 'published' && viaShareLink) {
      return 'viewer';
    }
    return role;
  }, [activeProject, userEmail, currentUser, viaShareLink]);

  const userRole = isViewerPreview ? 'viewer' : rawUserRole;
  const isRealAdmin = rawUserRole === 'admin';
  const isAdmin = userRole === 'admin';
  const isEditorOrAdmin = userRole === 'admin' || userRole === 'editor';
  const isPublished = project?.status === 'published';
  const canEditPlanning = isEditorOrAdmin && !isPublished;
  const canEditExpenses = isEditorOrAdmin;

  const showDiscussionTab = isEditorOrAdmin || Boolean(project?.showDiscussionToViewers);
  const showExpensesTab = isEditorOrAdmin || Boolean(project?.showExpensesToViewers);

  const visibleNavTabs = useMemo(() => {
    if (!project) return [];
    const tabs = [];
    if (showDiscussionTab) {
      tabs.push({ id: 'wall', label: '討論牆', icon: MessageSquare });
      tabs.push({ id: 'chat', label: '聊天室', icon: MessageCircle });
    }
    tabs.push({ id: 'itinerary', label: isEditorOrAdmin ? '確定行程' : '行程', icon: MapPin });
    if (showExpensesTab) {
      tabs.push({ id: 'expenses', label: isEditorOrAdmin ? '記帳分帳' : '花費', icon: Wallet });
    }
    return tabs;
  }, [project, showDiscussionTab, showExpensesTab, isEditorOrAdmin]);

  useEffect(() => {
    if (!project || visibleNavTabs.length === 0) return;
    if (!visibleNavTabs.some((t) => t.id === activeTab)) {
      setActiveTab('itinerary');
    }
  }, [project, visibleNavTabs, activeTab]);

  const visibleDashboardProjects = dashboardProjects;

  useEffect(() => {
    if (!project || isGuestMode || isViewerPreview) return;
    if (rawUserRole === 'unauthorized') {
      setActiveProjectId(null);
      setActiveShareProjectId(null);
      setViaShareLink(false);
      syncTripQueryParam('');
      triggerToast(`目前帳號沒有「${project.title}」的存取權限，已返回手帳書架`, 'error');
    }
  }, [project, isGuestMode, isViewerPreview, rawUserRole]);

  // 導覽與檢視者預覽控制
  const handleBackToDashboard = () => {
    setActiveProjectId(null);
    setActiveShareProjectId(null);
    setViaShareLink(false);
    setIsViewerPreview(false);
    syncTripQueryParam('');
  };

  const handleClearShareLink = () => {
    setActiveProjectId(null);
    setActiveShareProjectId(null);
    setViaShareLink(false);
    setProjectAccessError(null);
    syncTripQueryParam('');
  };

  const handleEnterViewerPreview = () => {
    if (!project || !isRealAdmin) return;
    setShowAdminModal(false);
    setIsViewerPreview(true);
    setActiveTab('itinerary');
    triggerToast('已進入檢視者預覽模式（模擬親友免登入打開連結的畫面）');
  };

  const handleExitViewerPreview = () => {
    setIsViewerPreview(false);
    triggerToast('已退出預覽，返回管理員編輯模式');
  };

  const handleOpenShareToken = (rawInput) => {
    const token = extractShareToken(rawInput);
    if (!token) {
      triggerToast('請輸入管理員分享的連結或權杖', 'error');
      return;
    }
    setViaShareLink(true);
    setActiveShareProjectId(token);
    setActiveProjectId(token);
    setSelectedDay(1);
    setActiveTab('itinerary');
    setViewerShareInput('');
    syncTripQueryParam(token);
  };

  // ==========================================================================
  // Google 登入與登出（Firebase Auth）
  // ==========================================================================
  const handleGoogleLogin = async () => {
    if (!auth) {
      triggerToast('尚未完成 Firebase 設定，無法使用 Google 登入', 'error');
      return;
    }
    if (IS_LINE_IN_APP) {
      triggerToast('LINE 內建瀏覽器可能擋住登入彈窗，建議點右上角用 Safari / Chrome 開啟', 'error');
    }
    setIsLoggingIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setShowLoginModal(false);
      setLoginTargetProject(null);
      triggerToast(`登入成功！歡迎 ${cred.user.displayName || cred.user.email}`);
    } catch (err) {
      console.error('Google 登入失敗：', err);
      triggerToast(mapFirebaseError(err), 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setActiveProjectId(null);
      setActiveShareProjectId(null);
      setViaShareLink(false);
      setIsViewerPreview(false);
      syncTripQueryParam('');
      triggerToast('已登出帳號');
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  // ==========================================================================
  // 大廳：建立與刪除旅遊專案
  // ==========================================================================
  const [newProjForm, setNewProjForm] = useState({
    title: '',
    description: '',
    startDate: '2026-08-10',
    endDate: '2026-08-13',
    defaultCurrency: 'JPY',
    coverGradient: COVER_THEMES[0].gradient,
    coverEmoji: '✈️'
  });
  const [customCurrOpen, setCustomCurrOpen] = useState(false);
  const [customCurrForm, setCustomCurrForm] = useState({
    code: '',
    name: '',
    symbol: '',
    rate: ''
  });
  const [customCurrError, setCustomCurrError] = useState('');
  const [showEditProjModal, setShowEditProjModal] = useState(false);
  const [editProjForm, setEditProjForm] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    defaultCurrency: 'JPY',
    coverGradient: COVER_THEMES[0].gradient,
    coverEmoji: '✈️'
  });
  const [isSavingEditProj, setIsSavingEditProj] = useState(false);
  const [confirmTrimOverflow, setConfirmTrimOverflow] = useState(false);
  const [editCustomCurrOpen, setEditCustomCurrOpen] = useState(false);
  const [editCustomCurrForm, setEditCustomCurrForm] = useState({
    code: '',
    name: '',
    symbol: '',
    rate: ''
  });
  const [editCustomCurrError, setEditCustomCurrError] = useState('');


  const handleAddCustomCurrency = () => {
    const code = customCurrForm.code.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
    const name = customCurrForm.name.trim() || code;
    const symbol = customCurrForm.symbol.trim() || code;
    const rate = Number(customCurrForm.rate);

    if (code.length < 2) {
      setCustomCurrError('請輸入 2～5 碼英文幣別代碼（例如 GBP、SGD）');
      return;
    }
    if (!Number.isFinite(rate) || rate <= 0) {
      setCustomCurrError('請輸入大於 0 的預設匯率（1 外幣 = 幾台幣）');
      return;
    }

    const entry = { symbol, label: `${name} (${code})`, defaultRate: rate };
    CURRENCY_META[code] = entry;

    const saved = { ...loadCustomCurrencies(), [code]: entry };
    try {
      localStorage.setItem(CUSTOM_CURRENCIES_KEY, JSON.stringify(saved));
    } catch {
      // 忽略無痕視窗或儲存空間限制
    }

    setNewProjForm((p) => ({ ...p, defaultCurrency: code }));
    setCustomCurrForm({ code: '', name: '', symbol: '', rate: '' });
    setCustomCurrError('');
    setCustomCurrOpen(false);
  };


  const newProjDuration = useMemo(
    () => calculateTripDuration(newProjForm.startDate, newProjForm.endDate),
    [newProjForm.startDate, newProjForm.endDate]
  );

  const handleOpenCreateProject = () => {
    setNewProjForm({
      title: '',
      description: '',
      startDate: '2026-08-10',
      endDate: '2026-08-13',
      defaultCurrency: 'JPY',
      coverGradient: COVER_THEMES[0].gradient,
      coverEmoji: '✈️'
    });
    setShowCreateProjectModal(true);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!db || !userEmail) return;
    if (!newProjForm.title.trim()) {
      triggerToast('請輸入旅遊專案名稱', 'error');
      return;
    }
    if (!newProjDuration.valid) {
      triggerToast('回程日期不可早於出發日期', 'error');
      return;
    }

    const token = generateShareToken();
    const generatedDays = generateItineraryDays(newProjForm.startDate, newProjForm.endDate);
    const createdDoc = {
      title: newProjForm.title.trim(),
      description: newProjForm.description.trim() || '一起討論行程、記帳與分享旅遊靈感！',
      startDate: newProjForm.startDate,
      endDate: newProjForm.endDate,
      defaultCurrency: newProjForm.defaultCurrency,
      exchangeRates: Object.fromEntries(
        Object.entries(CURRENCY_META).map(([k, v]) => [k, v.defaultRate])
      ),
      coverGradient: newProjForm.coverGradient,
      coverEmoji: newProjForm.coverEmoji,
      status: 'planning',
      shareToken: token,
      showExpensesToViewers: true,
      showDiscussionToViewers: false,
      adminEmail: userEmail,
      allowedEditors: [],
      allowedEditorEmails: [],
      members: [
        {
          name: currentUser.name || '我 (管理員)',
          email: userEmail,
          avatar: currentUser.avatar || '🧑‍💻'
        }
      ],
      pinnedInfo: {
        flightOut: '',
        flightIn: '',
        hotelName: '',
        hotelAddress: '',
        hotelPhone: '',
        emergencyContact: '',
        insuranceNo: ''
      },
      itinerary: generatedDays,
      createdAtMs: Date.now()
    };

    try {
      await setDoc(doc(db, 'projects', token), createdDoc);
      await addDoc(collection(db, 'projects', token, 'messages'), {
        authorName: '系統小幫手',
        authorEmail: userEmail,
        authorAvatar: '🍬',
        roleLabel: '系統',
        text: `已建立「${newProjForm.title.trim()}」，並自動產生 ${generatedDays.length} 天的行程表！可以先邀請朋友加入編輯。`,
        createdAt: formatTimestampLabel(),
        createdAtMs: Date.now()
      });

      setViaShareLink(false);
      setActiveShareProjectId(null);
      setActiveProjectId(token);
      setActiveTab('itinerary');
      setSelectedDay(1);
      syncTripQueryParam(token);
      setShowCreateProjectModal(false);
      triggerToast(`已建立雲端手帳並自動產生 ${generatedDays.length} 天行程！`);
    } catch (err) {
      console.error('建立專案失敗：', err);
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  const handleEnterProject = (proj) => {
    setIsViewerPreview(false);
    setActiveShareProjectId(null);
    setViaShareLink(false);
    setActiveProjectId(proj.id);
    setSelectedDay(1);
    setActiveTab(proj.status === 'published' ? 'itinerary' : 'wall');
    syncTripQueryParam(proj.id);
  };

const openEditProjectModal = () => {
    if (!project) return;
    setEditProjForm({
      title: project.title || '',
      description: project.description || '',
      startDate: project.startDate || '',
      endDate: project.endDate || '',
      defaultCurrency: project.defaultCurrency || 'TWD',
      coverGradient: project.coverGradient || COVER_THEMES[0].gradient,
      coverEmoji: project.coverEmoji || '✈️'
    });
    setConfirmTrimOverflow(false);
    setEditCustomCurrOpen(false);
    setEditCustomCurrForm({ code: '', name: '', symbol: '', rate: '' });
    setEditCustomCurrError('');
    setShowEditProjModal(true);
  };

  const handleAddEditCustomCurrency = () => {
    const code = editCustomCurrForm.code.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
    const name = editCustomCurrForm.name.trim() || code;
    const symbol = editCustomCurrForm.symbol.trim() || code;
    const rate = Number(editCustomCurrForm.rate);

    if (code.length < 2) {
      setEditCustomCurrError('請輸入 2～5 碼英文幣別代碼（例如 GBP、SGD）');
      return;
    }
    if (!Number.isFinite(rate) || rate <= 0) {
      setEditCustomCurrError('請輸入大於 0 的預設匯率（1 外幣 = 幾台幣）');
      return;
    }

    const entry = { symbol, label: `${name} (${code})`, defaultRate: rate };
    CURRENCY_META[code] = entry;

    const saved = { ...loadCustomCurrencies(), [code]: entry };
    try {
      localStorage.setItem(CUSTOM_CURRENCIES_KEY, JSON.stringify(saved));
    } catch {
      // 忽略無痕視窗或儲存空間限制
    }

    setEditProjForm((p) => ({ ...p, defaultCurrency: code }));
    setEditCustomCurrForm({ code: '', name: '', symbol: '', rate: '' });
    setEditCustomCurrError('');
    setEditCustomCurrOpen(false);
  };

  const handleSaveProjectEdit = async (e) => {
    e.preventDefault();
    const projectDocId = project?.id || project?.shareToken;
    if (!db || !isAdmin || !projectDocId) return;
    if (!editProjForm.title.trim()) {
      triggerToast('請輸入旅遊專案名稱', 'error');
      return;
    }

    const editProjDuration = calcTripDuration(editProjForm.startDate, editProjForm.endDate);
    if (!editProjDuration.valid) {
      triggerToast('回程日期不可早於出發日期', 'error');
      return;
    }

    const editOldDays = Array.isArray(project.itinerary) ? project.itinerary : [];
    const editOverflowDays =
      editProjDuration.days < editOldDays.length
        ? editOldDays
            .slice(editProjDuration.days)
            .map((dayObj, offset) => ({
              dayNum: editProjDuration.days + offset + 1,
              count: countDayEntries(dayObj)
            }))
            .filter((d) => d.count > 0)
        : [];

    if (editOverflowDays.length > 0 && !confirmTrimOverflow) {
      triggerToast('請先勾選確認日期縮短的提醒', 'error');
      return;
    }

    const datesChanged =
      editProjForm.startDate !== project.startDate ||
      editProjForm.endDate !== project.endDate;

    let nextItinerary = editOldDays;
    if (datesChanged) {
      const generated = generateItineraryDays(editProjForm.startDate, editProjForm.endDate);
      nextItinerary = generated.map((genDay, idx) => {
        const oldDay = editOldDays[idx];
        if (!oldDay) return genDay;
        const updated = { ...oldDay };
        for (const dateKey of ['date', 'dateStr', 'weekday', 'dayOfWeek', 'dayNumber', 'day', 'dayIndex']) {
          if (dateKey in genDay) {
            updated[dateKey] = genDay[dateKey];
          }
        }
        return updated;
      });
    }

    const nextExchangeRates = { ...(project.exchangeRates || {}) };
    const chosenCode = editProjForm.defaultCurrency;
    if (nextExchangeRates[chosenCode] === undefined && CURRENCY_META[chosenCode]) {
      nextExchangeRates[chosenCode] = CURRENCY_META[chosenCode].defaultRate ?? 1;
    }

    const updates = {
      title: editProjForm.title.trim(),
      description: editProjForm.description.trim() || '一起討論行程、記帳與分享旅遊靈感！',
      startDate: editProjForm.startDate,
      endDate: editProjForm.endDate,
      defaultCurrency: chosenCode,
      exchangeRates: nextExchangeRates,
      coverGradient: editProjForm.coverGradient,
      coverEmoji: editProjForm.coverEmoji,
      ...(datesChanged ? { itinerary: nextItinerary } : {})
    };

    setIsSavingEditProj(true);
    try {
      await updateDoc(doc(db, 'projects', projectDocId), updates);
      triggerToast('專案基本資料已更新！', 'success');
      setShowEditProjModal(false);
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    } finally {
      setIsSavingEditProj(false);
    }
  };

  const handleDeleteProject = (proj) => {
    if (!db || !proj?.id) return;
    setConfirmState({
      title: '刪除旅遊專案',
      message: `確定要永久刪除「${proj.title}」嗎？刪除後大家將無法再透過連結或書架開啟此手帳。`,
      confirmLabel: '確定刪除',
      danger: true,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'projects', proj.id));
          if (activeProjectId === proj.id) {
            handleBackToDashboard();
          }
          setConfirmState(null);
          triggerToast('已刪除專案');
        } catch (err) {
          console.error('刪除專案失敗：', err);
          setConfirmState(null);
          triggerToast(mapFirebaseError(err), 'error');
        }
      }
    });
  };

  // ==========================================================================
  // 白名單管理與上鎖發佈
  // ==========================================================================
  const [inviteEmailInput, setInviteEmailInput] = useState('');
  const [inviteNameInput, setInviteNameInput] = useState('');

  const handleAddEditor = async (e) => {
    e.preventDefault();
    if (!project || !isAdmin) return;
    const email = inviteEmailInput.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      triggerToast('請輸入正確的 Gmail 地址', 'error');
      return;
    }
    if (email === project.adminEmail.toLowerCase()) {
      triggerToast('管理員已具備最高權限，無需重複新增', 'error');
      return;
    }
    if (project.allowedEditors.some((ed) => ed.email.toLowerCase() === email)) {
      triggerToast('此 Gmail 已在編輯者白名單中', 'error');
      return;
    }
    const name = inviteNameInput.trim() || email.split('@')[0];
    const avatarPool = ['🎒', '🧋', '📷', '🍜', '🧭', '🎨'];
    const avatar = avatarPool[project.allowedEditors.length % avatarPool.length];

    const nextEditors = [...project.allowedEditors, { name, email, avatar }];
    const nextEmails = Array.from(new Set(nextEditors.map((ed) => ed.email.toLowerCase())));
    const nextMembers = project.members.some((m) => m.email?.toLowerCase() === email)
      ? project.members
      : [...project.members, { name, email, avatar }];

    await updateActiveProject((prev) => ({
      ...prev,
      allowedEditors: nextEditors,
      allowedEditorEmails: nextEmails,
      members: nextMembers
    }));
    setInviteEmailInput('');
    setInviteNameInput('');
    triggerToast(`已將 ${email} 加入編輯者白名單！`);
  };

  const hasMemberExpenseRecords = (proj, memberName, conservativeFallback = false) => {
    const expenses = [
      ...(Array.isArray(proj?.expenses) ? proj.expenses : []),
      ...(Array.isArray(proj?.receipts) ? proj.receipts : []),
      ...(Array.isArray(proj?.bills) ? proj.bills : [])
    ];
    const target = String(memberName || '').trim();
    if (!target) return false;

    const payerKeys = ['paidBy', 'payer', 'paidByName', 'payerName'];
    const splitArrayKeys = [
      'splitBetween',
      'splitWith',
      'participants',
      'members',
      'splitMembers',
      'debtors',
      'beneficiaries',
      'splitUsers',
      'splits'
    ];
    const splitMapKeys = ['shares', 'splits', 'customSplits', 'splitAmounts'];

    return expenses.some((exp) => {
      if (!exp || typeof exp !== 'object') return false;

      for (const key of payerKeys) {
        const val = exp[key];
        if (typeof val === 'string' && val.trim() === target) return true;
        if (val && typeof val === 'object' && String(val.name || '').trim() === target) return true;
      }

      if (
        conservativeFallback &&
        (exp.splitMode === 'all' || exp.splitType === 'all' || exp.splitBetween === 'all' || exp.splitWith === 'all')
      ) {
        return true;
      }

      let foundSplitField = false;
      for (const key of splitArrayKeys) {
        const arr = exp[key];
        if (Array.isArray(arr)) {
          foundSplitField = true;
          if (conservativeFallback && arr.some((item) => item === 'all' || item === 'ALL')) {
            return true;
          }
          if (
            arr.some((item) => {
              if (typeof item === 'string') return item.trim() === target;
              if (item && typeof item === 'object') return String(item.name || '').trim() === target;
              return false;
            })
          ) {
            return true;
          }
        }
      }

      for (const key of splitMapKeys) {
        const obj = exp[key];
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          foundSplitField = true;
          if (Object.prototype.hasOwnProperty.call(obj, target) && Number(obj[target]) > 0) {
            return true;
          }
        }
      }

      if (conservativeFallback && !foundSplitField) return true;
      return false;
    });
  };

  const handleRemoveEditor = async (email) => {
    if (!project || !isAdmin) return;
    const target = email.toLowerCase();
    const ownerMail = (project.ownerEmail || '').toLowerCase();
    const nextEditors = (project.allowedEditors || []).filter((ed) => ed.email.toLowerCase() !== target);
    const nextEmails = nextEditors.map((ed) => ed.email.toLowerCase());

    const matchedMember = (project.members || []).find(
      (m) => (m.email || '').toLowerCase() === target
    );
    const hasRecords = matchedMember
      ? hasMemberExpenseRecords(project, matchedMember.name, true)
      : false;
    const shouldAlsoRemoveMember =
      Boolean(matchedMember) &&
      !hasRecords &&
      (!ownerMail || target !== ownerMail) &&
      (project.members || []).length > 1;

    await updateActiveProject((prev) => {
      const prevMembers = Array.isArray(prev.members) ? prev.members : [];
      const nextMembers = shouldAlsoRemoveMember
        ? prevMembers.filter((m) => (m.email || '').toLowerCase() !== target)
        : prevMembers;
      return {
        ...prev,
        allowedEditors: nextEditors,
        allowedEditorEmails: nextEmails,
        members: nextMembers
      };
    });

    if (shouldAlsoRemoveMember) {
      triggerToast(`已移除編輯權限，因無分帳紀錄，已同步將「${matchedMember.name}」移出旅伴名單`);
    } else if (matchedMember && hasRecords) {
      triggerToast(`已移除編輯權限（為避免影響帳目，暫保留「${matchedMember.name}」於旅伴名單）`);
    } else {
      triggerToast('已移除編輯權限，對方將無法再看到此專案');
    }
  };

  const handleTogglePublish = async () => {
    if (!project || !isAdmin) return;
    const nextStatus = project.status === 'published' ? 'planning' : 'published';
    await updateActiveProject((prev) => ({
      ...prev,
      status: nextStatus,
      shareToken: prev.shareToken || prev.id
    }));
    triggerToast(
      nextStatus === 'published'
        ? '已上鎖並發佈！現在可分享免登入連結給檢視者。'
        : '已緊急解鎖！編輯者可重新修改行程與討論牆。'
    );
  };

  // ==========================================================================
  // 討論牆功能（Firestore 子集合 posts）
  // ==========================================================================
  const [selectedPostCategory, setSelectedPostCategory] = useState('全部');
  const [newPost, setNewPost] = useState({ category: '景點', title: '', content: '', link: '' });
  const [editingPostId, setEditingPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  const [promotePostTarget, setPromotePostTarget] = useState(null);
  const [promoteDay, setPromoteDay] = useState(1);
  const [promoteTime, setPromoteTime] = useState('12:00');
  const [promoteTransportTime, setPromoteTransportTime] = useState('');

  const isPostAuthor = (post) => {
    if (!userEmail || !post) return false;
    if (post.authorEmail) return userEmail === post.authorEmail.toLowerCase();
    return currentUser.name === post.authorName;
  };

  const filteredPosts = useMemo(() => {
    if (!project) return [];
    if (selectedPostCategory === '全部') return project.posts;
    return project.posts.filter((p) => p.category === selectedPostCategory);
  }, [project, selectedPostCategory]);

  const handleOpenNewPostModal = () => {
    setEditingPostId(null);
    setNewPost({ category: '景點', title: '', content: '', link: '' });
    setShowPostModal(true);
  };

  const handleOpenEditPostModal = (post) => {
    if (!isPostAuthor(post)) {
      triggerToast('只有張貼者本人可以編輯這則卡片！', 'error');
      return;
    }
    setEditingPostId(post.id);
    setNewPost({
      category: post.category,
      title: post.title,
      content: post.content || '',
      link: post.link || ''
    });
    setShowPostModal(true);
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!db || !activeProjectId || !newPost.title.trim() || !userEmail) return;

    try {
      if (editingPostId) {
        const targetPost = project.posts.find((p) => p.id === editingPostId);
        if (!targetPost || !isPostAuthor(targetPost)) {
          triggerToast('權限不足：只有張貼者本人可以編輯此卡片', 'error');
          setEditingPostId(null);
          setShowPostModal(false);
          return;
        }
        await updateDoc(doc(db, 'projects', activeProjectId, 'posts', editingPostId), {
          category: newPost.category,
          title: newPost.title.trim(),
          content: newPost.content.trim(),
          link: newPost.link.trim(),
          isEdited: true
        });
        setEditingPostId(null);
        setNewPost({ category: '景點', title: '', content: '', link: '' });
        setShowPostModal(false);
        triggerToast('已更新你的討論牆卡片！');
        return;
      }

      await addDoc(collection(db, 'projects', activeProjectId, 'posts'), {
        category: newPost.category,
        title: newPost.title.trim(),
        content: newPost.content.trim(),
        link: newPost.link.trim(),
        authorName: currentUser.name,
        authorEmail: userEmail,
        authorAvatar: currentUser.avatar,
        createdAt: formatTimestampLabel(),
        createdAtMs: Date.now(),
        likes: [],
        comments: [],
        promoted: false
      });
      setNewPost({ category: '景點', title: '', content: '', link: '' });
      setShowPostModal(false);
      triggerToast('已成功張貼到討論牆！');
    } catch (err) {
      console.error('儲存貼文失敗：', err);
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  const handleDeletePost = (post) => {
    if (!db || !activeProjectId || (!isPostAuthor(post) && !isAdmin)) return;
    setConfirmState({
      title: '刪除討論卡片',
      message: `確定要刪除「${post.title}」嗎？相關留言也會一併移除。`,
      confirmLabel: '刪除',
      danger: true,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'projects', activeProjectId, 'posts', post.id));
          setConfirmState(null);
          triggerToast('已刪除討論卡片');
        } catch (err) {
          setConfirmState(null);
          triggerToast(mapFirebaseError(err), 'error');
        }
      }
    });
  };

  const handleToggleLike = async (postId) => {
    if (!db || !activeProjectId || !isEditorOrAdmin) {
      triggerToast('請先以編輯者或管理員身分登入才能按讚喔', 'error');
      return;
    }
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const prevLikes = target.likes || [];
    const hasLiked = prevLikes.includes(userEmail);
    const nextLikes = hasLiked ? prevLikes.filter((e) => e !== userEmail) : [...prevLikes, userEmail];
    try {
      await updateDoc(doc(db, 'projects', activeProjectId, 'posts', postId), { likes: nextLikes });
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    const text = (commentInputs[postId] || '').trim();
    if (!text || !db || !activeProjectId) return;
    if (!isEditorOrAdmin) {
      triggerToast('請先以編輯者或管理員身分登入才能留言', 'error');
      return;
    }
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const comment = {
      id: `c-${Date.now()}`,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      text,
      createdAt: formatTimestampLabel()
    };
    try {
      await updateDoc(doc(db, 'projects', activeProjectId, 'posts', postId), {
        comments: [...(target.comments || []), comment]
      });
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  const handleClickPromotePost = (post) => {
    if (!post) return;
    const itineraryDays = Array.isArray(project?.itinerary) ? project.itinerary : [];
    const existingEntries = itineraryDays.flatMap((d) =>
      (Array.isArray(d.items) ? d.items : [])
        .filter((it) => it.sourcePostId === post.id)
        .map((it) => ({ day: d.day, time: it.time || '' }))
    );

    const openPromoteModal = (defaultDay) => {
      setPromotePostTarget(post);
      setPromoteDay(defaultDay);
      setPromoteTime('12:00');
      setPromoteTransportTime('');
    };

    if (existingEntries.length > 0 || post.promoted) {
      const usedDays = new Set(existingEntries.map((e) => e.day));
      const nextFreeDay = itineraryDays.find((d) => !usedDays.has(d.day));
      const suggestedDay = nextFreeDay ? nextFreeDay.day : selectedDay;

      const whereText = existingEntries
        .map((e) => `Day ${e.day}${e.time ? `（${e.time}）` : ''}`)
        .join('、');
      const nextHint =
        nextFreeDay && existingEntries.length > 0
          ? `（按「再加入一次」會先幫你預設到 Day ${suggestedDay}）`
          : '';

      const message =
        existingEntries.length > 0
          ? `這張便利貼已經排進 ${whereText} 囉！要再加入一次或改排其他天嗎？${nextHint}若只是想修改或移動原本那筆，請到「確定行程」分頁點編輯。`
          : '這張便利貼先前已標記為「已加入行程」囉！要再加入一次或改排其他天嗎？若只是想修改原本那筆，請到「確定行程」分頁點編輯。';

      setConfirmState({
        title: '提醒：這張便利貼已加入過行程',
        message,
        confirmLabel: '再加入一次',
        danger: false,
        onConfirm: () => {
          setConfirmState(null);
          openPromoteModal(suggestedDay);
        }
      });
      return;
    }

    openPromoteModal(selectedDay);
  };
  
  const handleConfirmPromoteToItinerary = async () => {
    if (!promotePostTarget || !project || !db || !activeProjectId) return;
    const newItem = {
      id: `it-${Date.now()}`,
      sourcePostId: promotePostTarget.id,
      time: promoteTime || '12:00',
      title: promotePostTarget.title,
      category: promotePostTarget.category,
      transportTime: promoteTransportTime.trim(),
      cost: 0,
      currency: project.defaultCurrency || 'JPY',
      mapUrl: promotePostTarget.link || '',
      notes: promotePostTarget.content || '',
      photoUrl: ''
    };
    const nextItinerary = project.itinerary.map((d) => {
      if (d.day !== Number(promoteDay)) return d;
      return { ...d, items: [...d.items, newItem].sort((a, b) => a.time.localeCompare(b.time)) };
    });

    try {
      await updateActiveProject((prev) => ({ ...prev, itinerary: nextItinerary }));
      await updateDoc(doc(db, 'projects', activeProjectId, 'posts', promotePostTarget.id), {
        promoted: true
      });
      setSelectedDay(Number(promoteDay));
      setPromotePostTarget(null);
      setPromoteTransportTime('');
      triggerToast(`已將「${promotePostTarget.title}」加入 Day ${promoteDay} 行程！`);
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  // ==========================================================================
  // 聊天室功能（Firestore 子集合 messages：永久保留）
  // ==========================================================================
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (activeTab === 'chat' && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeTab, project?.messages?.length]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || !project || !db || !activeProjectId || !isEditorOrAdmin) return;
    try {
      await addDoc(collection(db, 'projects', activeProjectId, 'messages'), {
        authorName: currentUser.name,
        authorEmail: userEmail,
        authorAvatar: currentUser.avatar,
        roleLabel: isAdmin ? '管理員' : '編輯者',
        text,
        createdAt: formatTimestampLabel(),
        createdAtMs: Date.now()
      });
      setChatInput('');
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  // ==========================================================================
  // 確定行程功能（Cloudinary 圖片上傳）
  // ==========================================================================
  const [selectedDay, setSelectedDay] = useState(1);
  const [pinnedExpanded, setPinnedExpanded] = useState(false);
  const [pinnedForm, setPinnedForm] = useState({
    flightOut: '',
    flightIn: '',
    hotelName: '',
    hotelAddress: '',
    hotelPhone: '',
    emergencyContact: '',
    insuranceNo: ''
  });
  const [targetItineraryDay, setTargetItineraryDay] = useState(1);
  const [editingItinerary, setEditingItinerary] = useState(null);
  const [newItineraryItem, setNewItineraryItem] = useState({
    time: '10:00',
    title: '',
    category: '景點',
    transportTime: '',
    cost: '',
    currency: 'JPY',
    mapUrl: '',
    notes: '',
    photoUrl: ''
  });
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);

  const currentDayObj = useMemo(() => {
    if (!project) return null;
    return project.itinerary.find((d) => d.day === selectedDay) || project.itinerary[0] || null;
  }, [project, selectedDay]);

  const handleOpenPinnedModal = () => {
    if (!project) return;
    setPinnedForm({
      flightOut: project.pinnedInfo?.flightOut || '',
      flightIn: project.pinnedInfo?.flightIn || '',
      hotelName: project.pinnedInfo?.hotelName || '',
      hotelAddress: project.pinnedInfo?.hotelAddress || '',
      hotelPhone: project.pinnedInfo?.hotelPhone || '',
      emergencyContact: project.pinnedInfo?.emergencyContact || '',
      insuranceNo: project.pinnedInfo?.insuranceNo || ''
    });
    setShowPinnedModal(true);
  };

  const handleSavePinnedInfo = async (e) => {
    e.preventDefault();
    await updateActiveProject((prev) => ({ ...prev, pinnedInfo: { ...pinnedForm } }));
    setShowPinnedModal(false);
    triggerToast('已更新重要資訊置頂區！');
  };

  const handleOpenItineraryModal = () => {
    if (!project) return;
    setEditingItinerary(null);
    setTargetItineraryDay(selectedDay);
    setNewItineraryItem({
      time: '10:00',
      title: '',
      category: '景點',
      transportTime: '',
      cost: '',
      currency: project.defaultCurrency || 'JPY',
      mapUrl: '',
      notes: '',
      photoUrl: ''
    });
    setShowItineraryModal(true);
  };

  const handleOpenEditItineraryModal = (dayNum, item) => {
    setEditingItinerary({ day: dayNum, itemId: item.id });
    setTargetItineraryDay(dayNum);
    setNewItineraryItem({
      time: item.time || '10:00',
      title: item.title || '',
      category: item.category || '景點',
      transportTime: item.transportTime === '待補充交通時間' ? '' : item.transportTime || '',
      cost: item.cost > 0 ? String(item.cost) : '',
      currency: item.currency || project?.defaultCurrency || 'JPY',
      mapUrl: item.mapUrl || '',
      notes: item.notes || '',
      photoUrl: item.photoUrl || ''
    });
    setShowItineraryModal(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      triggerToast('請選擇圖片檔案 (JPG / PNG / WebP)', 'error');
      e.target.value = '';
      return;
    }
    if (!IS_CLOUDINARY_CONFIGURED) {
      triggerToast('尚未設定 Cloudinary 環境變數，暫時無法上傳雲端照片', 'error');
      e.target.value = '';
      return;
    }
    setIsCompressingPhoto(true);
    try {
      const { url, bytes } = await compressAndUploadToCloudinary(file);
      const approxKB = Math.round((bytes || 0) / 1024);
      setNewItineraryItem((prev) => ({ ...prev, photoUrl: url }));
      triggerToast(`照片已上傳雲端（約 ${approxKB} KB）！`);
    } catch (err) {
      console.error('上傳圖片失敗：', err);
      triggerToast(err?.message || '圖片上傳失敗，請換一張照片試試', 'error');
    } finally {
      setIsCompressingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveItineraryItem = async (e) => {
    e.preventDefault();
    if (!newItineraryItem.title.trim() || !project) return;
    const chosenDay = Number(targetItineraryDay) || selectedDay;
    const targetDayInfo = project.itinerary.find((d) => d.day === chosenDay);

    if (editingItinerary) {
      const updatedItem = {
        id: editingItinerary.itemId,
        ...newItineraryItem,
        title: newItineraryItem.title.trim(),
        transportTime: newItineraryItem.transportTime.trim(),
        cost: Number(newItineraryItem.cost) || 0
      };
      const nextItinerary = project.itinerary.map((d) => {
        const withoutOld =
          d.day === editingItinerary.day
            ? d.items.filter((it) => it.id !== editingItinerary.itemId)
            : d.items;
        if (d.day === chosenDay) {
          return { ...d, items: [...withoutOld, updatedItem].sort((a, b) => a.time.localeCompare(b.time)) };
        }
        return d.day === editingItinerary.day ? { ...d, items: withoutOld } : d;
      });
      await updateActiveProject((prev) => ({ ...prev, itinerary: nextItinerary }));
      setSelectedDay(chosenDay);
      setEditingItinerary(null);
      setShowItineraryModal(false);
      triggerToast(`已更新 Day ${chosenDay}${targetDayInfo ? ` (${targetDayInfo.date})` : ''} 行程！`);
      return;
    }

    const item = {
      id: `it-${Date.now()}`,
      ...newItineraryItem,
      title: newItineraryItem.title.trim(),
      transportTime: newItineraryItem.transportTime.trim(),
      cost: Number(newItineraryItem.cost) || 0
    };
    const nextItinerary = project.itinerary.map((d) => {
      if (d.day !== chosenDay) return d;
      return { ...d, items: [...d.items, item].sort((a, b) => a.time.localeCompare(b.time)) };
    });
    await updateActiveProject((prev) => ({ ...prev, itinerary: nextItinerary }));
    setSelectedDay(chosenDay);
    setShowItineraryModal(false);
    triggerToast(`已新增至 Day ${chosenDay}${targetDayInfo ? ` (${targetDayInfo.date})` : ''} 行程！`);
  };

  const handleDeleteItineraryItem = (dayNum, itemId) => {
    const targetDay = (project?.itinerary || []).find((d) => d.day === dayNum);
    const targetItem = targetDay?.items?.find((it) => it.id === itemId);
    const sourcePostId = targetItem?.sourcePostId || '';

    setConfirmState({
      title: '刪除行程項目',
      message: '確定要從行程表移除這個項目嗎？',
      confirmLabel: '移除',
      danger: true,
      onConfirm: async () => {
        const nextItinerary = project.itinerary.map((d) =>
          d.day === dayNum ? { ...d, items: d.items.filter((it) => it.id !== itemId) } : d
        );
        await updateActiveProject((prev) => ({ ...prev, itinerary: nextItinerary }));

        let clearedPostBadge = false;
        if (sourcePostId && db && activeProjectId) {
          const stillUsedElsewhere = nextItinerary.some((d) =>
            (d.items || []).some((it) => it.sourcePostId === sourcePostId)
          );
          if (!stillUsedElsewhere) {
            try {
              await updateDoc(doc(db, 'projects', activeProjectId, 'posts', sourcePostId), {
                promoted: false
              });
              clearedPostBadge = true;
            } catch (err) {
              console.warn('同步清除便利貼「已加入行程」標記略過：', err);
            }
          }
        }

        setConfirmState(null);
        triggerToast(
          clearedPostBadge
            ? '已移除該行程項目，並同步取消討論牆「已加入行程」標記'
            : '已移除該行程項目'
        );
      }
    });
  };

  // ==========================================================================
  // 記帳與分帳功能（Firestore 子集合 expenses）
  // ==========================================================================
  const [expenseStageFilter, setExpenseStageFilter] = useState('all');
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [newMemberName, setNewMemberName] = useState('');
  const [expenseForm, setExpenseForm] = useState({
    stage: 'prepaid',
    title: '',
    category: '餐食',
    amount: '',
    currency: 'JPY',
    paidBy: '',
    splitMode: 'equal',
    participants: [],
    customSplits: {},
    date: '',
    notes: ''
  });

  const settlement = useMemo(() => {
    if (!project) return { totalTWD: 0, balances: {}, paidTotals: {}, shareTotals: {}, transfers: [] };
    return calculateSettlement(project.expenses, project.members, project.exchangeRates || {});
  }, [project]);

  const filteredExpenses = useMemo(() => {
    if (!project) return [];
    if (expenseStageFilter === 'all') return project.expenses;
    return project.expenses.filter((ex) => ex.stage === expenseStageFilter);
  }, [project, expenseStageFilter]);

  const handleOpenExpenseModal = (expenseToEdit = null) => {
    if (!project) return;
    if (expenseToEdit) {
      setEditingExpenseId(expenseToEdit.id);
      setExpenseForm({
        stage: expenseToEdit.stage || 'prepaid',
        title: expenseToEdit.title,
        category: expenseToEdit.category,
        amount: String(expenseToEdit.amount),
        currency: expenseToEdit.currency,
        paidBy: expenseToEdit.paidBy,
        splitMode: expenseToEdit.splitMode || 'equal',
        participants: expenseToEdit.participants || project.members.map((m) => m.name),
        customSplits: expenseToEdit.customSplits || {},
        date: expenseToEdit.date || new Date().toISOString().slice(0, 10),
        notes: expenseToEdit.notes || ''
      });
    } else {
      setEditingExpenseId(null);
      setExpenseForm({
        stage: project.status === 'published' ? 'trip' : 'prepaid',
        title: '',
        category: project.status === 'published' ? '餐食' : '住宿',
        amount: '',
        currency: project.defaultCurrency || 'JPY',
        paidBy: project.members.some((m) => m.name === currentUser.name)
          ? currentUser.name
          : project.members[0]?.name || currentUser.name,
        splitMode: 'equal',
        participants: project.members.map((m) => m.name),
        customSplits: {},
        date: new Date().toISOString().slice(0, 10),
        notes: ''
      });
    }
    setShowExpenseModal(true);
  };

  const handleToggleParticipant = (memberName) => {
    setExpenseForm((prev) => {
      const exists = prev.participants.includes(memberName);
      if (exists && prev.participants.length === 1) {
        triggerToast('至少需要選擇一位分攤成員', 'error');
        return prev;
      }
      return {
        ...prev,
        participants: exists
          ? prev.participants.filter((n) => n !== memberName)
          : [...prev.participants, memberName]
      };
    });
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (!project || !db || !activeProjectId) return;
    const numericAmount = Number(expenseForm.amount);
    if (!expenseForm.title.trim() || !numericAmount || numericAmount <= 0) {
      triggerToast('請填寫項目名稱與大於 0 的金額', 'error');
      return;
    }

    if (expenseForm.splitMode === 'custom') {
      const customSum = Object.values(expenseForm.customSplits).reduce(
        (acc, v) => acc + (Number(v) || 0),
        0
      );
      if (Math.abs(customSum - numericAmount) > 1) {
        triggerToast(`自訂分攤加總 (${customSum}) 需等於總金額 (${numericAmount})`, 'error');
        return;
      }
    }

    const record = {
      stage: expenseForm.stage,
      title: expenseForm.title.trim(),
      category: expenseForm.category,
      amount: numericAmount,
      currency: expenseForm.currency,
      paidBy: expenseForm.paidBy,
      splitMode: expenseForm.splitMode,
      participants: expenseForm.participants,
      customSplits: expenseForm.customSplits,
      date: expenseForm.date,
      notes: expenseForm.notes.trim()
    };

    try {
      if (editingExpenseId) {
        await updateDoc(doc(db, 'projects', activeProjectId, 'expenses', editingExpenseId), record);
      } else {
        await addDoc(collection(db, 'projects', activeProjectId, 'expenses'), {
          ...record,
          createdAtMs: Date.now()
        });
      }
      setShowExpenseModal(false);
      setEditingExpenseId(null);
      triggerToast(editingExpenseId ? '已更新帳目！' : '已新增一筆帳目並重新計算分帳！');
    } catch (err) {
      triggerToast(mapFirebaseError(err), 'error');
    }
  };

  const handleDeleteExpense = (expenseId) => {
    if (!db || !activeProjectId) return;
    setConfirmState({
      title: '刪除帳目',
      message: '確定要刪除這筆花費紀錄嗎？結算金額會自動重新計算。',
      confirmLabel: '刪除',
      danger: true,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'projects', activeProjectId, 'expenses', expenseId));
          setConfirmState(null);
          triggerToast('已刪除帳目');
        } catch (err) {
          setConfirmState(null);
          triggerToast(mapFirebaseError(err), 'error');
        }
      }
    });
  };

  const handleUpdateRate = async (currency, val) => {
    if (!isAdmin) return;
    const parsed = Number(val);
    if (isNaN(parsed) || parsed <= 0) return;
    await updateActiveProject((prev) => ({
      ...prev,
      exchangeRates: { ...(prev.exchangeRates || {}), [currency]: parsed }
    }));
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const trimmed = newMemberName.trim();
    if (!trimmed || !project) return;
    if (project.members.some((m) => m.name === trimmed)) {
      triggerToast('旅伴名單中已有相同名字', 'error');
      return;
    }
    const avatars = ['🦊', '🐼', '🐸', '🦁', '🐰', '🐧'];
    const avatar = avatars[project.members.length % avatars.length];
    await updateActiveProject((prev) => ({
      ...prev,
      members: [...prev.members, { name: trimmed, email: '', avatar }]
    }));
    setNewMemberName('');
    triggerToast(`已將「${trimmed}」加入分帳旅伴名單！`);
    };
    const handleRemoveMember = async (memberName, hasTotals = false) => {
      if (!project || !isAdmin) return;
      if ((project.members || []).length <= 1) {
        triggerToast('至少需要保留 1 位分帳旅伴', 'error');
        return;
      }
      if (hasTotals || hasMemberExpenseRecords(project, memberName, false)) {
        triggerToast(`「${memberName}」目前尚有分帳紀錄，請先刪除或修改相關帳目後再移除`, 'error');
        return;
      }
      if (!window.confirm(`確定要將「${memberName}」從分帳旅伴名單移除嗎？`)) return;

      await updateActiveProject((prev) => ({
        ...prev,
        members: (prev.members || []).filter((m) => m.name !== memberName)
      }));
      triggerToast(`已將「${memberName}」移出分帳旅伴名單`);
  };
  // ==========================================================================
  // UI 子區塊：頂部互動預覽身分切換列（濃縮可可手繪布條）
  // ==========================================================================
  const renderRoleSwitcherBar = () => {
    if (isGuestMode || isViewerPreview || !currentUser.email) return null;
    return (
      <div className="bg-[#433730] text-[#FBF4E6] text-xs py-2 px-3 sm:px-4 border-b-2 border-dashed border-[#6F5C50]">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#82CEC0] text-[#433730] font-bold border border-[#433730] shadow-[1px_1px_0_#29201B]">
              <Sparkles className="w-3 h-3" /> 雲端即時同步版
            </span>
            <span className="text-[#E9DFCE] hidden sm:inline">
              已登入：{currentUser.email}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#57483F] hover:bg-[#66554B] text-[#F1E6D6] border border-[#6D5B50] font-bold cursor-pointer"
          >
            <LogOut className="w-3 h-3" /> 登出
          </button>
        </div>
      </div>
    );
  };


  // ==========================================================================
  // 頁面 1：多旅遊專案總覽大廳（Trick or TRIP 糖果手帳書架）
  // ==========================================================================
  const renderDashboard = () => (
    <div className="min-h-screen tot-paper-bg pb-16 overflow-x-clip">
      {currentUser.email && !isViewerPreview && (
         <div className="sticky top-0 z-40">{renderRoleSwitcherBar()}</div>
      )}

      <header className="bg-[#FFFEFA]/92 backdrop-blur-sm border-b-2 border-[#433730] relative overflow-hidden">
        {/* 角落輕盈蠟筆小裝飾 */}
        <div className="pointer-events-none hidden sm:block absolute right-8 top-2 opacity-60 tot-float">
          <CrayonStarIcon className="w-5 h-5" color="#F6C453" />
        </div>
        <div className="pointer-events-none hidden md:block absolute left-[46%] bottom-2 opacity-50">
          <CrayonStarIcon className="w-3.5 h-3.5" color="#E7DEF6" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
         <div className="flex items-center gap-3 sm:gap-4 min-w-0">
           <img
             src={`${import.meta.env.BASE_URL}logo-header.png`}
             alt="Trick or TRIP"
             className="h-14 sm:h-16 w-auto max-w-[140px] sm:max-w-[180px] object-contain shrink-0"
           />
           <div className="min-w-0 flex flex-col items-center gap-1.5">
             <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-0.5 rounded-full bg-[#EFEAF9] text-[#53427E] text-[11px] sm:text-xs font-bold border-2 border-[#8D7BB8] whitespace-nowrap">
               <svg
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 strokeWidth="2.2"
                 strokeLinecap="round"
                 strokeLinejoin="round"
                 className="w-3.5 h-3.5 shrink-0"
                 aria-hidden="true"
               >
                 <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
               </svg>
               不給糖就去旅行！
             </span>
             <p className="text-[11px] sm:text-xs font-bold text-[#6B5B50] leading-snug text-center">
               行程規劃・討論牆・聊天室・多幣別分帳
             </p>
            </div>
         </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {currentUser.email ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FBF4E6] border-2 border-[#433730] text-[#433730] text-sm font-bold shadow-[2px_2px_0_rgba(67,55,48,0.2)]">
                <span>{currentUser.avatar}</span>
                <span>{currentUser.name}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setLoginTargetProject(null);
                  setShowLoginModal(true);
                }}
                className="tot-btn tot-btn-cream inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-bold cursor-pointer"
              >
                <LogIn className="w-4 h-4" /> Google 登入
              </button>
            )}

            {currentUser.isAdmin && (
              <button
                type="button"
                onClick={handleOpenCreateProject}
                className="tot-btn tot-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-black cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" /> 建立新旅遊手帳
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* 身分便利貼提示 */}
        <div className="rounded-[22px] bg-[#FEF5DA] border-2 border-[#433730] shadow-[3px_3px_0_#433730] p-4 flex items-start gap-3 text-sm text-[#433730]">
          <div className="w-9 h-9 rounded-xl bg-[#F6C453] border-2 border-[#433730] flex items-center justify-center shrink-0 rotate-[-4deg]">
            <ShieldCheck className="w-5 h-5 text-[#433730]" />
          </div>
          <div className="space-y-0.5 pt-0.5">
            <p className="font-bold">
              {currentUser.isAdmin
                ? '歡迎回來，管理員！點進任何一本旅遊手帳後，可按「預覽檢視者」偷看親友打開連結的畫面喔。'
                : `哈囉 ${currentUser.name}（${currentUser.email}），這裡只會顯示你有編輯權限的旅遊手帳。`}
            </p>
            <p className="text-xs text-[#6F5F53]">
              {currentUser.isAdmin
                ? '把編輯者移出白名單後，對方的書架就會立刻收起該專案；免登入檢視者也看不到這個大廳。'
                : '每一本手帳都有各自獨立的討論牆、聊天室、確定行程與帳本，互不干擾！'}
            </p>
          </div>
        </div>

        {/* 旅遊手帳卡片網格 */}
        {visibleDashboardProjects.length === 0 ? (
          <div className="bg-[#FFFEFA] rounded-[28px] border-2 border-dashed border-[#B7A491] p-12 text-center space-y-3">
            <CrayonCandyDoodle className="w-16 h-16 mx-auto" />
            <h2 className="text-base font-black text-[#433730]">書架上還沒有獲邀的旅遊手帳</h2>
            <p className="text-xs text-[#7A6A5F] max-w-md mx-auto leading-relaxed">
              請聯絡管理員把你的 Google 信箱（
              <span className="tot-font-hand font-bold text-[#433730] bg-[#FEF5DA] px-1.5 py-0.5 rounded-md border border-[#E5C97B]">
                {currentUser.email}
              </span>
              ）加入專案白名單，新的旅遊冒險就會自動出現在這裡！
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleDashboardProjects.map((proj) => {
              const dur = calculateTripDuration(proj.startDate, proj.endDate);
              const projSettle = calculateSettlement(proj.expenses, proj.members, proj.exchangeRates || {});
              const coverGrad = resolveCoverGradient(proj.coverGradient);

              return (
                <div
                  key={proj.id}
                  onClick={() => handleEnterProject(proj)}
                  className="group tot-card tot-card-interactive overflow-hidden cursor-pointer flex flex-col"
                >
                  {/* 蠟筆淡彩手帳封面 */}
                  <div
                    style={coverGradientStyle(coverGrad)}
                    className={`h-36 bg-linear-to-br ${coverGrad} tot-cover-texture p-5 flex flex-col justify-between relative border-b-2 border-[#433730]`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-14 h-14 rounded-2xl bg-[#FFFEFA] border-2 border-[#433730] shadow-[2.5px_2.5px_0_#433730] flex items-center justify-center text-3xl rotate-[-3deg] group-hover:rotate-[3deg] transition-transform">
                        {proj.coverEmoji}
                      </div>

                      <div className="flex items-center gap-2">
                        <PostmarkStamp status={proj.status} />
                        {userEmail && proj.adminEmail?.toLowerCase() === userEmail && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProject(proj);
                            }}
                            className="p-2 rounded-full bg-[#FFFEFA]/90 hover:bg-[#FAD4D0] text-[#433730] hover:text-[#7F2622] border-2 border-[#433730] transition cursor-pointer shadow-[1.5px_1.5px_0_#433730]"
                            title="刪除手帳專案"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#FFFEFA]/92 border-2 border-[#433730] text-[#433730] text-xs font-bold shadow-[1.5px_1.5px_0_rgba(67,55,48,0.2)]">
                      <Calendar className="w-3.5 h-3.5 text-[#D47022]" />
                      <span className="tot-font-hand text-[13px]">
                        {proj.startDate} ~ {proj.endDate}（{dur.days} 天 {dur.nights} 夜）
                      </span>
                    </div>
                  </div>

                  {/* 手帳內頁資訊 */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-black text-[#433730] group-hover:text-[#C96318] transition">
                        {proj.title}
                      </h2>
                      <p className="text-sm text-[#746358] mt-1.5 line-clamp-2 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t-2 border-dashed border-[#D8C7B4] flex items-center justify-between gap-2 text-xs text-[#6B5A4E]">
                      <div className="flex items-center gap-3 flex-wrap font-bold">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#4EA898]" /> {proj.members.length} 位旅伴
                        </span>
                        <span className="inline-flex items-center gap-1 tot-highlight-mint text-[#2B6257]">
  <Wallet className="w-3.5 h-3.5" />
  <span className="tot-font-hand text-[14px]">預設 {proj.defaultCurrency || 'JPY'}</span>
</span>
                      </div>

                      <span className="inline-flex items-center gap-1 font-black text-[#433730] bg-[#FEF5DA] px-2.5 py-1 rounded-full border border-[#433730] group-hover:bg-[#F6C453] transition">
                        翻開手帳 <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 底部工具列 */}
        <div className="pt-6 border-t-2 border-dashed border-[#D5C4B1] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8A796C]">
         <p className="font-medium">所有行程、討論與帳目都已即時同步到 Firebase 雲端資料庫！</p>
        </div>
      </main>
    </div>
  );

  // ==========================================================================
  // 頁面 1.5：免登入檢視者專屬明信片入口（不洩漏管理者書架）
  // ==========================================================================
  const renderViewerLinkGate = () => (
  <div className="min-h-screen tot-paper-bg flex flex-col pb-16 overflow-x-clip">
  {currentUser.email && !isViewerPreview && (
    <div className="sticky top-0 z-40">{renderRoleSwitcherBar()}</div>
  )}

    <header className="bg-[#FFFEFA]/92 backdrop-blur-sm border-b-2 border-[#433730]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <TrickOrTripLogo size={40} />
          <div>
            <h1 className="tot-font-hand text-xl font-black text-[#433730] leading-none">
              Trick or TRIP
            </h1>
            <p className="text-[11px] font-bold text-[#357E71] mt-0.5">分享行程明信片・免登入檢視</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoginTargetProject(null);
            setShowLoginModal(true);
          }}
          className="tot-btn tot-btn-cream inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
        >
          <LogIn className="w-4 h-4" /> Google 登入
        </button>
      </div>
    </header>

    <main className="max-w-xl w-full mx-auto px-4 sm:px-6 pt-10 flex-1 space-y-6">
      <div className="tot-card p-6 sm:p-8 space-y-5 relative">
        <div className="tot-washi tot-washi-mint rotate-[-2deg] absolute -top-2.5 left-1/2 -translate-x-1/2" />
        <div className="text-center space-y-2 pt-1">
          <CrayonPlaneDoodle className="w-16 h-16 mx-auto tot-float" />
          <h2 className="text-xl font-black text-[#433730]">
            <span className="tot-highlight-mint">輸入旅遊分享連結</span>
          </h2>
          <p className="text-sm text-[#746358] leading-relaxed">
            免登入檢視者無法瀏覽管理員的所有手帳書架，請直接貼上朋友傳給你的專屬 `?trip=` 網址或權杖，打開單一「已發佈」行程！
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleOpenShareToken(viewerShareInput);
          }}
          className="space-y-3"
        >
          <input
            type="text"
            value={viewerShareInput}
            onChange={(e) => setViewerShareInput(e.target.value)}
            placeholder="貼上完整網址或權杖（如 tk-xxxx...）"
            className="tot-input w-full px-4 py-3 text-sm font-medium"
          />
          <button
            type="submit"
            className="tot-btn tot-btn-mint w-full py-3 rounded-2xl text-sm font-black cursor-pointer"
          >
            免登入打開這趟行程
          </button>
        </form>
      </div>
    </main>
    {/* 明信片入口頁右下角小豬卡車裝飾 */}
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 mt-auto pt-4 pb-4 flex justify-end pointer-events-none select-none">
      <img
        src={`${import.meta.env.BASE_URL}pig-truck.png`}
        alt=""
        className="h-14 sm:h-16 w-auto object-contain block opacity-90"
      />
    </div>
  </div>
);

  // ==========================================================================
  // 頁面 2：專案內部 — 討論牆、聊天室、確定行程、記帳分帳
  // ==========================================================================
  const renderProjectWorkspace = () => {
    if (!project) return null;
    const dur = calculateTripDuration(project.startDate, project.endDate);
    const navGridClass =
      visibleNavTabs.length === 2
        ? 'grid-cols-2'
        : visibleNavTabs.length === 3
        ? 'grid-cols-3'
        : 'grid-cols-4';

    return (
      <div
        className={`min-h-screen tot-paper-bg ${visibleNavTabs.length > 1 ? 'pb-0' : 'pb-14'} flex flex-col overflow-x-clip`}
      >
        {/* 合併單一 Sticky 頂部區塊，手機換行也不重疊 */}
        <div className="sticky top-0 z-30">
          {renderRoleSwitcherBar()}

          <header className="bg-[#FFFEFA]/95 backdrop-blur-sm border-b-2 border-[#433730]">
            {/* 管理員「檢視者畫面預覽」蜂蜜黃提示條 */}
            {isViewerPreview && (
              <div className="bg-[#F6C453] text-[#433730] border-b-2 border-[#433730] px-3 sm:px-6 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>
                    正在偷看「免登入檢視者」打開連結的真實畫面
                    {!isPublished && '（目前尚未發佈，已先行模擬發佈後的清爽模樣）'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleExitViewerPreview}
                  className="tot-btn tot-btn-cocoa inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> 退出預覽
                </button>
              </div>
            )}

            <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                {!isGuestMode && !isViewerPreview && (
                  <button
                    type="button"
                    onClick={handleBackToDashboard}
                    className="tot-btn tot-btn-cream p-2 rounded-xl shrink-0 cursor-pointer"
                    title="回到手帳書架"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}

                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FEF5DA] border-2 border-[#433730] flex items-center justify-center text-xl shrink-0 rotate-[-3deg] shadow-[1.5px_1.5px_0_#433730]">
                  {project.coverEmoji}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="text-sm sm:text-base font-black text-[#433730] truncate">{project.title}</h1>
                    {/* 只在編輯者／管理員模式顯示「已發佈／規劃中」標籤 */}
                    {isEditorOrAdmin && !isViewerPreview && (
                      <span
                        className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 border-2 ${
                          isPublished
                            ? 'bg-[#E1F4EE] text-[#286357] border-[#4EA898]'
                            : 'bg-[#FEF5DA] text-[#855B0A] border-[#E5B63A]'
                        }`}
                      >
                        {isPublished ? (
                          <>
                            <Lock className="w-3 h-3" /> 已發佈
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3" /> 規劃中
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <p className="tot-font-hand text-[11px] sm:text-xs text-[#7A6A5F] truncate">
                     {project.startDate} ~ {project.endDate}（{dur.days} 天 {dur.nights} 夜）
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {isAdmin && !isViewerPreview ? (
                  <>
                    {/* 第 1 項：補上函式後，會在這裡加入「編輯資料」按鈕 */}
                     <button
                      type="button"
                      onClick={openEditProjectModal}
                      className="tot-btn tot-btn-cream inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                      title="編輯專案基本資料"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0" aria-hidden="true">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                      <span className="hidden sm:inline">編輯資料</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterViewerPreview}
                      className="tot-btn tot-btn-yellow inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                      title="模擬免登入檢視者看到的畫面"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="hidden sm:inline">預覽檢視者</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAdminModal(true)}
                      className="tot-btn tot-btn-cocoa inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="hidden sm:inline">管理與發佈</span>
                    </button>
                  </>
                ) : isEditorOrAdmin && !isViewerPreview ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EFEAF9] text-[#53427E] text-xs font-bold border-2 border-[#8D7BB8]">
                    {currentUser.avatar} 編輯者
                  </span>
                ) : (
                  <>
                    <img
                     src={`${import.meta.env.BASE_URL}logo-header.png`}
                     alt="Trick or TRIP"
                     className="h-9 sm:h-11 w-auto max-w-[115px] sm:max-w-[155px] object-contain shrink-0"
                    />
                  </>
                )}
              </div>
            </div>

            {/* 狀態小便條：只在編輯者／管理員模式顯示 */}
            {isPublished && isEditorOrAdmin && !isViewerPreview && (
              <div className="bg-[#E4F5F1] border-t-2 border-dashed border-[#4EA898] px-4 py-1.5 text-center text-xs font-bold text-[#286357] flex items-center justify-center gap-2 flex-wrap">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#357E71]" />
                <span>
                  行程已蓋章發佈囉！你還是可以在「記帳分帳」繼續新增旅途現場的小收據～
                </span>
              </div>
            )}
          </header>
        </div>

        {/* 主內容切換區 */}
        <main className="max-w-5xl w-full mx-auto px-3 sm:px-6 pt-5 flex-1">
          {/* ---------------------------------------------------------------
              分頁 A：討論牆（貼滿紙膠帶的靈感剪貼簿）
          --------------------------------------------------------------- */}
          {activeTab === 'wall' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-bold text-[#7A6A5F] flex items-center gap-1.5 px-1">
                    <CrayonStarIcon className="w-3.5 h-3.5" color="#F6C453" /> 收集想去的小驚喜點子
                  </p>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {POST_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedPostCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border-2 transition cursor-pointer ${
                          selectedPostCategory === cat
                            ? 'bg-[#433730] text-[#FBF4E6] border-[#433730] shadow-[2px_2px_0_rgba(67,55,48,0.28)]'
                            : 'bg-[#FFFEFA] text-[#5C4C42] border-[#C9B5A0] hover:border-[#433730]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {canEditPlanning && (
                  <button
                    type="button"
                    onClick={handleOpenNewPostModal}
                    className="tot-btn tot-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-black shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> 張貼新點子
                  </button>
                )}
              </div>

              {filteredPosts.length === 0 ? (
                <div className="bg-[#FFFEFA] rounded-[26px] border-2 border-dashed border-[#B7A491] p-12 text-center space-y-2">
                  <CrayonCandyDoodle className="w-14 h-14 mx-auto" />
                  <p className="text-sm font-black text-[#433730]">這個分類還空空的喔~</p>
                  <p className="text-xs text-[#7A6A5F]">
                    {canEditPlanning ? '快點右上角「張貼新點子」，貼上第一個旅行靈感！' : '等待編輯者貼上靈感便利貼'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  {filteredPosts.map((post, idx) => {
                    const hasLiked = currentUser.email
                      ? post.likes.includes(currentUser.email.toLowerCase())
                      : false;
                    const tape = WASHI_TAPE_CLASSES[idx % WASHI_TAPE_CLASSES.length];

                    return (
                      <article
                        key={post.id}
                        className="tot-card p-5 pt-6 flex flex-col justify-between gap-4 relative"
                      >
                        {/* 頂部半透明斜貼紙膠帶 */}
                        <div
                          className={`tot-washi ${tape.cls} ${tape.tilt} absolute -top-2.5 left-1/2 -translate-x-1/2 pointer-events-none`}
                        />

                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold border-2 ${
                                CATEGORY_STYLES[post.category] || CATEGORY_STYLES['其他']
                              }`}
                            >
                              {post.category}
                            </span>
                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                              <span className="text-[11px] font-medium text-[#85756A]">
                                {post.authorAvatar} {post.authorName} · {post.createdAt}
                                {post.isEdited && (
                                  <span className="ml-1 text-[10px] font-bold text-[#7A63AE]">(已編輯)</span>
                                )}
                              </span>
                              {canEditPlanning && isPostAuthor(post) && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditPostModal(post)}
                                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] font-bold text-[#53427E] bg-[#EFEAF9] hover:bg-[#E1D6F3] border border-[#8D7BB8] transition cursor-pointer"
                                  title="編輯我的貼文"
                                >
                                  <Pencil className="w-3 h-3" /> 編輯
                                </button>
                              )}
                              {canEditPlanning && (isPostAuthor(post) || isAdmin) && (
                                <button
                                  type="button"
                                  onClick={() => handleDeletePost(post)}
                                  className="p-1 rounded-lg text-[#B5A291] hover:text-[#9E2A2B] hover:bg-[#FAD4D0] transition cursor-pointer"
                                  title="刪除貼文"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div>
                            <h3 className="text-base font-black text-[#433730]">{post.title}</h3>
                            {post.content && (
                              <p className="text-sm text-[#6B5B50] mt-1.5 leading-relaxed whitespace-pre-line">
                                {post.content}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {post.link && (
                              <a
                                href={post.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-[#2A5E7A] bg-[#E2F0FA] hover:bg-[#CEE6F7] border border-[#78A9C7] px-2.5 py-1 rounded-xl font-bold transition"
                              >
                                <MapPin className="w-3.5 h-3.5" /> 地圖／參考連結
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {post.promoted && (
                              <span className="inline-flex items-center gap-1 rotate-[-3deg] text-xs font-black text-[#286357] bg-[#E1F4EE] border-2 border-[#357E71] px-2.5 py-0.5 rounded-lg shadow-[1.5px_1.5px_0_rgba(53,126,113,0.28)]">
                                <CheckCircle2 className="w-3.5 h-3.5" /> 已加入行程
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 互動列：蠟筆愛心按讚與一鍵轉入行程 */}
                        <div className="space-y-3 pt-3 border-t-2 border-dashed border-[#DFD1C0]">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleLike(post.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                                  hasLiked
                                    ? 'bg-[#FDE2E6] text-[#B83B52] border-[#B83B52] shadow-[1.5px_1.5px_0_#B83B52]'
                                    : 'bg-[#FBF4E6] text-[#6B5B50] border-[#C9B5A0] hover:border-[#433730]'
                                }`}
                              >
                                <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-[#DF5B73]' : ''}`} />
                                <span className="tot-font-hand text-[13px]">{post.likes.length}</span>
                              </button>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7A6A5F] px-2">
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span className="tot-font-hand text-[13px]">{post.comments.length}</span>
                              </span>
                            </div>

                            {canEditPlanning && (
                              <button
                                type="button"
                                onClick={() => handleClickPromotePost(post)}
                                className="tot-btn tot-btn-yellow inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" /> 一鍵轉入行程
                              </button>
                            )}                          
                          </div>

                          {/* 卡片留言便利貼 */}
                          <div className="space-y-2">
                            {post.comments.map((c) => (
                              <div
                                key={c.id}
                                className="bg-[#FBF4E6] border border-dashed border-[#C9B5A0] rounded-xl px-3 py-2 text-xs text-[#54453B]"
                              >
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <span className="font-bold text-[#433730]">
                                    {c.authorAvatar} {c.authorName}
                                  </span>
                                  <span className="text-[10px] text-[#8F7E70]">{c.createdAt}</span>
                                </div>
                                <p>{c.text}</p>
                              </div>
                            ))}

                            {canEditPlanning && (
                              <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={commentInputs[post.id] || ''}
                                  onChange={(e) =>
                                    setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                                  }
                                  placeholder="寫張小紙條留言..."
                                  className="tot-input flex-1 px-3 py-1.5 text-xs"
                                />
                                <button
                                  type="submit"
                                  className="tot-btn tot-btn-mint p-2 rounded-xl cursor-pointer"
                                  title="送出留言"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------
              分頁 B：即時聊天室（手繪漫畫對話泡泡＋永久保留紀錄）
          --------------------------------------------------------------- */}
          {activeTab === 'chat' && (
            <div className="tot-card flex flex-col h-[calc(100vh-265px)] min-h-[420px] max-h-[680px] overflow-hidden">
              <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b-2 border-dashed border-[#C9B5A0] bg-[#FEF5DA]">
                <div className="min-w-0">
                  <h2 className="text-sm font-black text-[#433730] flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-[#D47022] shrink-0" /> 旅遊聊天小角落
                  </h2>
                  <p className="text-[11px] font-medium text-[#746358]">
                    所有小紙條都會永久留在這裡，隨時方便回頭翻查！
                  </p>
                </div>
              </div>

              {/* 點點筆記紙對話區 */}
              <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3.5 tot-dot-paper">
                {project.messages.map((msg) => {
                  const isMine =
                    currentUser.email &&
                    msg.authorEmail &&
                    msg.authorEmail.toLowerCase() === currentUser.email.toLowerCase();
                  const isSystem = msg.roleLabel === '系統';

                  if (isSystem) {
                    return (
                      <div key={msg.id} className="text-center py-1">
                        <span className="inline-block max-w-full px-3.5 py-1.5 rounded-full bg-[#EFEAF9] border border-dashed border-[#8D7BB8] text-[#53427E] text-[11px] font-bold break-words">
                          {msg.authorAvatar} {msg.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className={`flex items-end gap-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}>
                      {!isMine && (
                        <div className="w-9 h-9 rounded-full bg-[#FFFEFA] border-2 border-[#433730] flex items-center justify-center text-base shrink-0 shadow-[1.5px_1.5px_0_rgba(67,55,48,0.2)]">
                          {msg.authorAvatar}
                        </div>
                      )}
                      <div className={`max-w-[78%] min-w-0 space-y-1 ${isMine ? 'items-end flex flex-col' : ''}`}>
                        {!isMine && (
                          <div className="flex items-center gap-1.5 px-1">
                            <span className="text-xs font-black text-[#433730]">{msg.authorName}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#E7DEF6] text-[#53427E] border border-[#8D7BB8] rounded-full leading-none">
                              {msg.roleLabel}
                            </span>
                          </div>
                        )}
                        <div
                          className={`px-3.5 sm:px-4 py-2.5 text-sm leading-relaxed font-medium text-[#433730] break-words ${
                            isMine ? 'tot-bubble-mine' : 'tot-bubble-other'
                          }`}
                        >
                          {renderTextWithLinks(msg.text)}
                        </div>
                        <span className="tot-font-hand text-[11px] text-[#8F7E70] px-1">{msg.createdAt}</span>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* 輸入列 */}
              {isEditorOrAdmin ? (
                <form
                  onSubmit={handleSendMessage}
                  className="p-2.5 sm:p-4 border-t-2 border-[#433730] bg-[#FFFEFA] flex items-center gap-2 min-w-0"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="輸入訊息或貼上連結..."
                    className="tot-input flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-2.5 text-base sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="tot-btn tot-btn-primary inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-sm font-black cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>發送</span>
                  </button>
                </form>
              ) : (
                <div className="p-3.5 border-t-2 border-dashed border-[#C9B5A0] bg-[#FBF4E6] text-center text-xs font-bold text-[#7A6A5F]">
                  檢視者僅能查閱歷史對話，如需發言請使用編輯者帳號登入喔。
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------
              分頁 C：確定行程（登機證置頂卡・虛線小路時間軸・拍立得照片）
          --------------------------------------------------------------- */}
          {activeTab === 'itinerary' && (
            <div className="space-y-5">
              {/* 登機證 / 火車票券造型：重要資訊置頂區 */}
              <div className="tot-card relative overflow-hidden">
                <button
                  type="button"
                  onClick={() => setPinnedExpanded((prev) => !prev)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-2 bg-gradient-to-r from-[#EFEAF9] via-[#FEF5DA] to-[#E4F5F1] hover:brightness-[0.98] transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-left min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#FFFEFA] border-2 border-[#433730] flex items-center justify-center shrink-0 rotate-[-5deg]">
                      <Plane className="w-4 h-4 text-[#D47022]" />
                    </span>
                    <span className="text-sm font-black text-[#433730] shrink-0">登機證・重要資訊置頂</span>
                    <span className="hidden sm:inline text-xs font-medium text-[#6B5B50] truncate">
                      （航班・飯店地址複製・緊急電話・保險單號）
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {canEditPlanning && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenPinnedModal();
                        }}
                        className="tot-btn tot-btn-cream inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold"
                      >
                        <Pencil className="w-3 h-3" /> 編輯
                      </span>
                    )}
                    {pinnedExpanded ? (
                      <ChevronUp className="w-5 h-5 text-[#433730]" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#433730]" />
                    )}
                  </div>
                </button>

                {pinnedExpanded && (
                  <div className="relative border-t-2 border-dashed border-[#B7A491] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FFFEFA]">
                    {/* 票券撕線兩側半圓缺口 */}
                    <span className="w-5 h-5 rounded-full bg-[#FBF4E6] border-2 border-[#433730] absolute -top-2.5 -left-2.5 pointer-events-none" />
                    <span className="w-5 h-5 rounded-full bg-[#FBF4E6] border-2 border-[#433730] absolute -top-2.5 -right-2.5 pointer-events-none" />

                    <div className="p-3.5 rounded-2xl bg-[#FBF4E6] border-2 border-dashed border-[#C9B5A0] space-y-1">
                      <div className="font-black text-[#433730] flex items-center gap-1.5">
                        <Plane className="w-3.5 h-3.5 text-[#D47022]" /> 去回程航班
                      </div>
                      <p className="text-[#5E4E43] font-medium">去：{project.pinnedInfo.flightOut || '尚未填寫'}</p>
                      <p className="text-[#5E4E43] font-medium">回：{project.pinnedInfo.flightIn || '尚未填寫'}</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FBF4E6] border-2 border-dashed border-[#C9B5A0] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-[#433730] flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-[#7A63AE]" /> 住宿飯店
                        </span>
                        {project.pinnedInfo.hotelAddress && (
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await copyToClipboard(project.pinnedInfo.hotelAddress);
                              triggerToast(ok ? '已複製飯店地址，可直接給司機看！' : '複製失敗', ok ? 'success' : 'error');
                            }}
                            className="tot-btn tot-btn-lavender inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            <Copy className="w-3 h-3" /> 複製地址
                          </button>
                        )}
                      </div>
                      <p className="text-[#433730] font-bold">{project.pinnedInfo.hotelName || '尚未填寫'}</p>
                      <p className="text-[#5E4E43]">{project.pinnedInfo.hotelAddress || '—'}</p>
                      {project.pinnedInfo.hotelPhone && (
                        <p className="text-[#7A6A5F]">電話：{project.pinnedInfo.hotelPhone}</p>
                      )}
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FBF4E6] border-2 border-dashed border-[#C9B5A0] space-y-1">
                      <div className="font-black text-[#433730] flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#B83B52]" /> 緊急聯絡電話
                      </div>
                      <p className="text-[#5E4E43] font-medium">{project.pinnedInfo.emergencyContact || '尚未填寫'}</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#FBF4E6] border-2 border-dashed border-[#C9B5A0] space-y-1">
                      <div className="font-black text-[#433730] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#357E71]" /> 旅遊平安險單號
                      </div>
                      <p className="text-[#5E4E43] font-medium">{project.pinnedInfo.insuranceNo || '尚未填寫'}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* 天數票券分頁選擇列 */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 overflow-x-auto pt-1.5 pb-2 pl-0.5 pr-1.5 max-w-full">
                  {project.itinerary.map((d) => {
                    const active = currentDayObj?.day === d.day;
                    return (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => setSelectedDay(d.day)}
                        className={`px-3.5 py-2 rounded-2xl border-2 text-left transition shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#F49746] text-[#433730] border-[#433730] shadow-[3px_3px_0_#433730] -translate-y-0.5'
                            : 'bg-[#FFFEFA] text-[#5C4C42] border-[#C9B5A0] hover:border-[#433730]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="tot-font-hand text-sm font-black">Day {d.day}</span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border ${
                              active
                                ? 'bg-[#FFFEFA] text-[#433730] border-[#433730]'
                                : 'bg-[#FBF4E6] text-[#7A6A5F] border-[#D5C4B1]'
                            }`}
                          >
                            {d.items.length}
                          </span>
                        </div>
                        <div className={`tot-font-hand text-xs mt-0.5 ${active ? 'text-[#433730]/85 font-bold' : 'text-[#8F7E70]'}`}>
                          {d.date}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {canEditPlanning && (
                  <button
                    type="button"
                    onClick={handleOpenItineraryModal}
                    className="tot-btn tot-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-black shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> 新增行程
                  </button>
                )}
              </div>

              {/* 當日蠟筆虛線小路時間軸 */}
              {currentDayObj && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1 flex-wrap">
                    <h2 className="text-lg font-black text-[#433730]">
                      <span className="tot-highlight-orange">
                        Day {currentDayObj.day}：{currentDayObj.title}
                      </span>
                    </h2>
                    <span className="tot-font-hand text-sm font-bold text-[#7A6A5F] bg-[#FFFEFA] border border-[#C9B5A0] px-2.5 py-0.5 rounded-full">
                      {currentDayObj.date}
                    </span>
                  </div>

                  {currentDayObj.items.length === 0 ? (
                    <div className="bg-[#FFFEFA] rounded-[26px] border-2 border-dashed border-[#B7A491] p-10 text-center space-y-2">
                      <CrayonPlaneDoodle className="w-14 h-14 mx-auto" />
                      <p className="text-sm font-black text-[#433730]">
                        Day {currentDayObj.day}（{currentDayObj.date}）還沒有排進冒險站點
                      </p>
                      <p className="text-xs text-[#7A6A5F]">
                        {canEditPlanning
                          ? '點右上方「新增行程」，或去「討論牆」把大家愛吃的卡片一鍵送過來！'
                          : '目前尚無安排項目'}
                      </p>
                    </div>
                  ) : (
                    <div className="relative pl-7 sm:pl-9 space-y-5 before:content-[''] before:absolute before:left-[10px] sm:before:left-[14px] before:top-4 before:bottom-4 before:border-l-[3px] before:border-dashed before:border-[#C2A990]">
                      {currentDayObj.items.map((item, idx) => {
                        const nodeColors = ['bg-[#F49746]', 'bg-[#82CEC0]', 'bg-[#F6C453]', 'bg-[#B8A7DC]'];
                        const nodeColor = nodeColors[idx % nodeColors.length];

                        return (
                          <div key={item.id} className="relative">
                            {/* 手繪節點小圓點 */}
                            <span
                              className={`absolute -left-[25px] sm:-left-[29px] top-5 w-4 h-4 rounded-full ${nodeColor} border-2 border-[#433730] shadow-[1.5px_1.5px_0_#433730]`}
                            />

                            <div className="tot-card-soft p-4 sm:p-5 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div className="space-y-2 flex-1 min-w-0">
                                  {/* 時間貼紙、分類、交通時間 */}
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="tot-font-hand px-2.5 py-0.5 rounded-xl bg-[#FEF5DA] text-[#433730] border-2 border-[#433730] text-sm font-black shadow-[1.5px_1.5px_0_#433730]">
                                      {item.time}
                                    </span>
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border-2 ${
                                        CATEGORY_STYLES[item.category] || CATEGORY_STYLES['其他']
                                      }`}
                                    >
                                      {item.category}
                                    </span>

                                    {item.transportTime && item.transportTime !== '待補充交通時間' ? (
                                      canEditPlanning ? (
                                        <button
                                          type="button"
                                          onClick={() => handleOpenEditItineraryModal(currentDayObj.day, item)}
                                          className="text-xs font-bold text-[#6B5B50] hover:text-[#C96318] flex items-center gap-1 transition cursor-pointer"
                                          title="點擊修改交通時間或行程細節"
                                        >
                                          <Clock className="w-3.5 h-3.5" /> {item.transportTime}
                                        </button>
                                      ) : (
                                        <span className="text-xs font-bold text-[#6B5B50] flex items-center gap-1">
                                          <Clock className="w-3.5 h-3.5" /> {item.transportTime}
                                        </span>
                                      )
                                    ) : canEditPlanning ? (
                                      <button
                                        type="button"
                                        onClick={() => handleOpenEditItineraryModal(currentDayObj.day, item)}
                                        className="text-xs font-bold text-[#855B0A] bg-[#FEF5DA] hover:bg-[#F6C453] border border-dashed border-[#433730] px-2.5 py-0.5 rounded-xl flex items-center gap-1 transition cursor-pointer"
                                        title="點此補充交通時間"
                                      >
                                        <Clock className="w-3 h-3" /> + 補充交通時間
                                      </button>
                                    ) : null}

                                    {item.cost > 0 && (
                                      <span className="tot-font-hand text-xs font-bold text-[#286357] bg-[#E1F4EE] border border-[#4EA898] px-2.5 py-0.5 rounded-xl">
                                        {CURRENCY_META[item.currency]?.symbol || ''}
                                        {Number(item.cost).toLocaleString()} {item.currency}
                                      </span>
                                    )}
                                  </div>

                                  <h3 className="text-base font-black text-[#433730]">{item.title}</h3>
                                  {item.notes && (
                                    <p className="text-sm text-[#6B5B50] leading-relaxed whitespace-pre-line">
                                      {item.notes}
                                    </p>
                                  )}
                                </div>

                                {/* 微傾斜拍立得相框＋小膠帶 */}
                                {item.photoUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setLightboxPhoto({ url: item.photoUrl, title: item.title })}
                                    className="tot-polaroid relative shrink-0 w-full sm:w-32 cursor-pointer mt-2 sm:mt-0"
                                    title="點擊放大檢視照片"
                                  >
                                    <span className="tot-washi tot-washi-orange w-12 h-3.5 absolute -top-2 left-1/2 -translate-x-1/2 rotate-[4deg]" />
                                    <img
                                      src={item.photoUrl}
                                      alt={item.title}
                                      className="w-full h-32 sm:h-20 object-cover rounded-[2px] border border-[#D5C4B1]"
                                    />
                                    <span className="block text-[10px] font-bold text-[#7A6A5F] mt-1.5 truncate text-center">
                                      {item.title}
                                    </span>
                                  </button>
                                )}
                              </div>

                              {/* 底部操作列 */}
                              <div className="flex items-center justify-between gap-2 pt-3 border-t-2 border-dashed border-[#DFD1C0] flex-wrap">
                                <div>
                                  {item.mapUrl ? (
                                    <a
                                      href={item.mapUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E2F0FA] hover:bg-[#CDE5F6] text-[#2A5E7A] border-2 border-[#78A9C7] text-xs font-bold transition"
                                    >
                                      <Navigation className="w-3.5 h-3.5" /> 開啟 Google Maps 導航
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  ) : (
                                    <span className="text-xs text-[#9C8B7D]">尚未附上 Google Maps 連結</span>
                                  )}
                                </div>

                                {canEditPlanning && (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEditItineraryModal(currentDayObj.day, item)}
                                      className="tot-btn tot-btn-lavender inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                                      title="編輯行程"
                                    >
                                      <Pencil className="w-3.5 h-3.5" /> 編輯
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteItineraryItem(currentDayObj.day, item.id)}
                                      className="p-2 rounded-xl text-[#A89687] hover:text-[#7F2622] hover:bg-[#FAD4D0] transition cursor-pointer"
                                      title="刪除行程"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------
              分頁 D：記帳與分帳（糖果存錢卡＋鋸齒紙邊小收據）
          --------------------------------------------------------------- */}
          {activeTab === 'expenses' && (
            <div className="space-y-5">
              {!isEditorOrAdmin && !project.showExpensesToViewers ? (
                <div className="tot-card p-12 text-center space-y-3">
                  <Lock className="w-10 h-10 text-[#8D7BB8] mx-auto" />
                  <h2 className="text-base font-black text-[#433730]">管理員把小帳本藏起來囉</h2>
                  <p className="text-sm text-[#7A6A5F]">
                    此專案的記帳與分帳僅供管理員與受邀編輯者查看與新增。
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginTargetProject(project);
                      setShowLoginModal(true);
                    }}
                    className="tot-btn tot-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-black cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" /> 編輯者 Google 登入
                  </button>
                </div>
              ) : (
                <>
                  {/* KPI 統計卡片 */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-[24px] border-2 border-[#433730] shadow-[4px_4px_0_#433730] bg-linear-to-br from-[#F9CE82] via-[#F7B267] to-[#F49746] p-5 text-[#433730]">
                      <p className="text-xs font-bold opacity-85">累積總花費 (換算台幣)</p>
                      <p className="tot-font-hand text-3xl font-black mt-1 inline-block tot-highlight-yellow">
                        NT$ {settlement.totalTWD.toLocaleString()}
                      </p>
                      <p className="text-[11px] font-bold mt-1.5 opacity-80">
                        共收集 {project.expenses.length} 張小收據
                      </p>
                    </div>

                    <div className="tot-card-soft p-5">
                      <p className="text-xs font-bold text-[#7A6A5F]">人均約分攤 (台幣)</p>
                      <p className="tot-font-hand text-3xl font-black text-[#433730] mt-1 inline-block tot-highlight-mint">
                        NT${' '}
                        {project.members.length > 0
                          ? Math.round(settlement.totalTWD / project.members.length).toLocaleString()
                          : 0}
                      </p>
                      <p className="text-[11px] font-bold text-[#8A796C] mt-1.5">
                        分帳旅伴 {project.members.length} 人
                      </p>
                    </div>

                    <div className="tot-card-soft p-5 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#7A6A5F]">預設外幣參考匯率</span>
                        <span className="tot-font-hand text-xs font-bold text-[#53427E] bg-[#EFEAF9] border border-[#8D7BB8] px-2.5 py-0.5 rounded-full">
                          {project.defaultCurrency}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <span className="tot-font-hand text-[#433730]">1 {project.defaultCurrency} =</span>
                        <input
                          type="number"
                          step="0.001"
                          disabled={!isAdmin}
                          value={
                            project.exchangeRates?.[project.defaultCurrency] ??
                            CURRENCY_META[project.defaultCurrency]?.defaultRate ??
                            1
                          }
                          onChange={(e) => handleUpdateRate(project.defaultCurrency, e.target.value)}
                          className="tot-input tot-font-hand w-24 px-2.5 py-1 text-sm font-bold"
                        />
                        <span className="tot-font-hand text-[#433730]">TWD</span>
                      </div>
                    </div>
                  </div>

                  {/* 最佳化結算建議卡 */}
                  <div className="tot-card p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-black text-[#433730] flex items-center gap-2">
                          <CrayonStarIcon className="w-5 h-5" color="#F6C453" /> 最佳化分帳結算（台幣）
                        </h2>
                        <p className="text-xs font-medium text-[#7A6A5F]">
                          已自動簡化交叉欠款，用最少次轉帳就能通通結清！
                        </p>
                      </div>
                      {isAdmin && (
                        <form onSubmit={handleAddMember} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={newMemberName}
                            onChange={(e) => setNewMemberName(e.target.value)}
                            placeholder="新增分帳旅伴..."
                            className="tot-input w-36 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="submit"
                            className="tot-btn tot-btn-cocoa px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            + 加入
                          </button>
                        </form>
                      )}
                    </div>

                    {settlement.transfers.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-[#E1F4EE] border-2 border-[#4EA898] text-[#286357] text-sm font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> 耶～目前大家的帳目已經完全平衡囉！
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {settlement.transfers.map((tr, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-[#FEF5DA] border-2 border-[#433730] shadow-[2px_2px_0_rgba(67,55,48,0.22)] text-sm"
                          >
                            <div className="flex items-center gap-2 font-bold min-w-0">
                              <span className="truncate px-2 py-0.5 rounded-lg bg-[#FAD4D0] text-[#7F2622] border border-[#C97870]">
                                {tr.from}
                              </span>
                              <ArrowRight className="w-4 h-4 text-[#C96318] shrink-0" />
                              <span className="truncate px-2 py-0.5 rounded-lg bg-[#E1F4EE] text-[#286357] border border-[#4EA898]">
                                {tr.to}
                              </span>
                            </div>
                            <span className="tot-font-hand text-base font-black text-[#433730] shrink-0">
                              NT$ {tr.amount.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 每人代墊與應付小便條 */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-3 border-t-2 border-dashed border-[#DFD1C0]">
                      {project.members.map((m) => {
                        const bal = settlement.balances[m.name] || 0;
                        const paidTotal = settlement.paidTotals[m.name] || 0;
                        const shareTotal = settlement.shareTotals[m.name] || 0;
                        const hasTotals = paidTotal !== 0 || shareTotal !== 0;
                        const ownerMail = (project.ownerEmail || (isAdmin ? currentUser.email : '') || '').toLowerCase();
                        const isOwnerMember =
                          Boolean(m.email && ownerMail) && m.email.toLowerCase() === ownerMail;
                        const canDeleteMember =
                          isAdmin && !isViewerPreview && !isOwnerMember && project.members.length > 1;
                        return (
                          <div
                            key={m.name}
                            className="p-3 rounded-2xl bg-[#FBF4E6] border-2 border-dashed border-[#C9B5A0] text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <div className="font-black text-[#433730] truncate min-w-0">
                                {m.avatar} {m.name}
                              </div>
                              {canDeleteMember && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMember(m.name, hasTotals)}
                                  className={`shrink-0 p-1 rounded-lg transition cursor-pointer ${
                                    hasTotals
                                      ? 'text-[#C9B8A8] hover:text-[#8F7E70] hover:bg-[#EFE5D5]'
                                      : 'text-[#9C8675] hover:text-rose-600 hover:bg-rose-50'
                                  }`}
                                  title={
                                    hasTotals
                                      ? '此旅伴尚有分帳紀錄，請先刪除相關帳目'
                                      : `移除「${m.name}」`
                                  }
                                  aria-label={`移除旅伴 ${m.name}`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <div className="text-[#6B5B50] font-medium">
                              已付：<span className="tot-font-hand font-bold">NT$ {paidTotal.toLocaleString()}</span>
                            </div>
                            <div className="text-[#6B5B50] font-medium">
                              應攤：<span className="tot-font-hand font-bold">NT$ {shareTotal.toLocaleString()}</span>
                            </div>
                            <div
                              className={`font-black ${
                                bal > 1 ? 'text-[#286357]' : bal < -1 ? 'text-[#A63232]' : 'text-[#8F7E70]'
                              }`}
                            >
                              {bal > 1
                                ? `應收 +${Math.round(bal).toLocaleString()}`
                                : bal < -1
                                ? `應付 ${Math.round(bal).toLocaleString()}`
                                : '已結清 ✓'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 帳目列表工具列 */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {[
                        { id: 'all', label: '全部收據' },
                        { id: 'prepaid', label: '行前預付' },
                        { id: 'trip', label: '旅途現場' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setExpenseStageFilter(tab.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
                            expenseStageFilter === tab.id
                              ? 'bg-[#433730] text-[#FBF4E6] border-[#433730] shadow-[2px_2px_0_rgba(67,55,48,0.28)]'
                              : 'bg-[#FFFEFA] text-[#5C4C42] border-[#C9B5A0] hover:border-[#433730]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {canEditExpenses && (
                      <button
                        type="button"
                        onClick={() => handleOpenExpenseModal(null)}
                        className="tot-btn tot-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-black cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> 記一張小收據
                      </button>
                    )}
                  </div>

                  {/* 鋸齒紙邊小收據清單 */}
                  {filteredExpenses.length === 0 ? (
                    <div className="bg-[#FFFEFA] rounded-[24px] border-2 border-dashed border-[#B7A491] p-10 text-center space-y-2">
                      <Receipt className="w-8 h-8 text-[#D47022] mx-auto" />
                      <p className="text-sm font-black text-[#433730]">目前還沒有這個階段的小收據</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredExpenses.map((ex) => {
                        const rate = project.exchangeRates?.[ex.currency] ?? CURRENCY_META[ex.currency]?.defaultRate ?? 1;
                        const twdVal = Math.round(Number(ex.amount) * rate);

                        return (
                          <div key={ex.id} className="tot-receipt">
                            <div className="bg-[#FFFEFA] border-2 border-[#433730] border-b-0 rounded-t-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border-2 ${
                                      CATEGORY_STYLES[ex.category] || CATEGORY_STYLES['其他']
                                    }`}
                                  >
                                    {ex.category}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                      ex.stage === 'trip'
                                        ? 'bg-[#FEF5DA] text-[#855B0A] border-[#E5B63A]'
                                        : 'bg-[#EFEAF9] text-[#53427E] border-[#8D7BB8]'
                                    }`}
                                  >
                                    {ex.stage === 'trip' ? '旅途現場' : '行前預付'}
                                  </span>
                                  <span className="tot-font-hand text-xs font-bold text-[#8A796C]">{ex.date}</span>
                                </div>

                                <h3 className="text-sm sm:text-base font-black text-[#433730]">{ex.title}</h3>
                                <p className="text-xs text-[#6B5B50] font-medium">
                                  由 <strong className="text-[#433730]">{ex.paidBy}</strong> 代墊 ·{' '}
                                  {ex.splitMode === 'custom'
                                    ? '自訂金額分攤'
                                    : `由 ${(ex.participants || []).join('、')} 均分`}
                                </p>
                                {ex.notes && (
                                  <p className="text-xs text-[#8A796C] border-l-2 border-dashed border-[#C9B5A0] pl-2">
                                    {ex.notes}
                                  </p>
                                )}
                              </div>

                              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t-2 sm:border-t-0 border-dashed border-[#E3D6C6]">
                                <div className="text-left sm:text-right">
                                  <div className="tot-font-hand text-lg font-black text-[#433730]">
                                    {CURRENCY_META[ex.currency]?.symbol || ''}
                                    {Number(ex.amount).toLocaleString()}{' '}
                                    <span className="text-xs font-bold text-[#7A6A5F]">{ex.currency}</span>
                                  </div>
                                  {ex.currency !== 'TWD' && (
                                    <div className="tot-font-hand text-xs font-bold text-[#C96318]">
                                      ≈ NT$ {twdVal.toLocaleString()}
                                    </div>
                                  )}
                                </div>

                                {canEditExpenses && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenExpenseModal(ex)}
                                      className="p-2 rounded-xl text-[#53427E] hover:bg-[#EFEAF9] transition cursor-pointer"
                                      title="編輯收據"
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteExpense(ex.id)}
                                      className="p-2 rounded-xl text-[#A89687] hover:text-[#7F2622] hover:bg-[#FAD4D0] transition cursor-pointer"
                                      title="刪除收據"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                            {/* 鋸齒小收據底邊 SVG */}
                            <svg
                              viewBox="0 0 240 10"
                              preserveAspectRatio="none"
                              className="w-full h-2.5 block -mt-px"
                              aria-hidden="true"
                            >
                              <path
                                d="M0,0 L240,0 L240,1 L230,9 L220,1 L210,9 L200,1 L190,9 L180,1 L170,9 L160,1 L150,9 L140,1 L130,9 L120,1 L110,9 L100,1 L90,9 L80,1 L70,9 L60,1 L50,9 L40,1 L30,9 L20,1 L10,9 L0,1 Z"
                                fill="#FFFEFA"
                              />
                              <path
                                d="M1,0 L1,1 L10,9 L20,1 L30,9 L40,1 L50,9 L60,1 L70,9 L80,1 L90,9 L100,1 L110,9 L120,1 L130,9 L140,1 L150,9 L160,1 L170,9 L180,1 L190,9 L200,1 L210,9 L220,1 L230,9 L239,1 L239,0"
                                fill="none"
                                stroke="#433730"
                                strokeWidth="2"
                                vectorEffect="non-scaling-stroke"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </main>
        {/* 頁面右下角小豬卡車裝飾（會隨頁面加長往下移，聊天室分頁自動隱藏） */}
        {activeTab !== 'chat' && (
          <div className="max-w-5xl mx-auto w-full px-3 sm:px-6 mt-auto pt-6 flex justify-end pointer-events-none select-none">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="pointer-events-auto cursor-pointer transition-transform hover:-translate-y-0.5 active:scale-95 -mb-1"
              title="回到最上面"
              aria-label="回到頁面最上面"
            >
              <img
                src={`${import.meta.env.BASE_URL}pig-truck.png`}
                alt=""
                className="h-14 sm:h-16 w-auto object-contain block opacity-90"
              />
            </button>
         </div>
        )}

        {/* 底部固定切換導覽列（Q 彈手帳貼紙列） */}
        {visibleNavTabs.length > 1 && (
          <nav className="sticky bottom-0 w-full z-30 bg-[#FFFEFA]/95 backdrop-blur-md border-t-2 border-[#433730] px-2 py-2 shadow-[0_-3px_0_rgba(67,55,48,0.08)]">
            <div className={`max-w-md mx-auto grid ${navGridClass} gap-1.5`}>
              {visibleNavTabs.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-2xl transition cursor-pointer ${
                      active
                        ? 'bg-[#FEF5DA] text-[#433730] border-2 border-[#433730] shadow-[2px_2px_0_#433730] -translate-y-0.5'
                        : 'text-[#7A6A5F] border-2 border-transparent hover:bg-[#FBF4E6]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-[#D47022] stroke-[2.5px]' : ''}`} />
                    <span className="text-[11px] font-black">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    );
  };

  // ==========================================================================
  // 渲染主體與所有手帳風彈窗 Modals
  // ==========================================================================
  return (
    <div className="tot-root antialiased min-h-screen">
      <style>{CRAYON_THEME_CSS}</style>

      {!isFirebaseConfigured ? (
  <div className="min-h-screen tot-paper-bg flex items-center justify-center p-6">
    <div className="tot-card max-w-md w-full p-6 space-y-3 text-center">
      <AlertCircle className="w-10 h-10 text-[#B83B52] mx-auto" />
      <h2 className="text-lg font-black text-[#433730]">尚未設定 Firebase 雲端參數</h2>
      <p className="text-sm text-[#6B5B50]">請確認環境變數已填入 `VITE_FIREBASE_API_KEY` 與 `VITE_FIREBASE_PROJECT_ID`。</p>
    </div>
  </div>
) : !authReady || loadingProject || (!project && !isGuestMode && loadingDashboard && !activeProjectId) ? (
  <div className="min-h-screen tot-paper-bg flex items-center justify-center p-6">
    <div className="tot-card px-8 py-6 flex items-center gap-3 font-black text-[#433730]">
      <Loader2 className="w-5 h-5 animate-spin text-[#D47022]" />
      <span>正在翻開雲端旅遊手帳...</span>
    </div>
  </div>
) : projectAccessError ? (
  <div className="min-h-screen tot-paper-bg flex items-center justify-center p-6">
    <div className="tot-card max-w-md w-full p-6 space-y-4 text-center">
      <Lock className="w-10 h-10 text-[#8D7BB8] mx-auto" />
      <h2 className="text-lg font-black text-[#433730]">
        {projectAccessError === 'not_found'
          ? '找不到這本旅遊手帳'
          : projectAccessError === 'unauthorized'
          ? '目前沒有權限檢視此手帳'
          : '連線雲端時發生錯誤'}
      </h2>
      <p className="text-sm text-[#6B5B50]">
        {projectAccessError === 'not_found'
          ? '分享連結可能已失效或該手帳已被刪除。'
          : '這本手帳可能還在規劃中尚未發佈，或你的 Google 帳號不在編輯者白名單裡。'}
      </p>
      <div className="flex flex-col sm:flex-row gap-2 justify-center">
        {isGuestMode ? (
          <button
            type="button"
            onClick={() => setShowLoginModal(true)}
            className="tot-btn tot-btn-primary px-4 py-2.5 rounded-2xl text-sm font-black cursor-pointer"
          >
            Google 登入
          </button>
        ) : (
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="tot-btn tot-btn-primary px-4 py-2.5 rounded-2xl text-sm font-black cursor-pointer"
          >
            回到手帳書架
          </button>
        )}
        <button
          type="button"
          onClick={handleClearShareLink}
          className="tot-btn tot-btn-cream px-4 py-2.5 rounded-2xl text-sm font-bold cursor-pointer"
        >
          重新輸入連結
        </button>
      </div>
    </div>
  </div>
) : project ? (
  renderProjectWorkspace()
) : isGuestMode ? (
  renderViewerLinkGate()
) : (
  renderDashboard()
)}

      {/* --------------------------------------------------------------------
          彈窗 1：建立新旅遊專案（含內建日曆小工具自動算天數）
      -------------------------------------------------------------------- */}
      {showCreateProjectModal && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateProject}
            className="tot-card max-w-md w-full p-6 relative space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setShowCreateProjectModal(false)}
              className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-[#433730] flex items-center gap-2 pr-8">
              <FolderPlus className="w-5 h-5 text-[#D47022]" /> 建立新旅遊手帳
            </h3>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">專案名稱 *</label>
              <input
                type="text"
                required
                value={newProjForm.title}
                onChange={(e) => setNewProjForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="例如：2026 北海道滑雪吃糖行"
                className="tot-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">簡介（選填）</label>
              <textarea
                rows={2}
                value={newProjForm.description}
                onChange={(e) => setNewProjForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="寫點這次旅行的期待或主題..."
                className="tot-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* 日曆小工具選擇起訖日並自動算天數 */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#5C4C42] mb-1">出發日期 *</label>
                  <input
                    type="date"
                    required
                    value={newProjForm.startDate}
                    onChange={(e) => {
                      const nextStart = e.target.value;
                      setNewProjForm((p) => ({
                        ...p,
                        startDate: nextStart,
                        endDate: p.endDate < nextStart ? nextStart : p.endDate
                      }));
                    }}
                    className="tot-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C4C42] mb-1">回程日期 *</label>
                  <input
                    type="date"
                    required
                    min={newProjForm.startDate}
                    value={newProjForm.endDate}
                    onChange={(e) => setNewProjForm((p) => ({ ...p, endDate: e.target.value }))}
                    className="tot-input w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                  newProjDuration.valid
                    ? 'bg-[#FEF5DA] text-[#433730] border-[#E5B63A]'
                    : 'bg-[#FAD4D0] text-[#7F2622] border-[#C97870]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                {newProjDuration.valid
                  ? `共 ${newProjDuration.days} 天 ${newProjDuration.nights} 夜（建立後自動幫你畫好所有日期頁面！）`
                  : '回程日期不可早於出發日期'}
              </div>
            </div>

            <div>
             <div className="flex items-center justify-between mb-1">
                                      <label className="block text-xs font-bold text-[#5C4C42]">預設記帳外幣</label>
                                      <button
                                            type="button"
                                            onClick={() => {
                                                 setCustomCurrOpen((v) => !v);
                                                 setCustomCurrError('');
                                            }}
                                            className="text-[11px] font-bold text-[#B86A2A] hover:underline cursor-pointer"
                                      >
                                            {customCurrOpen ? '取消新增' : '＋ 自訂幣別'}
                                      </button>
                               </div>
                               <select
                                     value={newProjForm.defaultCurrency}
                                     onChange={(e) => {
                                          if (e.target.value === '__CUSTOM__') {
                                              setCustomCurrOpen(true);
                                              setCustomCurrError('');
                                              return;
                                           }
                  setNewProjForm((p) => ({ ...p, defaultCurrency: e.target.value }));
                }}
                className="tot-input w-full px-3.5 py-2 text-sm"
              >
                {Object.entries(CURRENCY_META).map(([code, meta]) => (
                  <option key={code} value={code}>
                    {meta.label}
                  </option>
                ))}
                <option value="__CUSTOM__">＋ 新增自訂幣別...</option>
              </select>

              {customCurrOpen && (
                <div className="mt-2 p-3 rounded-2xl bg-[#FEF5DA] border-2 border-[#433730]/20 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="代碼 (例: GBP)"
                      value={customCurrForm.code}
                      onChange={(e) => setCustomCurrForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomCurrency(); } }}
                      maxLength={5}
                      className="tot-input w-full px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="名稱 (例: 英鎊)"
                      value={customCurrForm.name}
                      onChange={(e) => setCustomCurrForm((p) => ({ ...p, name: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomCurrency(); } }}
                      className="tot-input w-full px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="符號 (例: £)"
                      value={customCurrForm.symbol}
                      onChange={(e) => setCustomCurrForm((p) => ({ ...p, symbol: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomCurrency(); } }}
                      maxLength={4}
                      className="tot-input w-full px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      step="any"
                      min="0"
                      placeholder="匯率 (1外幣=?台幣)"
                      value={customCurrForm.rate}
                      onChange={(e) => setCustomCurrForm((p) => ({ ...p, rate: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomCurrency(); } }}
                      className="tot-input w-full px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  {customCurrError && (
                    <p className="text-[11px] font-bold text-rose-600">{customCurrError}</p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomCurrOpen(false);
                        setCustomCurrError('');
                      }}
                      className="px-2.5 py-1 text-xs font-bold text-[#5C4C42] cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={handleAddCustomCurrency}
                      className="px-3 py-1 rounded-xl bg-[#433730] text-[#FFFEFA] text-xs font-bold cursor-pointer"
                    >
                      加入並選用
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">封面蠟筆色系</label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {COVER_THEMES.map((t) => (
                  <button
                                                  key={t.id}
                     type="button"
                                                  onClick={() => setNewProjForm((p) => ({ ...p, coverGradient: t.gradient }))}
                                                  style={coverGradientStyle(t.gradient)}
                                                  className={`w-10 h-8 rounded-xl bg-linear-to-br ${t.gradient} border-2 border-[#433730] transition cursor-pointer ${
                                                      newProjForm.coverGradient === t.gradient
                                                           ? 'ring-2 ring-offset-2 ring-[#433730] scale-105'
                                                           : 'opacity-85 hover:opacity-100'
                                                  }`}
                                                  title={t.label}
                                            />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">封面小貼紙</label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {COVER_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setNewProjForm((p) => ({ ...p, coverEmoji: em }))}
                    className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border-2 transition cursor-pointer ${
                      newProjForm.coverEmoji === em
                        ? 'border-[#433730] bg-[#FEF5DA] shadow-[2px_2px_0_#433730]'
                        : 'border-[#D5C4B1] bg-[#FFFEFA] hover:border-[#433730]'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!newProjDuration.valid}
              className="tot-btn tot-btn-primary w-full py-2.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              建立手帳並產生行程表
            </button>
          </form>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 2：管理員設定、編輯者 Gmail 白名單與上鎖發佈
      -------------------------------------------------------------------- */}
      {showEditProjModal && project && (() => {
        const editProjDuration = calcTripDuration(editProjForm.startDate, editProjForm.endDate);
        const editOldDays = Array.isArray(project.itinerary) ? project.itinerary : [];
        const editOverflowDays =
          editProjDuration.valid && editProjDuration.days < editOldDays.length
            ? editOldDays
                .slice(editProjDuration.days)
                .map((dayObj, offset) => ({
                  dayNum: editProjDuration.days + offset + 1,
                  date: dayObj?.date || '',
                  count: countDayEntries(dayObj)
                }))
                .filter((d) => d.count > 0)
            : [];
        const editShortenedCount =
          editProjDuration.valid && editProjDuration.days < editOldDays.length
            ? editOldDays.length - editProjDuration.days
            : 0;

        return (
          <div
            className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => !isSavingEditProj && setShowEditProjModal(false)}
          >
            <div
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFEFA] border-2 border-[#433730] rounded-3xl shadow-[5px_5px_0_#433730] p-5 sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b-2 border-dashed border-[#D5C4B1]">
                <h2 className="text-base sm:text-lg font-black text-[#433730]">編輯手帳基本資料</h2>
                <button
                  type="button"
                  onClick={() => setShowEditProjModal(false)}
                  disabled={isSavingEditProj}
                  className="tot-btn tot-btn-cream p-1.5 rounded-xl cursor-pointer disabled:opacity-50"
                  aria-label="關閉"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProjectEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C4C42] mb-1">手帳名稱 *</label>
                  <input
                    type="text"
                    required
                    value={editProjForm.title}
                    onChange={(e) => setEditProjForm((p) => ({ ...p, title: e.target.value }))}
                    className="tot-input w-full px-3.5 py-2 text-sm"
                    placeholder="例如：2027 東京賞櫻之旅"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4C42] mb-1">手帳簡介</label>
                  <textarea
                    rows={2}
                    value={editProjForm.description}
                    onChange={(e) => setEditProjForm((p) => ({ ...p, description: e.target.value }))}
                    className="tot-input w-full px-3.5 py-2 text-sm resize-none"
                    placeholder="一起討論行程、記帳與分享旅遊靈感！"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#5C4C42] mb-1">出發日期 *</label>
                    <input
                      type="date"
                      required
                      value={editProjForm.startDate}
                      onChange={(e) => {
                        setEditProjForm((p) => ({ ...p, startDate: e.target.value }));
                        setConfirmTrimOverflow(false);
                      }}
                      className="tot-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#5C4C42] mb-1">回程日期 *</label>
                    <input
                      type="date"
                      required
                      value={editProjForm.endDate}
                      onChange={(e) => {
                        setEditProjForm((p) => ({ ...p, endDate: e.target.value }));
                        setConfirmTrimOverflow(false);
                      }}
                      className="tot-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                {editProjDuration.valid ? (
                  <div className="px-3 py-2 rounded-2xl bg-[#FEF5DA] border border-[#E5B63A] text-xs font-bold text-[#6E4D08]">
                    共 {editProjDuration.days} 天 {editProjDuration.nights} 夜
                    {editProjForm.startDate !== project.startDate || editProjForm.endDate !== project.endDate
                      ? editOldDays.length > 0
                        ? `（儲存後將同步更新每日日期，原本第 1～${Math.min(editProjDuration.days, editOldDays.length)} 天的行程會保留）`
                        : '（儲存後將同步更新每日日期）'
                      : ''}
                  </div>
                ) : (
                  <div className="px-3 py-2 rounded-2xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-700">
                    回程日期不可早於出發日期
                  </div>
                )}

                {editOverflowDays.length > 0 && (
                  <div className="p-3 rounded-2xl bg-rose-50 border-2 border-rose-300 space-y-2 text-xs text-rose-800">
                    <p className="font-black">
                      ⚠️ 提醒：縮短日期後，以下超出範圍的已排行程將會被移除：
                    </p>
                    <p className="font-bold">
                      {editOverflowDays
                        .map((d) => `第 ${d.dayNum} 天${d.date ? `（${d.date}）` : ''}：${d.count} 筆`)
                        .join('、')}
                    </p>
                    <p className="text-[11px] text-rose-700 leading-relaxed">
                      建議先關閉視窗，把這些行程搬移到較早的天數再縮短日期，以避免誤刪。
                    </p>
                    <label className="flex items-start gap-2 pt-1 font-bold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={confirmTrimOverflow}
                        onChange={(e) => setConfirmTrimOverflow(e.target.checked)}
                        className="mt-0.5 accent-rose-600 cursor-pointer"
                      />
                      <span>我已知悉，儲存時確定要移除上述超出日期的行程</span>
                    </label>
                  </div>
                )}

                {editOverflowDays.length === 0 && editShortenedCount > 0 && (
                  <div className="px-3 py-2 rounded-2xl bg-[#E4F5F1] border border-[#4EA898] text-xs font-bold text-[#286357]">
                    天數將從 {editOldDays.length} 天縮短為 {editProjDuration.days} 天（被縮短的 {editShortenedCount} 天目前沒有已排行程，可放心儲存）。
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#5C4C42]">預設記帳外幣</label>
                    <button
                      type="button"
                      onClick={() => {
                        setEditCustomCurrOpen((v) => !v);
                        setEditCustomCurrError('');
                      }}
                      className="text-[11px] font-bold text-[#B86A2A] hover:underline cursor-pointer"
                    >
                      {editCustomCurrOpen ? '取消新增' : '＋ 自訂幣別'}
                    </button>
                  </div>
                  <select
                    value={editProjForm.defaultCurrency}
                    onChange={(e) => {
                      if (e.target.value === '__CUSTOM__') {
                        setEditCustomCurrOpen(true);
                        setEditCustomCurrError('');
                        return;
                      }
                      setEditProjForm((p) => ({ ...p, defaultCurrency: e.target.value }));
                    }}
                    className="tot-input w-full px-3.5 py-2 text-sm"
                  >
                    {!CURRENCY_META[editProjForm.defaultCurrency] && editProjForm.defaultCurrency && (
                      <option value={editProjForm.defaultCurrency}>
                        {editProjForm.defaultCurrency}（目前專案幣別）
                      </option>
                    )}
                    {Object.entries(CURRENCY_META).map(([code, meta]) => (
                      <option key={code} value={code}>
                        {meta.label}
                      </option>
                    ))}
                    <option value="__CUSTOM__">＋ 新增自訂幣別...</option>
                  </select>

                  {editCustomCurrOpen && (
                    <div className="mt-2 p-3 rounded-2xl bg-[#FEF5DA] border-2 border-[#433730]/20 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="代碼 (例: GBP)"
                          value={editCustomCurrForm.code}
                          onChange={(e) => setEditCustomCurrForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddEditCustomCurrency(); } }}
                          maxLength={5}
                          className="tot-input w-full px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="名稱 (例: 英鎊)"
                          value={editCustomCurrForm.name}
                          onChange={(e) => setEditCustomCurrForm((p) => ({ ...p, name: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddEditCustomCurrency(); } }}
                          className="tot-input w-full px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="符號 (例: £)"
                          value={editCustomCurrForm.symbol}
                          onChange={(e) => setEditCustomCurrForm((p) => ({ ...p, symbol: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddEditCustomCurrency(); } }}
                          maxLength={4}
                          className="tot-input w-full px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          step="any"
                          min="0"
                          placeholder="匯率 (1外幣=?台幣)"
                          value={editCustomCurrForm.rate}
                          onChange={(e) => setEditCustomCurrForm((p) => ({ ...p, rate: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddEditCustomCurrency(); } }}
                          className="tot-input w-full px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      {editCustomCurrError && (
                        <p className="text-[11px] font-bold text-rose-600">{editCustomCurrError}</p>
                      )}
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditCustomCurrOpen(false);
                            setEditCustomCurrError('');
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-[#5C4C42] cursor-pointer"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={handleAddEditCustomCurrency}
                          className="px-3 py-1 rounded-xl bg-[#433730] text-[#FFFEFA] text-xs font-bold cursor-pointer"
                        >
                          加入並選用
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">封面蠟筆色系</label>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {COVER_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setEditProjForm((p) => ({ ...p, coverGradient: t.gradient }))}
                        style={coverGradientStyle(t.gradient)}
                        className={`w-10 h-8 rounded-xl bg-linear-to-br ${t.gradient} border-2 border-[#433730] transition cursor-pointer ${
                          editProjForm.coverGradient === t.gradient
                            ? 'ring-2 ring-offset-2 ring-[#433730] scale-105'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                        title={t.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">封面小貼紙</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {COVER_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEditProjForm((p) => ({ ...p, coverEmoji: em }))}
                        className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border-2 transition cursor-pointer ${
                          editProjForm.coverEmoji === em
                            ? 'border-[#433730] bg-[#FEF5DA] shadow-[2px_2px_0_#433730]'
                            : 'border-[#D5C4B1] bg-[#FFFEFA] hover:border-[#433730]'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEditProjModal(false)}
                    disabled={isSavingEditProj}
                    className="tot-btn tot-btn-cream px-4 py-2 rounded-2xl text-sm font-bold cursor-pointer disabled:opacity-50"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={
                      isSavingEditProj ||
                      !editProjDuration.valid ||
                      (editOverflowDays.length > 0 && !confirmTrimOverflow)
                    }
                    className="tot-btn tot-btn-primary px-5 py-2 rounded-2xl text-sm font-black cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSavingEditProj ? '儲存中...' : '儲存修改'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {showAdminModal && project && isRealAdmin && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="tot-card max-w-lg w-full p-6 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowAdminModal(false)}
              className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-[#433730] flex items-center gap-2 pr-8">
              <ShieldCheck className="w-5 h-5 text-[#D47022]" /> 手帳管理・邀請與發佈
            </h3>

            {/* 發佈與上鎖控制 */}
            <div className="p-4 rounded-2xl bg-[#FBF4E6] border-2 border-dashed border-[#B7A491] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="text-sm font-black text-[#433730]">
                    目前狀態：{isPublished ? '已蓋章發佈' : '共同規劃中'}
                  </div>
                  <p className="text-xs text-[#6B5B50] mt-0.5">
                    {isPublished
                      ? '免登入檢視者可透過分享連結瀏覽；需要微調行程請按緊急解鎖。'
                      : '可以先「預覽畫面」確認排版，定案後再上鎖發佈並分享明信片連結！'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={handleEnterViewerPreview}
                    className="tot-btn tot-btn-yellow inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> 預覽畫面
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePublish}
                    className={`tot-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer ${
                      isPublished ? 'tot-btn-primary' : 'tot-btn-mint'
                    }`}
                  >
                    {isPublished ? (
                      <>
                        <Unlock className="w-3.5 h-3.5" /> 緊急解鎖
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" /> 上鎖並發佈
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2.5 border-t-2 border-dashed border-[#D5C4B1]">
                <input
                  type="text"
                  readOnly
                  value={buildShareUrl(project.shareToken)}
                  className="tot-input tot-font-hand flex-1 px-3 py-1.5 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(buildShareUrl(project.shareToken));
                    triggerToast(ok ? '已複製分享連結！' : '複製失敗', ok ? 'success' : 'error');
                  }}
                  className="tot-btn tot-btn-cream inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> 複製連結
                </button>
              </div>
              <div className="space-y-1.5 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-[#54453B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={project.showExpensesToViewers}
                    onChange={(e) =>
                      updateActiveProject((prev) => ({ ...prev, showExpensesToViewers: e.target.checked }))
                    }
                    className="rounded border-[#433730] accent-[#4EA898]"
                  />
                  <span>允許「免登入檢視者」唯讀瀏覽收據與分帳明細</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-[#54453B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(project.showDiscussionToViewers)}
                    onChange={(e) =>
                      updateActiveProject((prev) => ({ ...prev, showDiscussionToViewers: e.target.checked }))
                    }
                    className="rounded border-[#433730] accent-[#4EA898]"
                  />
                  <span>允許「免登入檢視者」唯讀瀏覽討論牆與聊天室（預設關閉，版面更清爽）</span>
                </label>
              </div>
            </div>

            {/* 邀請編輯者 Gmail 白名單 */}
            <div className="space-y-3">
              <h4 className="text-sm font-black text-[#433730] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#4EA898]" /> 編輯者 Gmail 邀請白名單
              </h4>
              <form onSubmit={handleAddEditor} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={inviteNameInput}
                  onChange={(e) => setInviteNameInput(e.target.value)}
                  placeholder="暱稱 (如: 小明)"
                  className="tot-input sm:col-span-3 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  required
                  value={inviteEmailInput}
                  onChange={(e) => setInviteEmailInput(e.target.value)}
                  placeholder="輸入受邀者 Gmail"
                  className="tot-input sm:col-span-6 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="tot-btn tot-btn-primary sm:col-span-3 px-3 py-2 rounded-xl text-xs font-black cursor-pointer"
                >
                  + 加入名單
                </button>
              </form>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FEF5DA] border border-[#E5B63A] text-xs">
                  <span className="font-bold text-[#433730]">🧑‍💻 管理員 ({project.adminEmail})</span>
                  <span className="text-[11px] text-[#C96318] font-black">擁有者</span>
                </div>
                {project.allowedEditors.length === 0 ? (
                  <p className="text-xs text-[#8A796C] text-center py-3">尚未新增其他編輯者</p>
                ) : (
                  project.allowedEditors.map((ed) => (
                    <div
                      key={ed.email}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FBF4E6] border border-[#D5C4B1] text-xs"
                    >
                      <span className="font-bold text-[#433730] truncate">
                        {ed.avatar} {ed.name} <span className="text-[#8A796C] font-normal">({ed.email})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEditor(ed.email)}
                        className="text-[#A63232] hover:bg-[#FAD4D0] p-1 rounded-lg transition cursor-pointer"
                        title="移除權限"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 3：模擬 Google 登入驗證身分
      -------------------------------------------------------------------- */}
      {showLoginModal && (
     <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
       <div className="tot-card max-w-sm w-full p-6 relative space-y-4">
         <button
           type="button"
           onClick={() => {
             setShowLoginModal(false);
             setLoginTargetProject(null);
           }}
           className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
         >
           <X className="w-4 h-4" />
         </button>
         <div className="space-y-1.5 pr-6">
           <h3 className="text-lg font-black text-[#433730] flex items-center gap-2">
             <LogIn className="w-5 h-5 text-[#D47022]" /> Google 帳號登入
           </h3>
           <p className="text-xs text-[#746358] leading-relaxed">
             {loginTargetProject
               ? `登入後系統會驗證你是否在「${loginTargetProject.title}」的編輯者白名單中。`
               : '登入你的 Google 帳號以管理或共同編輯旅遊手帳。'}
           </p>
         </div>

         {IS_LINE_IN_APP && (
           <div className="p-3 rounded-xl bg-[#FEF5DA] border border-[#E5B63A] text-xs font-bold text-[#855B0A]">
             偵測到你正在使用 LINE 內建瀏覽器，登入彈窗容易被擋住；建議點選單改用 Safari 或 Chrome 開啟。
           </div>
         )}

         <button
           type="button"
           disabled={isLoggingIn}
           onClick={handleGoogleLogin}
           className="tot-btn tot-btn-primary w-full py-3 rounded-2xl text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"
         >
           {isLoggingIn ? (
             <>
               <Loader2 className="w-4 h-4 animate-spin" /> 登入驗證中...
             </>
           ) : (
             <>
               <LogIn className="w-4 h-4" /> 使用 Google 帳號登入
             </>
           )}
         </button>
       </div>
     </div>
   )}

      {/* --------------------------------------------------------------------
          彈窗 4：新增／編輯討論牆卡片（限定張貼者本人）
      -------------------------------------------------------------------- */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePost}
            className="tot-card max-w-md w-full p-6 relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setShowPostModal(false);
                setEditingPostId(null);
              }}
              className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-[#433730] pr-8">
              {editingPostId ? '編輯我的靈感便利貼' : '貼上新靈感到討論牆'}
            </h3>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">分類標籤</label>
              <div className="flex flex-wrap gap-1.5">
                {POST_CATEGORIES.filter((c) => c !== '全部').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewPost((p) => ({ ...p, category: cat }))}
                    className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
                      newPost.category === cat
                        ? 'bg-[#433730] text-[#FBF4E6] border-[#433730]'
                        : 'bg-[#FFFEFA] text-[#5C4C42] border-[#C9B5A0]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">標題 *</label>
              <input
                type="text"
                required
                value={newPost.title}
                onChange={(e) => setNewPost((p) => ({ ...p, title: e.target.value }))}
                placeholder="例如：阿夫利柚子鹽拉麵 原宿店"
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">推薦原因／備註</label>
              <textarea
                rows={3}
                value={newPost.content}
                onChange={(e) => setNewPost((p) => ({ ...p, content: e.target.value }))}
                placeholder="必吃菜單、排隊攻略或想提醒大家的小驚喜..."
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">
                Google Maps 或參考連結（選填）
              </label>
              <input
                type="url"
                value={newPost.link}
                onChange={(e) => setNewPost((p) => ({ ...p, link: e.target.value }))}
                placeholder="https://maps.google.com/..."
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="tot-btn tot-btn-primary w-full py-2.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              {editingPostId ? '儲存修改' : '貼上便利貼'}
            </button>
          </form>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 5：討論牆卡片「一鍵轉入行程」確認視窗
      -------------------------------------------------------------------- */}
      {promotePostTarget && project && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="tot-card max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-black text-[#433730] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D47022]" /> 加入確定行程
            </h3>
            <p className="text-xs text-[#6B5B50] leading-relaxed">
              要把「<strong className="text-[#433730]">{promotePostTarget.title}</strong>」排進哪一天的行程裡呢？
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">選擇天數與日期</label>
                <select
                  value={promoteDay}
                  onChange={(e) => setPromoteDay(Number(e.target.value))}
                  className="tot-input w-full px-3 py-2 text-sm"
                >
                  {project.itinerary.map((d) => (
                    <option key={d.day} value={d.day}>
                      Day {d.day} · {d.date}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">預計時間</label>
                <input
                  type="time"
                  value={promoteTime}
                  onChange={(e) => setPromoteTime(e.target.value)}
                  className="tot-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">
                預估交通時間（選填，之後也能編輯）
              </label>
              <input
                type="text"
                value={promoteTransportTime}
                onChange={(e) => setPromoteTransportTime(e.target.value)}
                placeholder="例如：地鐵 15 分鐘 / 步行 8 分鐘"
                className="tot-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPromotePostTarget(null);
                  setPromoteTransportTime('');
                }}
                className="tot-btn tot-btn-cream flex-1 py-2 rounded-2xl text-sm font-bold cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmPromoteToItinerary}
                className="tot-btn tot-btn-mint flex-1 py-2 rounded-2xl text-sm font-black cursor-pointer"
              >
                確認加入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 6：新增／編輯確定行程（支援跨天移動、Google Maps、照片自動壓縮）
      -------------------------------------------------------------------- */}
      {showItineraryModal && project && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveItineraryItem}
            className="tot-card max-w-md w-full p-6 relative space-y-3.5 max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => {
                setShowItineraryModal(false);
                setEditingItinerary(null);
              }}
              className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-[#433730] pr-8">
              {editingItinerary ? '編輯確定行程' : '新增確定行程'}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">日期天數</label>
                <select
                  value={targetItineraryDay}
                  onChange={(e) => setTargetItineraryDay(Number(e.target.value))}
                  className="tot-input w-full px-3 py-2 text-sm"
                >
                  {project.itinerary.map((d) => (
                    <option key={d.day} value={d.day}>
                      Day {d.day} · {d.date}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">開始時間</label>
                <input
                  type="time"
                  value={newItineraryItem.time}
                  onChange={(e) => setNewItineraryItem((p) => ({ ...p, time: e.target.value }))}
                  className="tot-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">行程名稱 *</label>
                <input
                  type="text"
                  required
                  value={newItineraryItem.title}
                  onChange={(e) => setNewItineraryItem((p) => ({ ...p, title: e.target.value }))}
                  placeholder="例如：淺草寺雷門"
                  className="tot-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">分類</label>
                <select
                  value={newItineraryItem.category}
                  onChange={(e) => setNewItineraryItem((p) => ({ ...p, category: e.target.value }))}
                  className="tot-input w-full px-2.5 py-2 text-sm"
                >
                  {POST_CATEGORIES.filter((c) => c !== '全部').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">預估交通時間</label>
              <input
                type="text"
                value={newItineraryItem.transportTime}
                onChange={(e) => setNewItineraryItem((p) => ({ ...p, transportTime: e.target.value }))}
                placeholder="例如：JR 山手線 12 分鐘 / 步行 6 分鐘"
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">預估費用（選填）</label>
                <input
                  type="number"
                  min="0"
                  value={newItineraryItem.cost}
                  onChange={(e) => setNewItineraryItem((p) => ({ ...p, cost: e.target.value }))}
                  placeholder="0"
                  className="tot-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">幣別</label>
                <select
                  value={newItineraryItem.currency}
                  onChange={(e) => setNewItineraryItem((p) => ({ ...p, currency: e.target.value }))}
                  className="tot-input w-full px-2.5 py-2 text-sm"
                >
                  {Object.keys(CURRENCY_META).map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">
                Google Maps 分享連結（手動貼上）
              </label>
              <input
                type="url"
                value={newItineraryItem.mapUrl}
                onChange={(e) => setNewItineraryItem((p) => ({ ...p, mapUrl: e.target.value }))}
                placeholder="https://maps.google.com/..."
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            {/* 圖片上傳（自動拍立得壓縮） */}
            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1.5">
                上傳拍立得照片（會自動在前端壓縮）
              </label>
              <label className="tot-btn tot-btn-cream inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                {isCompressingPhoto ? (
                  <>壓縮處理中...</>
                ) : (
                  <>
                    <Camera className="w-4 h-4 text-[#D47022]" /> 選擇照片上傳
                  </>
                )}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>

              {newItineraryItem.photoUrl && (
                <div className="mt-3 relative inline-block tot-polaroid">
                  <img
                    src={newItineraryItem.photoUrl}
                    alt="預覽"
                    className="rounded-[2px] max-h-32 object-cover border border-[#D5C4B1]"
                  />
                  <button
                    type="button"
                    onClick={() => setNewItineraryItem((p) => ({ ...p, photoUrl: '' }))}
                    className="absolute -top-2.5 -right-2.5 p-1 rounded-full bg-[#433730] hover:bg-[#9E2A2B] text-[#FFFEFA] border border-[#FFFEFA] transition cursor-pointer"
                    title="移除照片"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">備註</label>
              <textarea
                rows={2}
                value={newItineraryItem.notes}
                onChange={(e) => setNewItineraryItem((p) => ({ ...p, notes: e.target.value }))}
                placeholder="訂位編號、必吃必買筆記..."
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="tot-btn tot-btn-primary w-full py-2.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              {editingItinerary ? '儲存修改' : '儲存行程'}
            </button>
          </form>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 7：編輯重要資訊置頂區
      -------------------------------------------------------------------- */}
      {showPinnedModal && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePinnedInfo}
            className="tot-card max-w-md w-full p-6 relative space-y-3.5 max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setShowPinnedModal(false)}
              className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-[#433730] pr-8">編輯登機證重要資訊</h3>
            {[
              { key: 'flightOut', label: '去程航班資訊' },
              { key: 'flightIn', label: '回程航班資訊' },
              { key: 'hotelName', label: '飯店名稱' },
              { key: 'hotelAddress', label: '飯店地址（附一鍵複製）' },
              { key: 'hotelPhone', label: '飯店電話' },
              { key: 'emergencyContact', label: '緊急聯絡電話' },
              { key: 'insuranceNo', label: '旅平險單號' }
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">{field.label}</label>
                <input
                  type="text"
                  value={pinnedForm[field.key] || ''}
                  onChange={(e) => setPinnedForm((p) => ({ ...p, [field.key]: e.target.value }))}
                  className="tot-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            ))}
            <button
              type="submit"
              className="tot-btn tot-btn-primary w-full py-2.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              儲存重要資訊
            </button>
          </form>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 8：新增／編輯記帳項目（多幣別・均分/自訂分攤）
      -------------------------------------------------------------------- */}
      {showExpenseModal && project && (
        <div className="fixed inset-0 z-50 bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveExpense}
            className="tot-card max-w-md w-full p-6 relative space-y-3.5 max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => {
                setShowExpenseModal(false);
                setEditingExpenseId(null);
              }}
              className="tot-btn tot-btn-cream absolute top-4 right-4 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-black text-[#433730] pr-8">
              {editingExpenseId ? '編輯小收據' : '記一張新收據'}
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'prepaid', label: '行前預付' },
                { id: 'trip', label: '旅途現場' }
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setExpenseForm((p) => ({ ...p, stage: st.id }))}
                  className={`py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                    expenseForm.stage === st.id
                      ? 'bg-[#433730] text-[#FBF4E6] border-[#433730]'
                      : 'bg-[#FBF4E6] text-[#5C4C42] border-[#C9B5A0]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">花費項目 *</label>
                <input
                  type="text"
                  required
                  value={expenseForm.title}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="例如：新宿燒肉晚餐"
                  className="tot-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">分類</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, category: e.target.value }))}
                  className="tot-input w-full px-2.5 py-2 text-sm"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">金額 *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, amount: e.target.value }))}
                  placeholder="輸入金額"
                  className="tot-input tot-font-hand w-full px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">幣別</label>
                <select
                  value={expenseForm.currency}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, currency: e.target.value }))}
                  className="tot-input w-full px-2.5 py-2 text-sm"
                >
                  {Object.keys(CURRENCY_META).map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {expenseForm.amount && expenseForm.currency !== 'TWD' && (
              <p className="tot-font-hand text-xs text-[#C96318] font-bold">
                依目前匯率約換算：NT${' '}
                {Math.round(
                  Number(expenseForm.amount) *
                    (project.exchangeRates?.[expenseForm.currency] ??
                      CURRENCY_META[expenseForm.currency]?.defaultRate ??
                      1)
                ).toLocaleString()}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">付款人</label>
                <select
                  value={expenseForm.paidBy}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, paidBy: e.target.value }))}
                  className="tot-input w-full px-3 py-2 text-sm"
                >
                  {project.members.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C4C42] mb-1">日期</label>
                <input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, date: e.target.value }))}
                  className="tot-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* 分攤方式 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#5C4C42]">分攤方式</label>
                <div className="flex items-center gap-1 bg-[#FBF4E6] border border-[#C9B5A0] p-0.5 rounded-xl text-[11px]">
                  <button
                    type="button"
                    onClick={() => setExpenseForm((p) => ({ ...p, splitMode: 'equal' }))}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      expenseForm.splitMode === 'equal'
                        ? 'bg-[#FFFEFA] text-[#433730] border border-[#433730]'
                        : 'text-[#7A6A5F]'
                    }`}
                  >
                    均分
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpenseForm((p) => ({ ...p, splitMode: 'custom' }))}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      expenseForm.splitMode === 'custom'
                        ? 'bg-[#FFFEFA] text-[#433730] border border-[#433730]'
                        : 'text-[#7A6A5F]'
                    }`}
                  >
                    自訂金額
                  </button>
                </div>
              </div>

              {expenseForm.splitMode === 'equal' ? (
                <div className="flex flex-wrap gap-1.5">
                  {project.members.map((m) => {
                    const selected = expenseForm.participants.includes(m.name);
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => handleToggleParticipant(m.name)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                          selected
                            ? 'bg-[#E1F4EE] text-[#286357] border-[#4EA898]'
                            : 'bg-[#FBF4E6] text-[#9A8A7D] border-[#D5C4B1]'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        {m.avatar} {m.name}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2 bg-[#FBF4E6] border-2 border-dashed border-[#C9B5A0] p-3 rounded-2xl">
                  {project.members.map((m) => (
                    <div key={m.name} className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#433730]">
                        {m.avatar} {m.name}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={expenseForm.customSplits[m.name] ?? ''}
                        onChange={(e) =>
                          setExpenseForm((p) => ({
                            ...p,
                            customSplits: { ...p.customSplits, [m.name]: e.target.value }
                          }))
                        }
                        placeholder="0"
                        className="tot-input tot-font-hand w-28 px-2.5 py-1 text-right font-bold"
                      />
                    </div>
                  ))}
                  <div className="tot-font-hand text-xs font-bold text-right text-[#6B5B50] pt-1 border-t border-dashed border-[#C9B5A0]">
                    已分配：
                    {Object.values(expenseForm.customSplits).reduce((acc, v) => acc + (Number(v) || 0), 0)} / 總額{' '}
                    {expenseForm.amount || 0} {expenseForm.currency}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C4C42] mb-1">備註（選填）</label>
              <input
                type="text"
                value={expenseForm.notes}
                onChange={(e) => setExpenseForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="刷卡優惠、付款明細..."
                className="tot-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="tot-btn tot-btn-primary w-full py-2.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              {editingExpenseId ? '儲存收據修改' : '新增這張收據'}
            </button>
          </form>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 9：拍立得照片放大檢視 (Lightbox)
      -------------------------------------------------------------------- */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-[#433730]/82 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-2xl w-full space-y-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="tot-btn tot-btn-cream absolute -top-11 right-0 p-2 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-[#FFFEFA] p-3 pb-5 rounded-xl border-2 border-[#433730] shadow-[6px_6px_0_#241C17]">
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                className="w-full max-h-[75vh] object-contain rounded-md bg-[#FBF4E6]"
              />
              <p className="text-center text-sm text-[#433730] font-black mt-3">{lightboxPhoto.title}</p>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------
          彈窗 10：自訂確認視窗（取代 browser confirm()）
      -------------------------------------------------------------------- */}
      {confirmState && (
        <div className="fixed inset-0 z-[60] bg-[#433730]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="tot-card max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-black text-[#433730] flex items-center gap-2">
              <AlertCircle className={`w-5 h-5 ${confirmState.danger ? 'text-[#B83B52]' : 'text-[#D47022]'}`} />
              {confirmState.title}
            </h3>
            <p className="text-sm text-[#6B5B50] leading-relaxed">{confirmState.message}</p>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="tot-btn tot-btn-cream flex-1 py-2.5 rounded-2xl text-sm font-bold cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmState.onConfirm}
                className={`tot-btn flex-1 py-2.5 rounded-2xl text-sm font-black cursor-pointer ${
                  confirmState.danger ? 'tot-btn-danger' : 'tot-btn-primary'
                }`}
              >
                {confirmState.confirmLabel || '確認'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------
          全域 Toast 貼紙通知（取代 browser alert()）
      -------------------------------------------------------------------- */}
      {toast && (
        <div className="fixed top-16 right-4 z-[70] max-w-xs sm:max-w-sm tot-toast">
          <div
            className={`px-4 py-3 rounded-2xl border-2 border-[#433730] shadow-[3px_3px_0_#433730] text-sm font-bold flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-[#FAD4D0] text-[#7F2622]' : 'bg-[#FEF5DA] text-[#433730]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CrayonStarIcon className="w-4 h-4 shrink-0" color="#F6C453" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
