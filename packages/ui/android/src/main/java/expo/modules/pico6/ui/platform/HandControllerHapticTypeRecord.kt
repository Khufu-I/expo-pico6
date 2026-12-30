package expo.modules.pico6.ui.platform

import com.pico.spatial.ui.platform.HandControllerHapticType
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class HandControllerHapticTypeRecord(
  @Field val level: Int = 0,
  @Field val frequency: Int = 0,
  @Field val duration: Int = 0
) : Record {
  fun toPico() = HandControllerHapticType(level, frequency, duration)
}
