@file:JvmName("ComposeCompat")

package expo.modules.pico6.compat

import androidx.compose.runtime.CompositionLocal
import androidx.compose.runtime.compositionLocalWithComputedDefaultOf
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.intl.Locale

/** Called by Material3 through `compose-compat-gradle-plugin`, in place of Compose 1.12's own. */
val LocalLocale: CompositionLocal<Locale> = compositionLocalWithComputedDefaultOf {
  Locale(LocalConfiguration.currentValue.locales[0].toLanguageTag())
}
