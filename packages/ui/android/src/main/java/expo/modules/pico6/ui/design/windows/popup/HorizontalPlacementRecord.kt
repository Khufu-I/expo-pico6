package expo.modules.pico6.ui.design.windows.popup

import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.popup.HorizontalPlacement
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord

enum class HorizontalPlacementName(val value: String) : Enumerable {
  TO_START_OF("ToStartOf"),
  ALIGN_START("AlignStart"),
  CENTER("Center"),
  ALIGN_END("AlignEnd"),
  TO_END_OF("ToEndOf")
}

@OptimizedRecord
data class HorizontalPlacementRecord(
  @Field val placement: HorizontalPlacementName = HorizontalPlacementName.ALIGN_START,
  @Field val offset: Float = 0f
) : Record {
  fun toPico() = when (placement) {
    HorizontalPlacementName.TO_START_OF -> HorizontalPlacement.toStartOf(offset.dp)
    HorizontalPlacementName.ALIGN_START -> HorizontalPlacement.alignStart(offset.dp)
    HorizontalPlacementName.CENTER -> HorizontalPlacement.center(offset.dp)
    HorizontalPlacementName.ALIGN_END -> HorizontalPlacement.alignEnd(offset.dp)
    HorizontalPlacementName.TO_END_OF -> HorizontalPlacement.toEndOf(offset.dp)
  }
}
