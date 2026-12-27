package expo.modules.pico6.ui.platform

import com.pico.spatial.ui.platform.ViewPoint
import expo.modules.kotlin.types.Enumerable

enum class ViewPointName(val value: String) : Enumerable {
  FRONT("Front"),
  RIGHT("Right"),
  BACK("Back"),
  LEFT("Left");

  fun toPico() = when (this) {
    FRONT -> ViewPoint.Front
    RIGHT -> ViewPoint.Right
    BACK -> ViewPoint.Back
    LEFT -> ViewPoint.Left
  }
}

fun List<ViewPointName>?.toViewPoints(): Set<ViewPoint> =
  this?.mapTo(mutableSetOf()) { it.toPico() } ?: ViewPoint.All
