import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, Translations, getTranslation } from './i18n';
import { useAuth } from './auth';
import { supabase } from '@/integrations/supabase/client';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<Language>('en');
  const [t, setT] = useState<Translations>(getTranslation('en'));

  // Load language preference from user profile
  useEffect(() => {
    const loadUserLanguage = async () => {
      if (user) {
        const { data } = await supabase
          .from('users')
          .select('language')
          .eq('id', user.id)
          .single();

        if (data?.language) {
          const userLang = data.language as Language;
          setLanguageState(userLang);
          setT(getTranslation(userLang));
        }
      } else {
        // Load from localStorage for non-authenticated users
        const savedLang = localStorage.getItem('language') as Language;
        if (savedLang && (savedLang === 'en' || savedLang === 'ta')) {
          setLanguageState(savedLang);
          setT(getTranslation(savedLang));
        }
      }
    };

    loadUserLanguage();
  }, [user]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    setT(getTranslation(lang));

    // Persist to database if user is logged in
    if (user) {
      await supabase
        .from('users')
        .update({ language: lang })
        .eq('id', user.id);
    } else {
      // Save to localStorage for non-authenticated users
      localStorage.setItem('language', lang);
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
