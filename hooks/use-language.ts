"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { translations, type Language } from "@/lib/translations"

interface LanguageStore {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: keyof typeof translations.en) => string
}

export const useLanguage = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: "en",
      setLanguage: (language) => set({ language }),
      t: (key) => {
        const lang = get().language
        return translations[lang][key] || translations.en[key]
      },
    }),
    {
      name: "language-storage",
    },
  ),
)
