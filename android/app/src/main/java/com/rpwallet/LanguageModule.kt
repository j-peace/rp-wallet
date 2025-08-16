package com.rpwallet

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments
import java.util.Locale

class LanguageModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "LanguageModule"
    }

    @ReactMethod
    fun getDeviceLanguage(promise: Promise) {
        try {
            val locale = Locale.getDefault()
            val language = locale.language
            val country = locale.country
            val displayLanguage = locale.getDisplayLanguage(locale)
            val displayCountry = locale.getDisplayCountry(locale)
            
            val result: WritableMap = Arguments.createMap()
            result.putString("language", language)
            result.putString("country", country)
            result.putString("displayLanguage", displayLanguage)
            result.putString("displayCountry", displayCountry)
            result.putString("fullLocale", "$language-$country")
            
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to get device language", e)
        }
    }
}
