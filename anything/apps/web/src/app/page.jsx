"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import useUser from "@/utils/useUser";

export default function HomePage() {
  const { data: user } = useUser();
  const [categories, setCategories] = useState([]);
  const [ads, setAds] = useState([]);
  const [banners, setBanners] = useState({ header: [], footer: [] });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [layout, setLayout] = useState("grid");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchAds();
    fetchBanners();
  }, [selectedCategory, searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchAds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.append("category", selectedCategory);
      if (searchQuery) params.append("search", searchQuery);
      params.append("layout", layout);

      const response = await fetch(`/api/ads?${params}`);
      const data = await response.json();
      setAds(data.ads || []);
    } catch (error) {
      console.error("Error fetching ads:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBanners = async () => {
    try {
      const response = await fetch("/api/admin/banners?active=true");
      const data = await response.json();
      const header = data.banners?.filter((b) => b.position === "header") || [];
      const footer = data.banners?.filter((b) => b.position === "footer") || [];
      setBanners({ header, footer });
    } catch (error) {
      console.error("Error fetching banners:", error);
    }
  };

  const formatPrice = (price, currency) => {
    if (!price) return "السعر عند الاتفاق";
    return `${price} ${currency}`;
  };

  return (
    <div dir="rtl" className="min-h-screen bg-white font-['Inter']">
      {/* Header Banners */}
      {banners.header.length > 0 && (
        <div className="bg-gray-50 border-b border-gray-200">
          <div className="max-w-7xl mx-auto py-4 px-4">
            <div className="flex gap-4 overflow-x-auto">
              {banners.header.map((banner) => (
                <a
                  key={banner.id}
                  href={banner.link_url || "#"}
                  className="flex-shrink-0 rounded-lg overflow-hidden border border-gray-200"
                >
                  <img
                    src={banner.image_url}
                    alt="إعلان"
                    className="h-24 w-auto object-cover"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
                الوسيط
              </h1>
              <a
                href="/ads/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                أضف إعلانك
              </a>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <a
                    href="/profile"
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    {user.name || user.email}
                  </a>
                  <a
                    href="/account/logout"
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    تسجيل الخروج
                  </a>
                </>
              ) : (
                <>
                  <a
                    href="/account/signin"
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    تسجيل الدخول
                  </a>
                  <a
                    href="/account/signup"
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    حساب جديد
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Search & Filters */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="relative mb-6">
            <input
              type="text"
              placeholder="ابحث عن خدمة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pr-12 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                !selectedCategory
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300"
              }`}
            >
              الكل
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.slug)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap inline-flex items-center gap-2 transition-colors ${
                  selectedCategory === category.slug
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300"
                }`}
              >
                <span>{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>

          {/* Layout Toggle */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setLayout("grid")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                layout === "grid"
                  ? "bg-blue-50 text-blue-600"
                  : "bg-white border border-gray-200 text-gray-600"
              }`}
            >
              شبكة
            </button>
            <button
              onClick={() => setLayout("horizontal")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                layout === "horizontal"
                  ? "bg-blue-50 text-blue-600"
                  : "bg-white border border-gray-200 text-gray-600"
              }`}
            >
              أفقي
            </button>
          </div>
        </div>
      </div>

      {/* Ads Grid/Horizontal */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12 text-gray-500">جاري التحميل...</div>
        ) : ads.length === 0 ? (
          <div className="text-center py-12 text-gray-500">لا توجد إعلانات</div>
        ) : (
          <div
            className={
              layout === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                : "flex flex-col gap-4"
            }
          >
            {ads.map((ad) => (
              <a
                key={ad.id}
                href={`/ads/${ad.id}`}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors"
              >
                {ad.images && ad.images.length > 0 && (
                  <div className={layout === "grid" ? "h-48" : "h-64"}>
                    <img
                      src={ad.images[0]}
                      alt={ad.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-base font-semibold text-gray-900 line-clamp-2">
                      {ad.title}
                    </h3>
                    {ad.status === "featured" && (
                      <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                        مميز
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {ad.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatPrice(ad.price, ad.currency)}
                    </span>
                    {ad.rating > 0 && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">
                          {ad.rating}
                        </span>
                        <span className="text-yellow-500">⭐</span>
                      </div>
                    )}
                  </div>
                  {ad.category_name && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <span className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700">
                        {ad.category_name}
                      </span>
                    </div>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Footer Banners */}
      {banners.footer.length > 0 && (
        <div className="bg-gray-50 border-t border-gray-200 mt-12">
          <div className="max-w-7xl mx-auto py-8 px-4">
            <div className="flex gap-4 overflow-x-auto">
              {banners.footer.map((banner) => (
                <a
                  key={banner.id}
                  href={banner.link_url || "#"}
                  className="flex-shrink-0 rounded-lg overflow-hidden border border-gray-200"
                >
                  <img
                    src={banner.image_url}
                    alt="إعلان"
                    className="h-32 w-auto object-cover"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-sm text-gray-500">
            © 2025 الوسيط - جميع الحقوق محفوظة
          </div>
        </div>
      </footer>
    </div>
  );
}
