'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, KeyRound, LogOut, Package, ShieldCheck, User, UserPlus } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

export default function AccountPage() {
  const { user, authLoaded, refreshUser, refreshCart, refreshWishlist, logout, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register fields (double password, NO OTP)
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Recovery fields
  const [recEmail, setRecEmail] = useState('');
  const [recPhone, setRecPhone] = useState('');
  const [recPass, setRecPass] = useState('');
  const [recConfirm, setRecConfirm] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Нэвтрэхэд алдаа гарлаа.');
        return;
      }
      await refreshUser();
      await refreshCart();
      await refreshWishlist();
      showToast({ title: `Тавтай морил, ${data.user.fullName}!`, type: 'info' });
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (regPass !== regConfirm) {
      setError('Хоёр удаа оруулсан нууц үг таарахгүй байна.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          password: regPass,
          confirmPassword: regConfirm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Бүртгүүлэхэд алдаа гарлаа.');
        return;
      }
      await refreshUser();
      await refreshCart();
      await refreshWishlist();
      showToast({ title: 'Бүртгэл амжилттай үүслээ!', type: 'info' });
    } finally {
      setBusy(false);
    }
  }

  async function handleRecover(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: recEmail,
          phone: recPhone,
          newPassword: recPass,
          confirmPassword: recConfirm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Алдаа гарлаа.');
        return;
      }
      setSuccessMsg(data.message);
      setMode('login');
    } finally {
      setBusy(false);
    }
  }

  if (!authLoaded) {
    return <div className="max-w-4xl mx-auto p-12 text-center text-sm text-[#5A6B82]">Ачааллаж байна...</div>;
  }

  if (user) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="rounded-[2rem] bg-gradient-to-r from-[#E8F6FE] via-white to-[#FFF7DA] border-2 border-[#BFE3F8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase text-[#3E8EC2]">Миний булан</span>
            <h1 className="font-display font-black text-3xl text-[#27364D] mt-1">{user.fullName}</h1>
            <p className="text-sm text-[#5A6B82]">
              {user.email} · {user.phone}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {user.role === 'admin' && (
              <Link href="/admin" className="wonder-btn-sun px-5 py-2.5 text-xs inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Админ самбар
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="wonder-btn-outline px-5 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Гарах
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link href="/account/orders" className="wonder-card p-6 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#E8F6FE] text-[#3E8EC2] flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <h2 className="font-display font-extrabold text-lg text-[#27364D]">Миний захиалгууд</h2>
            <p className="text-xs text-[#5A6B82]">Бүх захиалгын түүх, төлбөрийн төлөв болон хүргэлтийн явц харах.</p>
          </Link>

          <Link href="/account/profile" className="wonder-card p-6 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#E5F7EE] text-[#1D7A4C] flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <h2 className="font-display font-extrabold text-lg text-[#27364D]">Профайл &amp; Хаягууд</h2>
            <p className="text-xs text-[#5A6B82]">Хувийн мэдээлэл, хадгалсан хүргэлтийн хаяг болон нууц үг шинэчлэх.</p>
          </Link>

          <Link href="/wishlist" className="wonder-card p-6 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FDECEA] text-[#D45E53] flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="font-display font-extrabold text-lg text-[#27364D]">Хадгалсан бараа</h2>
            <p className="text-xs text-[#5A6B82]">Таалагдсан стикер болон бэлгүүдээ хурдан олох.</p>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-[2.25rem] border-2 border-[#BFE3F8] p-6 sm:p-8 shadow-xl space-y-6">
        <div className="text-center space-y-1">
          <h1 className="font-display font-black text-2xl sm:text-3xl text-[#27364D]">
            {mode === 'login' ? 'Нэвтрэх' : mode === 'register' ? 'Бүртгүүлэх' : 'Нууц үг сэргээх'}
          </h1>
          <p className="text-xs text-[#5A6B82]">
            OTP шаардахгүй энгийн бүртгэл · HTTP-only аюулгүй session
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 bg-[#FAFAF7] p-1.5 rounded-full border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-full text-xs font-display font-extrabold transition ${
              mode === 'login' ? 'bg-[#5CA8D6] text-white' : 'text-[#5A6B82]'
            }`}
          >
            Нэвтрэх
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-full text-xs font-display font-extrabold transition ${
              mode === 'register' ? 'bg-[#5CA8D6] text-white' : 'text-[#5A6B82]'
            }`}
          >
            Бүртгүүлэх
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('recover');
              setError('');
            }}
            className={`py-2 rounded-full text-xs font-display font-extrabold transition ${
              mode === 'recover' ? 'bg-[#5CA8D6] text-white' : 'text-[#5A6B82]'
            }`}
          >
            Сэргээх
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#FDECEA] border border-[#F39A91] p-3.5 text-xs font-bold text-[#A8382F]">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-2xl bg-[#E5F7EE] border border-[#BFE8D0] p-3.5 text-xs font-bold text-[#155736]">
            {successMsg}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="lg-id" className="block text-xs font-bold text-[#4D6078] mb-1">
                И-мэйл эсвэл утасны дугаар
              </label>
              <input
                id="lg-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lg-pass" className="block text-xs font-bold text-[#4D6078] mb-1">
                Нууц үг
              </label>
              <input
                id="lg-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
              />
            </div>
            <button type="submit" disabled={busy} className="wonder-btn-primary w-full py-3.5 text-sm cursor-pointer">
              {busy ? 'Нэвтэрч байна...' : 'Нэвтрэх'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label htmlFor="rg-name" className="block text-xs font-bold text-[#4D6078] mb-1">
                Овог, нэр *
              </label>
              <input
                id="rg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Бат-Эрдэнэ"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rg-phone" className="block text-xs font-bold text-[#4D6078] mb-1">
                  Утас *
                </label>
                <input
                  id="rg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="88112233"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label htmlFor="rg-email" className="block text-xs font-bold text-[#4D6078] mb-1">
                  И-мэйл *
                </label>
                <input
                  id="rg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="rg-pass" className="block text-xs font-bold text-[#4D6078] mb-1">
                Нууц үг (6+ тэмдэгт) *
              </label>
              <input
                id="rg-pass"
                type="password"
                required
                minLength={6}
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="rg-pass2" className="block text-xs font-bold text-[#4D6078] mb-1">
                Нууц үгээ давтаж оруулна уу *
              </label>
              <input
                id="rg-pass2"
                type="password"
                required
                minLength={6}
                value={regConfirm}
                onChange={(e) => setRegConfirm(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="wonder-btn-sun w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              {busy ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}
            </button>
          </form>
        )}

        {mode === 'recover' && (
          <form onSubmit={handleRecover} className="space-y-3.5">
            <input
              type="email"
              required
              value={recEmail}
              onChange={(e) => setRecEmail(e.target.value)}
              placeholder="Бүртгэлтэй и-мэйл *"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
            <input
              type="tel"
              required
              value={recPhone}
              onChange={(e) => setRecPhone(e.target.value)}
              placeholder="Бүртгэлтэй утасны дугаар *"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={recPass}
              onChange={(e) => setRecPass(e.target.value)}
              placeholder="Шинэ нууц үг (6+ тэмдэгт) *"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={recConfirm}
              onChange={(e) => setRecConfirm(e.target.value)}
              placeholder="Шинэ нууц үгээ давтах *"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="wonder-btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              {busy ? 'Шинэчилж байна...' : 'Нууц үг шинэчлэх'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
