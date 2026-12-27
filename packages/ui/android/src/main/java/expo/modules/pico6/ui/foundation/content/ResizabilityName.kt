package expo.modules.pico6.ui.foundation.content

import com.pico.spatial.ui.foundation.content.Resizability
import expo.modules.kotlin.types.Enumerable

enum class ResizabilityName(val value: String) : Enumerable {
  NONE("None"),
  FIT_INSIDE("FitInside"),
  FIT_OUTSIDE("FitOutside"),
  FILL_BOUNDS("FillBounds");

  fun toPico() = when (this) {
    NONE -> Resizability.None
    FIT_INSIDE -> Resizability.FitInside
    FIT_OUTSIDE -> Resizability.FitOutside
    FILL_BOUNDS -> Resizability.FillBounds
  }
}
