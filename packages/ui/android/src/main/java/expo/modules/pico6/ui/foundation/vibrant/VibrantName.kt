package expo.modules.pico6.ui.foundation.vibrant

import com.pico.spatial.ui.foundation.vibrant.Vibrant
import expo.modules.kotlin.types.Enumerable

enum class VibrantName(val value: String) : Enumerable {
  DARKEST("Darkest"),
  ULTRA_DARK("UltraDark"),
  DARKER("Darker"),
  SEMIDARK("Semidark"),
  DARK("Dark"),
  NEUTRAL("Neutral"),
  LIGHT("Light"),
  SEMI_LIGHT("SemiLight"),
  ULTRA_LIGHT("UltraLight"),
  LIGHTEN_PRESSED("LightenPressed"),
  NONE("None"),
  UNSPECIFIED("Unspecified");

  fun toPico() = when (this) {
    DARKEST -> Vibrant.Darkest
    ULTRA_DARK -> Vibrant.UltraDark
    DARKER -> Vibrant.Darker
    SEMIDARK -> Vibrant.Semidark
    DARK -> Vibrant.Dark
    NEUTRAL -> Vibrant.Neutral
    LIGHT -> Vibrant.Light
    SEMI_LIGHT -> Vibrant.SemiLight
    ULTRA_LIGHT -> Vibrant.UltraLight
    LIGHTEN_PRESSED -> Vibrant.LightenPressed
    NONE -> Vibrant.None
    UNSPECIFIED -> Vibrant.Unspecified
  }
}

fun Vibrant.toName() = VibrantName.entries.first { it.toPico() == this }
