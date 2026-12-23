"use client";

import { useState, useEffect } from "react";
import { Star, MapPin, Phone, Mail } from "lucide-react";

export default function AdDetailPage({ params }) {
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchAd();
  }, [params.id]);

  const fetchAd = async () => {
    try {
      const response = await fetch(`/api/ads/${params.id}`);
      const data = await response.json();
      setAd(data.ad);
    } catch (error) {
      console.error("Error fetching ad:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-white flex items-center justify-center font-['Inter']"
      >
        <div className="text-gray-500">جاري التحميل...</div>
      </div>
    );
  }

  if (!ad) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-white flex items-center justify-center font-['Inter']"
      >
        <div className="text-gray-500">لم يتم العثور على الإعلان</div>
      </div>
    );
  }

  const images = ad.images || [];
  const formatPrice = (price, currency) => {
    if (!price) return "السعر عند الاتفاق";
    return `${price} ${currency}`;
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 font-['Inter']">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <a
            href="/"
            className="text-2xl font-semibold text-gray-900 tracking-tight"
          >
            الوسيط
          </a>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            {images.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="aspect-video bg-gray-100">
                  <img
                    src={images[selectedImage]}
                    alt={ad.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {images.length > 1 && (
                  <div className="p-4 flex gap-2 overflow-x-auto">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                          selectedImage === idx
                            ? "border-blue-600"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <img
                          src={img}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Details */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-2">
                    {ad.title}
                  </h1>
                  {ad.category_name && (
                    <span className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700">
                      {ad.category_name}
                    </span>
                  )}
                </div>
                {ad.rating > 0 && (
                  <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-full px-3 py-1">
                    <Star
                      size={16}
                      className="text-yellow-500 fill-yellow-500"
                    />
                    <span className="text-sm font-semibold text-gray-900">
                      {ad.rating}
                    </span>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="text-2xl font-semibold text-gray-900 mb-4">
                  {formatPrice(ad.price, ad.currency)}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {ad.description}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                معلومات الاتصال
              </h2>

              <div className="space-y-3">
                {ad.user_name && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">
                        {ad.user_name.charAt(0)}
                      </span>
                    </div>
                    <span className="text-sm text-gray-900">
                      {ad.user_name}
                    </span>
                  </div>
                )}

                {ad.user_phone && (
                  <a
                    href={`tel:${ad.user_phone}`}
                    className="flex items-center gap-3 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <Phone size={16} />
                    {ad.user_phone}
                  </a>
                )}

                {ad.user_email && (
                  <a
                    href={`mailto:${ad.user_email}`}
                    className="flex items-center gap-3 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <Mail size={16} />
                    {ad.user_email}
                  </a>
                )}
              </div>

              <button className="w-full mt-6 bg-blue-600 text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                اتصل الآن
              </button>
            </div>

            {/* Info */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                معلومات الإعلان
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">تاريخ النشر</span>
                  <span className="text-gray-900">
                    {new Date(ad.created_at).toLocaleDateString("ar")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">رقم الإعلان</span>
                  <span className="text-gray-900">#{ad.id}</span>
                </div>
                {ad.status === "featured" && (
                  <div className="pt-3 border-t border-gray-200">
                    <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-xs font-medium">
                      إعلان مميز
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
