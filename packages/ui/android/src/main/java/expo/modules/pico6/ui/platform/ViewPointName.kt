package expo.modules.pico6.ui.platform

import com.pico.spatial.ui.platform.ViewPoint
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord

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

@OptimizedRecord
data class ViewPointRecord(@Field val name: ViewPointName = ViewPointName.FRONT) : Record {
  fun toPico(): ViewPoint = name.toPico()
}

fun List<ViewPointRecord>?.toViewPoints(): Set<ViewPoint> =
  this?.mapTo(mutableSetOf()) { it.toPico() } ?: ViewPoint.All
