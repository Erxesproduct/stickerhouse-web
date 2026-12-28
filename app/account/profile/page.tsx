'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

interface SavedAddress {
  id: string;
  label: string;
  district: string;
  address: string;
}

export default function AccountProfilePage() {
  const { user, authLoaded, refreshUser, showToast } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [newLabel, setNewLabel] = useState('Гэр');
  const [newDistrict, setNewDistrict] = useState('Хан-Уул дүүрэг');
  const [newAddress, setNewAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      setAddresses(user.addresses ?? []);
    }
  }, [user]);

  if (!authLoaded) {
    return <div className="max-w-4xl mx-auto p-12 text-center text-sm text-[#5A6B82]">Ачааллаж байна...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-[#27364D]">Профайл засахын тулд нэвтэрнэ үү</h1>
        <Link href="/account" className="wonder-btn-primary inline-block px-6 py-3 text-sm">
          Нэвтрэх
        </Link>
      </div>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, addresses }),
      });
      if (res.ok) {
        await refreshUser();
        showToast({ title: 'Профайл хадгалагдлаа!', type: 'info' });
      }
    } finally {
      setSaving(false);
    }
  }

  function addAddress() {
    if (newAddress.trim().length < 4) return;
    setAddresses((prev) => [
      ...prev,
      { id: `addr-${Date.now()}`, label: newLabel, district: newDistrict, address: newAddress.trim() },
    ]);
    setNewAddress('');
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div>
        <Link href="/account" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3E8EC2] mb-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Миний булан руу буцах
        </Link>
        <h1 className="font-display font-black text-3xl text-[#27364D]">Профайл &amp; Хадгалсан хаягууд</h1>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-[2rem] border-2 border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pf-name" className="block text-xs font-bold text-[#4D6078] mb-1">
              Овог, нэр
            </label>
            <input
              id="pf-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pf-phone" className="block text-xs font-bold text-[#4D6078] mb-1">
              Утас
            </label>
            <input
              id="pf-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-3">
          <h2 className="font-display font-extrabold text-base text-[#27364D]">Хадгалсан хүргэлтийн хаягууд</h2>
          {addresses.map((addr) => (
            <div key={addr.id} className="rounded-2xl bg-[#FAFAF7] border border-slate-200 p-3.5 flex items-center justify-between gap-3">
              <div className="text-sm">
                <span className="font-extrabold text-[#27364D]">{addr.label}</span> · {addr.district}
                <p className="text-xs text-[#5A6B82]">{addr.address}</p>
              </div>
              <button
                type="button"
                onClick={() => setAddresses((prev) => prev.filter((a) => a.id !== addr.id))}
                className="p-2 text-slate-400 hover:text-[#D45E53]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Нэршил (Гэр/Ажил)"
              className="px-3.5 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newDistrict}
              onChange={(e) => setNewDistrict(e.target.value)}
              placeholder="Дүүрэг"
              className="px-3.5 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
            />
            <button
              type="button"
              onClick={addAddress}
              className="px-3.5 py-2.5 rounded-xl bg-[#E8F6FE] text-[#1D4E72] text-xs font-extrabold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Хаяг нэмэх
            </button>
          </div>
          <input
            type="text"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder="Дэлгэрэнгүй хаяг (Хороо, байр, тоот...)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF7] border border-slate-200 text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="wonder-btn-primary px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Хадгалж байна...' : 'Өөрчлөлт хадгалах'}
        </button>
      </form>
    </div>
  );
}
