import { NativeModules } from 'react-native';

interface LanguageInfo {
  language: string;
  country: string;
  displayLanguage: string;
  displayCountry: string;
  fullLocale: string;
}

interface LanguageModuleInterface {
  getDeviceLanguage(): Promise<LanguageInfo>;
}

const { LanguageModule } = NativeModules;

class LanguageService {
  private languageModule: LanguageModuleInterface;

  constructor() {
    this.languageModule = LanguageModule;
  }

  async getDeviceLanguage(): Promise<LanguageInfo> {
    try {
      if (!this.languageModule) {
        throw new Error('LanguageModule not available');
      }
      
      const languageInfo = await this.languageModule.getDeviceLanguage();
      return languageInfo;
    } catch (error) {
      console.error('Error getting device language:', error);
      // Fallback to default values
      return {
        language: 'en',
        country: 'US',
        displayLanguage: 'English',
        displayCountry: 'United States',
        fullLocale: 'en-US'
      };
    }
  }

  getLanguageMessage(languageInfo: LanguageInfo): string {
    const { displayLanguage, displayCountry } = languageInfo;
    return `Your phone language is set to\n${displayLanguage} (${displayCountry})`;
  }
}

export const languageService = new LanguageService();
export type { LanguageInfo };
