package expo.modules.pico6.ui.design.windows

import com.pico.spatial.ui.design.windows.SubwindowPlacement
import expo.modules.kotlin.types.Enumerable

enum class SubwindowPlacementName(val value: String) : Enumerable {
  DEFAULT("Default"),
  LEFT("Left"),
  RIGHT("Right");

  fun toPico() = when (this) {
    DEFAULT -> SubwindowPlacement.Default
    LEFT -> SubwindowPlacement.Left
    RIGHT -> SubwindowPlacement.Right
  }
}
