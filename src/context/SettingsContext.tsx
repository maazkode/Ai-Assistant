import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import settingsService from '../services/settings.service';

interface Settings {
  isNotificationsEnabled: boolean;
  isVoiceEnabled: boolean;
}

interface SettingsContextProps {
  settings: Settings;
  updateSetting: (key: keyof Settings, value: boolean) => Promise<void>;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextProps | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>({
    isNotificationsEnabled: true,
    isVoiceEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const storedSettings = await settingsService.getSettings({
          isNotificationsEnabled: 'true',
          isVoiceEnabled: 'true',
        });
        
        setSettings({
          isNotificationsEnabled: storedSettings.isNotificationsEnabled === 'true',
          isVoiceEnabled: storedSettings.isVoiceEnabled === 'true',
        });
      } catch (error) {
        console.error('[SettingsContext] Failed to load settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  const updateSetting = async (key: keyof Settings, value: boolean) => {
    try {
      // Update local state immediately for snappy UI
      setSettings((prev) => ({ ...prev, [key]: value }));
      
      // Persist to storage
      await settingsService.saveSetting(key, value.toString());
    } catch (error) {
      console.error(`[SettingsContext] Failed to update setting ${key}:`, error);
      // Rollback local state on error
      const originalValue = await settingsService.getSetting(key, (!value).toString());
      setSettings((prev) => ({ ...prev, [key]: originalValue === 'true' }));
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, isLoading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
