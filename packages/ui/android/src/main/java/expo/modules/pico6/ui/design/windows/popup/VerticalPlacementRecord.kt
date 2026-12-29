package expo.modules.pico6.ui.design.windows.popup

import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.popup.VerticalPlacement
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.unit.DpValue
import expo.modules.pico6.ui.unit.toDp

enum class VerticalPlacementName(val value: String) : Enumerable {
  ABOVE("Above"),
  ALIGN_TOP("AlignTop"),
  CENTER("Center"),
  ALIGN_BOTTOM("AlignBottom"),
  BELOW("Below")
}

@OptimizedRecord
data class VerticalPlacementRecord(
  @Field val placement: VerticalPlacementName = VerticalPlacementName.ABOVE,
  @Field val offset: DpValue? = null
) : Record {
  fun toPico(): VerticalPlacement {
    val offset = offset?.toDp() ?: 0.dp
    return when (placement) {
      VerticalPlacementName.ABOVE -> VerticalPlacement.above(offset)
      VerticalPlacementName.ALIGN_TOP -> VerticalPlacement.alignTop(offset)
      VerticalPlacementName.CENTER -> VerticalPlacement.center(offset)
      VerticalPlacementName.ALIGN_BOTTOM -> VerticalPlacement.alignBottom(offset)
      VerticalPlacementName.BELOW -> VerticalPlacement.below(offset)
    }
  }
}
