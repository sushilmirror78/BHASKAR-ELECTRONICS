"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Language = "en" | "hi";

const hindi: Record<string, string> = {
  Home: "होम",
  "About Us": "हमारे बारे में",
  "Why Choose Us": "हमें क्यों चुनें",
  "Contact Us": "संपर्क करें",
  "Get in Touch": "संपर्क करें",
  "Request a Repair": "मरम्मत के लिए अनुरोध करें",
  "Trusted Service": "विश्वसनीय सेवा",
  "Skilled Repair": "कुशल मरम्मत",
  "Expert Technical Team": "विशेषज्ञ तकनीकी टीम",
  "Our Services": "हमारी सेवाएँ",
  Professional: "पेशेवर",
  "TV Repair": "टीवी मरम्मत",
  "Display & Panel": "डिस्प्ले और पैनल",
  Repair: "मरम्मत",
  "Board-Level": "बोर्ड-स्तरीय",
  Servicing: "सर्विसिंग",
  "Precision Circuit": "सटीक सर्किट",
  "Experienced Repair": "अनुभवी मरम्मत",
  Technicians: "तकनीशियन",
  "Electronics Workshop": "इलेक्ट्रॉनिक्स वर्कशॉप",
  Services: "सेवाएँ",
  "Expert LED, LCD, OLED TV and monitor repair from a trusted local team.": "विश्वसनीय स्थानीय टीम से LED, LCD, OLED टीवी और मॉनिटर की विशेषज्ञ मरम्मत।",
  "Careful display inspection, panel replacement, and bonding services.": "डिस्प्ले की जाँच, पैनल बदलने और बॉन्डिंग की भरोसेमंद सेवाएँ।",
  "Methodical motherboard, power supply, and component-level diagnostics.": "मदरबोर्ड, पावर सप्लाई और कंपोनेंट की व्यवस्थित जाँच।",
  "Detailed inspection and repair for electronic boards and components.": "इलेक्ट्रॉनिक बोर्ड और कंपोनेंट की विस्तृत जाँच और मरम्मत।",
  "Careful troubleshooting at a fully equipped electronics workbench.": "पूरी तरह सुसज्जित वर्कबेंच पर सावधानीपूर्वक समस्या जाँच।",
  "Reliable repair support for televisions and everyday electronics.": "टीवी और रोज़मर्रा के इलेक्ट्रॉनिक उपकरणों के लिए भरोसेमंद मरम्मत।",
  "Service Quality": "सेवा की गुणवत्ता",
  "Reliable repair solutions for your television and electronic devices.": "आपके टीवी और इलेक्ट्रॉनिक उपकरणों के लिए भरोसेमंद मरम्मत समाधान।",
};

const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: (text: string) => string }>({
  language: "en",
  setLanguage: () => undefined,
  t: (text) => text,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("be-language");
    if (saved === "hi" || saved === "en") setLanguage(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "hi" ? "hi" : "en";
    localStorage.setItem("be-language", language);
  }, [language]);

  const value = useMemo(
    () => ({ language, setLanguage, t: (text: string) => (language === "hi" ? hindi[text] ?? text : text) }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSelect({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();

  return (
    <select
      aria-label="Select language"
      title="Select language"
      value={language}
      onChange={(event) => setLanguage(event.target.value as Language)}
      className={`h-10 rounded-full border border-neutral-200 bg-transparent px-3 text-sm font-semibold text-neutral-800 outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${className}`}
    >
      <option value="en">EN</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
}
