"use client";

import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Users,
  FileText,
  Image,
  Settings,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

export default function AdminDashboard() {
  const { data: user, loading } = useUser();
  const [activeTab, setActiveTab] = useState("ads");
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAds: 0,
    pendingAds: 0,
    activeBanners: 0,
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const [usersRes, adsRes, bannersRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/ads"),
        fetch("/api/admin/banners"),
      ]);

      const users = await usersRes.json();
      const ads = await adsRes.json();
      const banners = await bannersRes.json();

      setStats({
        totalUsers: users.users?.length || 0,
        totalAds: ads.ads?.length || 0,
        pendingAds: ads.ads?.filter((a) => a.status === "pending").length || 0,
        activeBanners: banners.banners?.filter((b) => b.active).length || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  if (loading) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gray-50 flex items-center justify-center font-['Inter']"
      >
        <div className="text-gray-500">جاري التحميل...</div>
      </div>
    );
  }

  // Check if admin (you can enhance this check)
  const isAdmin =
    user?.email &&
    process.env.NEXT_PUBLIC_ADMIN_EMAILS?.split(",").includes(user.email);

  if (!user || !isAdmin) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gray-50 flex items-center justify-center font-['Inter']"
      >
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">
            غير مصرح
          </h1>
          <p className="text-gray-600 mb-6">
            ليس لديك صلاحية الوصول إلى لوحة الإدارة
          </p>
          <a
            href="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            العودة للصفحة الرئيسية
          </a>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 font-['Inter']">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
              لوحة الإدارة
            </h1>
            <a href="/" className="text-sm text-gray-600 hover:text-gray-900">
              العودة للموقع
            </a>
          </div>
        </div>
      </nav>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users size={20} className="text-gray-400" />
              <span className="text-sm text-gray-500">المستخدمون</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {stats.totalUsers}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-2">
              <FileText size={20} className="text-gray-400" />
              <span className="text-sm text-gray-500">الإعلانات</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {stats.totalAds}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock size={20} className="text-orange-500" />
              <span className="text-sm text-gray-500">قيد المراجعة</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {stats.pendingAds}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-2">
              <Image size={20} className="text-gray-400" />
              <span className="text-sm text-gray-500">البنرات النشطة</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {stats.activeBanners}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab("ads")}
                className={`px-6 py-4 text-sm font-medium border-b-2 -mb-[1px] transition-colors ${
                  activeTab === "ads"
                    ? "text-gray-900 border-blue-600"
                    : "text-gray-500 border-transparent hover:text-gray-700"
                }`}
              >
                الإعلانات
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-6 py-4 text-sm font-medium border-b-2 -mb-[1px] transition-colors ${
                  activeTab === "users"
                    ? "text-gray-900 border-blue-600"
                    : "text-gray-500 border-transparent hover:text-gray-700"
                }`}
              >
                المستخدمون
              </button>
              <button
                onClick={() => setActiveTab("banners")}
                className={`px-6 py-4 text-sm font-medium border-b-2 -mb-[1px] transition-colors ${
                  activeTab === "banners"
                    ? "text-gray-900 border-blue-600"
                    : "text-gray-500 border-transparent hover:text-gray-700"
                }`}
              >
                البنرات الإعلانية
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={`px-6 py-4 text-sm font-medium border-b-2 -mb-[1px] transition-colors ${
                  activeTab === "settings"
                    ? "text-gray-900 border-blue-600"
                    : "text-gray-500 border-transparent hover:text-gray-700"
                }`}
              >
                الإعدادات
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === "ads" && <AdsManager />}
            {activeTab === "users" && <UsersManager />}
            {activeTab === "banners" && <BannersManager />}
            {activeTab === "settings" && <SettingsManager />}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdsManager() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = async () => {
    try {
      const response = await fetch("/api/admin/ads");
      const data = await response.json();
      setAds(data.ads || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch("/api/admin/ads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      if (response.ok) {
        fetchAds();
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  if (loading)
    return (
      <div className="text-center py-8 text-gray-500">جاري التحميل...</div>
    );

  return (
    <div className="space-y-4">
      {ads.map((ad) => (
        <div key={ad.id} className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">{ad.title}</h3>
              <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                {ad.description}
              </p>
              <div className="flex gap-2 text-xs">
                <span className="text-gray-500">المستخدم: {ad.user_email}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-500">
                  التصنيف: {ad.category_name}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => updateStatus(ad.id, "approved")}
                className="bg-green-50 text-green-600 p-2 rounded-lg hover:bg-green-100 transition-colors"
                title="قبول"
              >
                <CheckCircle size={20} />
              </button>
              <button
                onClick={() => updateStatus(ad.id, "featured")}
                className="bg-blue-50 text-blue-600 p-2 rounded-lg hover:bg-blue-100 transition-colors"
                title="مميز"
              >
                ⭐
              </button>
              <button
                onClick={() => updateStatus(ad.id, "rejected")}
                className="bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100 transition-colors"
                title="رفض"
              >
                <XCircle size={20} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function UsersManager() {
  return (
    <div className="text-center py-12 text-gray-500">
      <Users size={48} className="mx-auto mb-4 text-gray-300" />
      <p>قريباً: إدارة المستخدمين</p>
      <a
        href="/admin/users"
        className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block"
      >
        الانتقال إلى صفحة إدارة المستخدمين المفصلة
      </a>
    </div>
  );
}

function BannersManager() {
  return (
    <div className="text-center py-12 text-gray-500">
      <Image size={48} className="mx-auto mb-4 text-gray-300" />
      <p>قريباً: إدارة البنرات الإعلانية</p>
      <a
        href="/admin/banners"
        className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block"
      >
        الانتقال إلى صفحة إدارة البنرات المفصلة
      </a>
    </div>
  );
}

function SettingsManager() {
  return (
    <div className="text-center py-12 text-gray-500">
      <Settings size={48} className="mx-auto mb-4 text-gray-300" />
      <p>قريباً: إعدادات النظام</p>
      <a
        href="/admin/settings"
        className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block"
      >
        الانتقال إلى صفحة الإعدادات المفصلة
      </a>
    </div>
  );
}
