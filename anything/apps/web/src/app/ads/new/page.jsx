"use client";

import { useState, useEffect } from "react";
import { Upload, X } from "lucide-react";
import useUser from "@/utils/useUser";
import useUpload from "@/utils/useUpload";

export default function CreateAdPage() {
  const { data: user, loading: userLoading } = useUser();
  const [upload, { loading: uploadLoading }] = useUpload();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category_id: "",
    price: "",
    currency: "KWD",
  });
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    setError("");

    try {
      const uploadedImages = [];
      for (const file of files) {
        const reader = new FileReader();
        const base64Promise = new Promise((resolve) => {
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });

        const base64 = await base64Promise;
        const { url, error } = await upload({ base64 });

        if (error) {
          setError(`فشل رفع الصورة: ${error}`);
          continue;
        }

        uploadedImages.push(url);
      }

      setImages([...images, ...uploadedImages]);
    } catch (err) {
      setError("حدث خطأ أثناء رفع الصور");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("يجب تسجيل الدخول لإضافة إعلان");
      return;
    }

    try {
      const response = await fetch("/api/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          images,
        }),
      });

      if (!response.ok) {
        throw new Error("فشل في إنشاء الإعلان");
      }

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء إنشاء الإعلان");
    }
  };

  if (userLoading) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gray-50 flex items-center justify-center font-['Inter']"
      >
        <div className="text-gray-500">جاري التحميل...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gray-50 flex items-center justify-center font-['Inter']"
      >
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">
            يجب تسجيل الدخول
          </h1>
          <p className="text-gray-600 mb-6">
            يجب تسجيل الدخول لإضافة إعلان جديد
          </p>
          <a
            href="/account/signin"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            تسجيل الدخول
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
          <a
            href="/"
            className="text-2xl font-semibold text-gray-900 tracking-tight"
          >
            الوسيط
          </a>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-2">
            أضف إعلانك
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            املأ التفاصيل أدناه لنشر إعلانك مجاناً
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 text-sm">
              تم إنشاء الإعلان بنجاح! جاري التحويل...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                عنوان الإعلان
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="مثال: خدمة تنظيف منازل احترافية"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                التصنيف
              </label>
              <select
                required
                value={formData.category_id}
                onChange={(e) =>
                  setFormData({ ...formData, category_id: e.target.value })
                }
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">اختر التصنيف</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                الوصف
              </label>
              <textarea
                required
                rows={6}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                placeholder="اكتب وصفاً تفصيلياً للخدمة..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  السعر (اختياري)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  العملة
                </label>
                <select
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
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

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                الصور (اختياري)
              </label>

              <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 hover:border-gray-300 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="image-upload"
                  className="flex flex-col items-center cursor-pointer"
                >
                  <Upload className="text-gray-400 mb-2" size={32} />
                  <span className="text-sm text-gray-600">
                    {uploading ? "جاري الرفع..." : "اضغط لرفع الصور"}
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    JPG, PNG حتى 10MB
                  </span>
                </label>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-4 gap-4 mt-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={img}
                        alt={`صورة ${idx + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -left-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={uploading || success}
                className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {success ? "تم النشر بنجاح!" : "نشر الإعلان"}
              </button>
              <p className="text-xs text-gray-500 text-center mt-3">
                سيتم مراجعة إعلانك وتفعيله خلال 24 ساعة
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
