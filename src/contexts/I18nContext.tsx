import { createContext, useContext, useEffect, useState } from 'react'

type Lang = 'ar' | 'en'
const dict: Record<Lang, Record<string, string>> = {
  ar: {
    newPrescription: 'إنشاء وصفة جديدة',
    saveSend: 'حفظ وإرسال للصيدلية',
  },
  en: {
    newPrescription: 'Create New Prescription',
    saveSend: 'Save & Send to Pharmacy',
  }
}

const I18nContext = createContext<{ lang: Lang, t: (k: string) => string, setLang: (l: Lang) => void } | undefined>(undefined)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar')
  useEffect(() => { const l = localStorage.getItem('lang') as Lang; if (l) setLangState(l) }, [])
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('lang', l) }
  const t = (k: string) => dict[lang][k] ?? k
  return <I18nContext.Provider value={{ lang, t, setLang }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}