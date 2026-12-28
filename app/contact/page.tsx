'use client';

import React, { useState } from 'react';
import { CheckCircle2, Facebook, Instagram, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

export default function ContactPage() {
  const { showToast } = useStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('sticker_order');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, email, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({ title: data.error || 'Алдаа гарлаа', type: 'error' });
        return;
      }
      setSent(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
      showToast({ title: 'Таны зурвас амжилттай илгээгдлээ!', type: 'info' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#5CA8D6]">Бидэнтэй холбогдох</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-[#27364D] mt-1">Холбоо барих</h1>
        <p className="text-sm text-[#5A6B82] mt-1">
          Цэцэрлэгийн хүүхдийн таних тэмдэг, анги хамт олны захиалга, хувийн нэрийн стикер болон байгууллагын B2B
          стикерийн үнийн саналын талаар холбогдоорой.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Verified Contact Info */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-[2rem] border-2 border-[#BFE3F8] p-6 space-y-4 shadow-sm">
            <h2 className="font-display font-black text-xl text-[#27364D]">Албан ёсны мэдээлэл</h2>
            <div className="space-y-3.5 text-sm text-[#4D6078]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF6D8] text-[#B57B00] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-[#27364D]">Захиалгын утас: 8817-8700</p>
                  <p className="text-xs text-[#5A6B82]">Ажлын цагийг эзэмшигч баталгаажуулна</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#E5F7EE] text-[#1D7A4C] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-[#27364D]">И-мэйл</p>
                  <a href="mailto:stickerhousemongolia@gmail.com" className="text-xs text-[#3E8EC2] hover:underline">
                    stickerhousemongolia@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EAF6FE] text-[#1D5B85] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-[#27364D]">Байршил</p>
                  <p className="text-xs text-[#5A6B82]">
                    Улаанбаатар хот, Монгол Улс (Салбарын дэлгэрэнгүй хаягийг эзэмшигч админаас шинэчилнэ)
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
              <a
                href="https://www.facebook.com/stickerhousemongolia"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E8F6FE] text-[#1D4E72] text-xs font-extrabold hover:bg-[#D5EEFC] transition"
              >
                <Facebook className="w-4 h-4" /> Facebook
              </a>
              <a
                href="https://www.instagram.com/stickerhousemongolia"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FDECEA] text-[#A8382F] text-xs font-extrabold hover:bg-[#FAD7D3] transition"
              >
                <Instagram className="w-4 h-4" /> Instagram
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-[2rem] border-2 border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <h2 className="font-display font-black text-xl text-[#27364D] mb-4">Зурвас илгээх</h2>

          {sent ? (
            <div className="rounded-2xl bg-[#E5F7EE] border border-[#BFE8D0] p-6 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-[#1D7A4C] mx-auto" />
              <p className="font-display font-black text-lg text-[#155736]">Таны зурвас бүртгэгдлээ!</p>
              <p className="text-sm text-[#1C6B45]">
                Манай баг таны илгээсэн мэдээлэлтэй танилцаад удахгүй холбогдох болно.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 wonder-btn-outline px-5 py-2 text-xs"
              >
                Дахин зурвас бичих
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ct-name" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Таны нэр *
                  </label>
                  <input
                    id="ct-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Овог, нэр"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ct-phone" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Утасны дугаар *
                  </label>
                  <input
                    id="ct-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="88112233"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ct-email" className="block text-xs font-bold text-[#4D6078] mb-1">
                    И-мэйл (заавал биш)
                  </label>
                  <input
                    id="ct-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ct-topic" className="block text-xs font-bold text-[#4D6078] mb-1">
                    Сэдэв
                  </label>
                  <select
                    id="ct-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                  >
                    <option value="sticker_order">Цэцэрлэгийн таних тэмдэг / Стикер захиалга</option>
                    <option value="class_bulk">Анги хамт олны бөөн захиалга</option>
                    <option value="custom_photo">Өөрийн зурагтай стикер</option>
                    <option value="b2b">Байгууллагын B2B лого стикер</option>
                    <option value="general">Бусад асуулт</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ct-msg" className="block text-xs font-bold text-[#4D6078] mb-1">
                  Зурвас *
                </label>
                <textarea
                  id="ct-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Таны асуулт эсвэл захиалгын мэдээлэл..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAFAF7] border border-slate-200 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="wonder-btn-primary px-6 py-3.5 text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Илгээж байна...' : 'Зурвас илгээх'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
