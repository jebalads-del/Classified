"use client";

import { useState, useEffect } from "react";
import { Save } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    payment_methods: {
      paypal: false,
      western_union: false,
      bank_transfer: false,
    },
    currencies: {
      default: "KWD",
      available: [],
    },
    featured_ad_price: {
      amount: 0,
      currency: "KWD",
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/admin/settings");
      if (!response.ok) throw new Error("Failed to fetch settings");
      const data = await response.json();
      setSettings(data.settings || settings);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (key, value) => {
    setSaving(true);
    setSuccess(false);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setSaving(false);
    }
  };

  const updatePaymentMethods = (method, enabled) => {
    const updated = {
      ...settings.payment_methods,
      [method]: enabled,
    };
    setSettings({
      ...settings,
      payment_methods: updated,
    });
  };

  const savePaymentMethods = () => {
    handleSave("payment_methods", settings.payment_methods);
  };

  const saveCurrencies = () => {
    handleSave("currencies", settings.currencies);
  };

  const saveFeaturedPrice = () => {
    handleSave("featured_ad_price", settings.featured_ad_price);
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

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 font-['Inter']">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
              إعدادات النظام
            </h1>
            <a
              href="/admin"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              العودة للوحة الإدارة
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
            تم حفظ الإعدادات بنجاح
          </div>
        )}

        {/* Payment Methods */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            طرق الدفع
          </h2>
          <div className="space-y-3 mb-6">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.payment_methods.paypal || false}
                onChange={(e) =>
                  updatePaymentMethods("paypal", e.target.checked)
                }
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-600"
              />
              <span className="text-sm text-gray-900">PayPal</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.payment_methods.western_union || false}
                onChange={(e) =>
                  updatePaymentMethods("western_union", e.target.checked)
                }
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-600"
              />
              <span className="text-sm text-gray-900">Western Union</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.payment_methods.bank_transfer || false}
                onChange={(e) =>
                  updatePaymentMethods("bank_transfer", e.target.checked)
                }
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-600"
              />
              <span className="text-sm text-gray-900">تحويل بنكي</span>
            </label>
          </div>

          <button
            onClick={savePaymentMethods}
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            حفظ طرق الدفع
          </button>
        </div>

        {/* Currencies */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">العملات</h2>
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                العملة الافتراضية
              </label>
              <select
                value={settings.currencies.default || "KWD"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    currencies: {
                      ...settings.currencies,
                      default: e.target.value,
                    },
                  })
                }
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="KWD">دينار كويتي (KWD)</option>
                <option value="SAR">ريال سعودي (SAR)</option>
                <option value="AED">درهم إماراتي (AED)</option>
                <option value="BHD">دينار بحريني (BHD)</option>
                <option value="OMR">ريال عماني (OMR)</option>
                <option value="QAR">ريال قطري (QAR)</option>
              </select>
            </div>
          </div>

          <button
            onClick={saveCurrencies}
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            حفظ العملات
          </button>
        </div>

        {/* Featured Ad Pricing */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            سعر الإعلان المميز
          </h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                السعر
              </label>
              <input
                type="number"
                step="0.01"
                value={settings.featured_ad_price.amount || 0}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    featured_ad_price: {
                      ...settings.featured_ad_price,
                      amount: parseFloat(e.target.value),
                    },
                  })
                }
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                العملة
              </label>
              <select
                value={settings.featured_ad_price.currency || "KWD"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    featured_ad_price: {
                      ...settings.featured_ad_price,
                      currency: e.target.value,
                    },
                  })
                }
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="KWD">KWD</option>
                <option value="SAR">SAR</option>
                <option value="AED">AED</option>
                <option value="BHD">BHD</option>
                <option value="OMR">OMR</option>
                <option value="QAR">QAR</option>
              </select>
            </div>
          </div>

          <button
            onClick={saveFeaturedPrice}
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            حفظ السعر
          </button>
        </div>

        {/* Environment Variable Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">
            ملاحظة: صلاحيات الإدارة
          </h3>
          <p className="text-sm text-blue-700">
            لتفعيل صلاحيات الإدارة، يجب إضافة متغير البيئة{" "}
            <code className="bg-blue-100 px-2 py-1 rounded">ADMIN_EMAILS</code>{" "}
            وإدخال البريد الإلكتروني للمدير مفصولاً بفواصل.
          </p>
        </div>
      </div>
    </div>
  );
}
