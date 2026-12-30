package expo.modules.pico6.ui.foundation.layout

import com.pico.spatial.ui.foundation.layout.DepthAlignment
import expo.modules.kotlin.types.Enumerable

enum class DepthAlignmentName(val value: String) : Enumerable {
  DEPTH_FRONT("DepthFront"),
  DEPTH_CENTER("DepthCenter"),
  DEPTH_BACK("DepthBack");

  fun toPico() = when (this) {
    DEPTH_FRONT -> DepthAlignment.DepthFront
    DEPTH_CENTER -> DepthAlignment.DepthCenter
    DEPTH_BACK -> DepthAlignment.DepthBack
  }
}
