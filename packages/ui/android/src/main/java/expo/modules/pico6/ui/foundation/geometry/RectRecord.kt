package expo.modules.pico6.ui.foundation.geometry

import androidx.compose.ui.geometry.Rect
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class RectRecord(
  @Field val left: Float = 0f,
  @Field val top: Float = 0f,
  @Field val right: Float = 0f,
  @Field val bottom: Float = 0f
) : Record {
  fun toRect() = Rect(left, top, right, bottom)
}
