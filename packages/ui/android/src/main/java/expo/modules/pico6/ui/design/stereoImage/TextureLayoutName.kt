package expo.modules.pico6.ui.design.stereoImage

import com.pico.spatial.ui.design.stereoImage.TextureLayout
import expo.modules.kotlin.types.Enumerable

enum class TextureLayoutName(val value: String) : Enumerable {
  NONE("None"),
  SIDE_BY_SIDE("SideBySide"),
  TOP_AND_BOTTOM("TopAndBottom");

  fun toPico() = when (this) {
    NONE -> TextureLayout.None
    SIDE_BY_SIDE -> TextureLayout.SideBySide
    TOP_AND_BOTTOM -> TextureLayout.TopAndBottom
  }
}
