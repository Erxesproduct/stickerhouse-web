'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Edit3, Minus, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { formatMnt } from '@/lib/constants';
import { useStore } from '@/components/StoreProvider';

export default function CartPage() {
  const { cartItems, subtotalMnt, hasQuoteItems, refreshCart, showToast } = useStore();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editClass, setEditClass] = useState('');

  async function updateQuantity(itemId: string, quantity: number) {
    setBusyId(itemId);
    try {
      await fetch(`/api/cart/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      await refreshCart();
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(itemId: string) {
    setBusyId(itemId);
    try {
      await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
      await refreshCart();
      showToast({ title: 'Бараа сагснаас хасагдлаа', type: 'info' });
    } finally {
      setBusyId(null);
    }
  }

  async function saveCustomization(itemId: string) {
    setBusyId(itemId);
    try {
      await fetch(`/api/cart/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customization: {
            childName: editName,
            classOrGroup: editClass,
          },
        }),
      });
      setEditingId(null);
      await refreshCart();
      showToast({ title: 'Стикерийн мэдээлэл шинэчлэгдлээ', type: 'info' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Sticker House Mongolia</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D] mt-1">Миний сагс</h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-[2rem] bg-white border-2 border-[#BFE3F8] p-10 sm:p-14 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-[#E8F6FE] text-[#5CA8D6] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="font-display font-black text-2xl text-[#27364D]">Таны сагс одоогоор хоосон байна</h2>
          <p className="text-sm text-[#5A6B82] max-w-md mx-auto">
            Цэцэрлэгийн хүүхдийн 60 төрлийн таних тэмдэг, хувийн нэртэй стикер эсвэл өөрийн загвараар стикерээ сонгон
            сагсандаа нэмээрэй.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/products/tsetserlegiin-tanih-temdeg" className="wonder-btn-sun px-6 py-3 text-sm">
              Таних тэмдэг захиалах
            </Link>
            <Link href="/stickers" className="wonder-btn-primary px-6 py-3 text-sm">
              Бүтээгдэхүүн үзэх
            </Link>
            <Link href="/create-sticker" className="wonder-btn-outline px-6 py-3 text-sm">
              Өөрийн загвараар
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 shadow-sm"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="w-full sm:w-28 h-40 sm:h-28 rounded-2xl overflow-hidden bg-[#F5F8FB] border border-slate-100 shrink-0"
                  >
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase text-[#5CA8D6]">Sticker House Mongolia</span>
                        <h3 className="font-display font-extrabold text-base text-[#27364D]">{item.name}</h3>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => removeItem(item.id)}
                        aria-label="Устгах"
                        className="p-2 rounded-full text-slate-400 hover:text-[#D45E53] hover:bg-[#FDECEA] transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Customization summary + uploaded artwork preview */}
                    {Object.keys(item.customization).length > 0 && !isEditing && (
                      <div className="rounded-2xl bg-[#F4FAFE] border border-[#BFE3F8]/70 px-3.5 py-2.5 text-xs text-[#35536E] flex flex-wrap items-center gap-x-4 gap-y-2">
                        {item.customization.symbolImage && (
                          <img
                            src={item.customization.symbolImage}
                            alt="Сонгосон таних тэмдэг"
                            className="w-10 h-10 object-contain shrink-0"
                          />
                        )}
                        {item.customization.uploadedFileUrl && (
                          <img
                            src={item.customization.uploadedFileUrl}
                            alt="Хавсаргасан зураг"
                            className="w-12 h-12 rounded-xl object-cover border border-[#5CA8D6] shrink-0"
                          />
                        )}
                        {item.customization.packageSizeLabel && (
                          <span>
                            <strong>Багц:</strong> {item.customization.packageSizeLabel}
                          </span>
                        )}
                        {item.customization.childName && (
                          <span>
                            <strong>Нэр / Бичвэр:</strong> {item.customization.childName}
                          </span>
                        )}
                        {item.customization.classOrGroup && (
                          <span>
                            <strong>Анги:</strong> {item.customization.classOrGroup}
                          </span>
                        )}
                        {item.customization.designName && (
                          <span>
                            <strong>Дүрс:</strong> {item.customization.designName}
                          </span>
                        )}
                        {item.customization.symbolPreference && (
                          <span>
                            <strong>Дүрс:</strong> {item.customization.symbolPreference}
                          </span>
                        )}
                        {item.customization.size && (
                          <span>
                            <strong>Хэмжээ:</strong> {item.customization.size}
                          </span>
                        )}
                        {item.customization.color && (
                          <span>
                            <strong>Өнгө:</strong> {item.customization.color}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Inline Edit Customization */}
                    {isEditing && (
                      <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD76A] p-3 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Хүүхдийн нэр"
                            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                          <input
                            type="text"
                            value={editClass}
                            onChange={(e) => setEditClass(e.target.value)}
                            placeholder="Анги / Бүлэг"
                            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => saveCustomization(item.id)}
                            className="px-3.5 py-1.5 rounded-full bg-[#5CA8D6] text-white text-xs font-bold"
                          >
                            Хадгалах
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3.5 py-1.5 rounded-full bg-slate-100 text-xs font-bold"
                          >
                            Болих
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-full border border-slate-200 bg-[#FAFAF7] p-0.5">
                          <button
                            type="button"
                            disabled={busyId === item.id || item.quantity <= 1}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Тоо хасах"
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white disabled:opacity-40"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-display font-black text-sm">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Тоо нэмэх"
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditName(item.customization.childName ?? '');
                              setEditClass(item.customization.classOrGroup ?? '');
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#3E8EC2] hover:underline"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Нэр засах
                          </button>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="font-display font-black text-lg text-[#27364D]">
                          {item.isQuoteItem ? 'Үнийн санал авах' : formatMnt(item.lineTotalMnt)}
                        </p>
                        {!item.isQuoteItem && item.quantity > 1 && (
                          <p className="text-[11px] text-[#5A6B82]">Нэгж: {formatMnt(item.unitPriceMnt)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white rounded-[2rem] border-2 border-[#BFE3F8] p-6 shadow-md space-y-5 sticky top-24">
            <h2 className="font-display font-black text-xl text-[#27364D] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#E5A313]" /> Захиалгын дүн
            </h2>
            <div className="space-y-2.5 text-sm border-b border-slate-100 pb-4">
              <div className="flex justify-between gap-2">
                <span className="text-[#5A6B82]">Барааны нийлбэр</span>
                <span className="font-display font-extrabold text-[#27364D]">
                  {subtotalMnt > 0 ? formatMnt(subtotalMnt) : 'Үнийн санал авах'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5A6B82]">Хүргэлт</span>
                <span className="font-bold text-[#3E8EC2] text-xs text-right">Баталгаажуулахад тодорхой болно</span>
              </div>
            </div>

            {hasQuoteItems && (
              <div className="rounded-2xl bg-[#FFF7DA] border border-[#FFD76A] p-3.5 text-xs text-[#704C00] leading-relaxed">
                Таны сагсанд үнийн санал авдаг бүтээгдэхүүн байна. Захиалгаа илгээсний дараа менежер (8817-8700)
                холбогдож яг дүнг баталгаажуулна.
              </div>
            )}

            <div className="flex justify-between items-baseline">
              <span className="font-display font-extrabold text-base text-[#27364D]">Урьдчилсан дүн</span>
              <span className="font-display font-black text-xl text-[#27364D]">
                {subtotalMnt > 0 ? formatMnt(subtotalMnt) : 'Үнийн санал авах'}
              </span>
            </div>

            <Link
              href="/checkout"
              className="wonder-btn-primary w-full py-3.5 px-6 text-sm sm:text-base inline-flex items-center justify-center gap-2"
            >
              Захиалга баталгаажуулах <ArrowRight className="w-4 h-4" />
            </Link>

            <Link href="/stickers" className="block text-center text-xs font-extrabold text-[#3E8EC2] hover:underline">
              Худалдан авалтаа үргэлжлүүлэх
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
