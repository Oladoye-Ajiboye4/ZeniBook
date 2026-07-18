import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import enDict from '../i18n/en.json';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

const LANGUAGE_STORAGE_KEY = 'zenibook_lang';

export const LanguageProvider = ({ children }) => {
    const [currentLanguage, setCurrentLanguage] = useState(() => {
        return localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'en';
    });
    
    // We store the loaded dictionaries per language code
    const [dictionaries, setDictionaries] = useState({
        en: enDict
    });

    const isFetchingRef = useRef({});

    // When language changes, fetch the dictionary if we don't have it
    useEffect(() => {
        if (currentLanguage === 'en') return;
        if (dictionaries[currentLanguage]) return;
        if (isFetchingRef.current[currentLanguage]) return;

        const fetchDictionary = async () => {
            isFetchingRef.current[currentLanguage] = true;
            try {
                const response = await axios.get(`${import.meta.env.VITE_BASE_URL}api/i18n/${currentLanguage}`);
                if (response.data.status && response.data.dictionary) {
                    setDictionaries(prev => ({
                        ...prev,
                        [currentLanguage]: response.data.dictionary
                    }));
                }
            } catch (err) {
                console.error(`Failed to load translation for ${currentLanguage}:`, err);
            } finally {
                isFetchingRef.current[currentLanguage] = false;
            }
        };

        fetchDictionary();
    }, [currentLanguage, dictionaries]);

    const changeLanguage = useCallback(async (newLang) => {
        setCurrentLanguage(newLang);
        localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);

        // If user is authenticated, sync with backend
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await axios.patch(
                    `${import.meta.env.VITE_BASE_URL}api/users/me`,
                    { preferredLanguage: newLang },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (err) {
                console.error('Failed to sync preferredLanguage to server:', err);
            }
        }
    }, []);

    const t = useCallback((key, variables = {}) => {
        const dict = dictionaries[currentLanguage] || {};
        let translation = dict[key] || enDict[key] || key;

        // Substitute {variables}
        for (const [varName, varValue] of Object.entries(variables)) {
            translation = translation.replace(new RegExp(`{${varName}}`, 'g'), varValue);
        }

        return translation;
    }, [currentLanguage, dictionaries]);

    return (
        <LanguageContext.Provider value={{ currentLanguage, changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};
