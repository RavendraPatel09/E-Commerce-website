"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Address } from "@/lib/types";

interface AuthResult {
  success: boolean;
  error?: string;
  devOtp?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  sessionExpired: boolean;
  clearSessionExpired: () => void;
  requestOtp: (phoneOrEmail: string) => Promise<AuthResult>;
  loginWithOtp: (
    phoneOrEmail: string,
    otp: string,
    role?: "customer" | "seller" | "admin"
  ) => Promise<AuthResult>;
  login: (phoneOrEmail: string, role?: "customer" | "seller" | "admin", sellerId?: string) => void;
  logout: () => Promise<void>;
  switchPersona: (role: "customer" | "seller" | "admin", sellerId?: string) => Promise<void>;
  addresses: Address[];
  addAddress: (address: Omit<Address, "id">) => Address;
  selectedAddress: Address | null;
  setSelectedAddress: (addr: Address) => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  markSessionExpired: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_STORAGE_KEY = "bharatkart_user";
const ADDR_STORAGE_KEY = "bharatkart_addresses";

const DEFAULT_ADDRESSES: Address[] = [
  {
    id: "addr-home-1",
    fullName: "Rahul Sharma",
    phone: "9876543210",
    pincode: "560001",
    locality: "Indiranagar, 100 Feet Road",
    addressLine: "Flat 402, Skyline Residency, 12th Cross",
    city: "Bengaluru",
    state: "Karnataka",
    landmark: "Near BDA Complex & Metro",
    type: "HOME",
    isDefault: true,
  },
  {
    id: "addr-work-2",
    fullName: "Rahul Sharma",
    phone: "9876543210",
    pincode: "400050",
    locality: "Bandra West, Hill Road",
    addressLine: "Flat 12, Ocean View Apartments",
    city: "Mumbai",
    state: "Maharashtra",
    landmark: "Near Bandstand",
    type: "WORK",
    isDefault: false,
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>(DEFAULT_ADDRESSES);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(DEFAULT_ADDRESSES[0]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function hydrateAuth() {
      try {
        const storedAddr = localStorage.getItem(ADDR_STORAGE_KEY);
        if (storedAddr) {
          const parsed = JSON.parse(storedAddr);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAddresses(parsed);
            setSelectedAddress(parsed.find((a: Address) => a.isDefault) || parsed[0]);
          }
        }

        const hadLocalUser = Boolean(localStorage.getItem(USER_STORAGE_KEY));
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!active) return;

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
            setSessionExpired(false);
          } else {
            setUser(null);
            if (hadLocalUser) {
              localStorage.removeItem(USER_STORAGE_KEY);
              setSessionExpired(true);
            }
          }
        } else {
          setUser(null);
          if (hadLocalUser) {
            localStorage.removeItem(USER_STORAGE_KEY);
            setSessionExpired(true);
          }
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsLoadingAuth(false);
      }
    }
    hydrateAuth();
    return () => {
      active = false;
    };
  }, []);

  const requestOtp = async (phoneOrEmail: string): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneOrEmail }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Failed to send OTP" };
      }
      return { success: true, devOtp: data.devOtp };
    } catch {
      return { success: false, error: "Network error sending OTP" };
    }
  };

  const loginWithOtp = async (
    phoneOrEmail: string,
    otp: string,
    role: "customer" | "seller" | "admin" = "customer"
  ): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ phoneOrEmail, otp, role }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Invalid credentials" };
      }
      setUser(data.user);
      setSessionExpired(false);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      setIsLoginModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: "Network error during login" };
    }
  };

  // Legacy helper kept for component compatibility; opens real login modal if unauthenticated
  const login = () => {
    setIsLoginModalOpen(true);
  };

  const switchPersona = async (role: "customer" | "seller" | "admin", _sellerId?: string) => {
    const emailMap = {
      admin: "admin@bharatkart.com",
      seller: "orders@retailnet.com",
      customer: "rahul.sharma@example.com",
    };
    const identifier = emailMap[role];
    const otpRes = await requestOtp(identifier);
    if (otpRes.success && otpRes.devOtp) {
      await loginWithOtp(identifier, otpRes.devOtp, role);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {}
    setUser(null);
    setSessionExpired(false);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  const markSessionExpired = () => {
    setUser(null);
    setSessionExpired(true);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  const clearSessionExpired = () => setSessionExpired(false);

  const addAddress = (addressData: Omit<Address, "id">): Address => {
    const newAddr: Address = {
      ...addressData,
      id: `addr-${Date.now()}`,
    };
    const updated = [newAddr, ...addresses];
    setAddresses(updated);
    setSelectedAddress(newAddr);
    localStorage.setItem(ADDR_STORAGE_KEY, JSON.stringify(updated));
    return newAddr;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoadingAuth,
        sessionExpired,
        clearSessionExpired,
        requestOtp,
        loginWithOtp,
        login,
        logout,
        switchPersona,
        addresses,
        addAddress,
        selectedAddress,
        setSelectedAddress,
        isLoginModalOpen,
        setIsLoginModalOpen,
        markSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
