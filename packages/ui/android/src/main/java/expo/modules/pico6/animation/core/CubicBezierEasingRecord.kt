package expo.modules.pico6.animation.core

import androidx.compose.animation.core.CubicBezierEasing
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class CubicBezierEasingRecord(
  @Field val a: Float = 0f,
  @Field val b: Float = 0f,
  @Field val c: Float = 1f,
  @Field val d: Float = 1f
) : Record {
  fun toCompose() = CubicBezierEasing(a, b, c, d)
}
