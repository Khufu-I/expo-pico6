package expo.modules.pico6.ui.platform

import com.pico.spatial.ui.platform.Material
import com.pico.spatial.ui.platform.MaterialHighlight
import expo.modules.kotlin.types.Enumerable

enum class MaterialStyle(val value: String) : Enumerable {
  NONE("None"),
  THIN("Thin"),
  REGULAR("Regular"),
  THICK("Thick"),
  THICKEST("Thickest");

  fun toPico() = when (this) {
    NONE -> Material.None
    THIN -> Material.Thin
    REGULAR -> Material.Regular
    THICK -> Material.Thick
    THICKEST -> Material.Thickest
  }
}

enum class HighlightStyle(val value: String) : Enumerable {
  AUTOMATIC("Automatic"),
  HIDDEN("Hidden"),
  VISIBLE("Visible");

  fun toPico() = when (this) {
    AUTOMATIC -> MaterialHighlight.Automatic
    HIDDEN -> MaterialHighlight.Hidden
    VISIBLE -> MaterialHighlight.Visible
  }
}
