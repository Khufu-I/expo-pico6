package expo.modules.pico6.ui.design.windows.popup

import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.popup.VerticalPlacement
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord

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
  @Field val offset: Float = 0f
) : Record {
  fun toPico() = when (placement) {
    VerticalPlacementName.ABOVE -> VerticalPlacement.above(offset.dp)
    VerticalPlacementName.ALIGN_TOP -> VerticalPlacement.alignTop(offset.dp)
    VerticalPlacementName.CENTER -> VerticalPlacement.center(offset.dp)
    VerticalPlacementName.ALIGN_BOTTOM -> VerticalPlacement.alignBottom(offset.dp)
    VerticalPlacementName.BELOW -> VerticalPlacement.below(offset.dp)
  }
}
