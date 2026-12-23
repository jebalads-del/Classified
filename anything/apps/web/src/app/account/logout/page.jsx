"use client";

import { useEffect } from "react";
import useAuth from "@/utils/useAuth";

export default function LogoutPage() {
  const { signOut } = useAuth();

  useEffect(() => {
    signOut({ callbackUrl: "/", redirect: true });
  }, [signOut]);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-50 flex items-center justify-center px-4 font-['Inter']"
    >
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          جاري تسجيل الخروج...
        </h1>
        <p className="text-sm text-gray-500">يرجى الانتظار</p>
      </div>
    </div>
  );
}
