import { languageService } from '../languageService';

// Mock NativeModules
jest.mock('react-native', () => ({
  NativeModules: {
    LanguageModule: {
      getDeviceLanguage: jest.fn(),
    },
  },
}));

describe('LanguageService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getDeviceLanguage', () => {
    it('should return language info when module is available', async () => {
      const mockLanguageInfo = {
        language: 'pt',
        country: 'BR',
        displayLanguage: 'Português',
        displayCountry: 'Brasil',
        fullLocale: 'pt-BR',
      };

      const { NativeModules } = require('react-native');
      NativeModules.LanguageModule.getDeviceLanguage.mockResolvedValue(mockLanguageInfo);

      const result = await languageService.getDeviceLanguage();

      expect(result).toEqual(mockLanguageInfo);
      expect(NativeModules.LanguageModule.getDeviceLanguage).toHaveBeenCalledTimes(1);
    });

    it('should return fallback values when module is not available', async () => {
      const { NativeModules } = require('react-native');
      NativeModules.LanguageModule = undefined;

      const result = await languageService.getDeviceLanguage();

      expect(result).toEqual({
        language: 'en',
        country: 'US',
        displayLanguage: 'English',
        displayCountry: 'United States',
        fullLocale: 'en-US',
      });
    });

    it('should return fallback values when module throws error', async () => {
      const { NativeModules } = require('react-native');
      NativeModules.LanguageModule.getDeviceLanguage.mockRejectedValue(new Error('Module error'));

      const result = await languageService.getDeviceLanguage();

      expect(result).toEqual({
        language: 'en',
        country: 'US',
        displayLanguage: 'English',
        displayCountry: 'United States',
        fullLocale: 'en-US',
      });
    });
  });

  describe('getLanguageMessage', () => {
    it('should return formatted language message', () => {
      const languageInfo = {
        language: 'pt',
        country: 'BR',
        displayLanguage: 'Português',
        displayCountry: 'Brasil',
        fullLocale: 'pt-BR',
      };

      const message = languageService.getLanguageMessage(languageInfo);

      expect(message).toBe('Your phone language is set to Português (Brasil)');
    });
  });
});
