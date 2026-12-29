package expo.modules.pico6.ui.design.windows.popup

import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.popup.HorizontalPlacement
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.unit.DpValue
import expo.modules.pico6.ui.unit.toDp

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
  @Field val offset: DpValue? = null
) : Record {
  fun toPico(): HorizontalPlacement {
    val offset = offset?.toDp() ?: 0.dp
    return when (placement) {
      HorizontalPlacementName.TO_START_OF -> HorizontalPlacement.toStartOf(offset)
      HorizontalPlacementName.ALIGN_START -> HorizontalPlacement.alignStart(offset)
      HorizontalPlacementName.CENTER -> HorizontalPlacement.center(offset)
      HorizontalPlacementName.ALIGN_END -> HorizontalPlacement.alignEnd(offset)
      HorizontalPlacementName.TO_END_OF -> HorizontalPlacement.toEndOf(offset)
    }
  }
}
