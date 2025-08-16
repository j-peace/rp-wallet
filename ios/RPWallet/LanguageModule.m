#import "LanguageModule.h"
#import <React/RCTLog.h>

@implementation LanguageModule

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(getDeviceLanguage:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    @try {
        NSLocale *locale = [NSLocale currentLocale];
        NSString *languageCode = [locale languageCode];
        NSString *countryCode = [locale countryCode];
        NSString *displayLanguage = [locale displayNameForKey:NSLocaleLanguageCode value:languageCode];
        NSString *displayCountry = [locale displayNameForKey:NSLocaleCountryCode value:countryCode];
        NSString *fullLocale = [NSString stringWithFormat:@"%@-%@", languageCode, countryCode];
        
        NSDictionary *result = @{
            @"language": languageCode ?: @"",
            @"country": countryCode ?: @"",
            @"displayLanguage": displayLanguage ?: @"",
            @"displayCountry": displayCountry ?: @"",
            @"fullLocale": fullLocale ?: @""
        };
        
        resolve(result);
    } @catch (NSException *exception) {
        reject(@"ERROR", @"Failed to get device language", nil);
    }
}

@end
