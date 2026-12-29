package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import androidx.compose.ui.window.PopupPositionProvider
import com.pico.spatial.ui.design.windows.rememberSpatialPopupPositionProvider
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.design.windows.popup.HorizontalPlacementRecord
import expo.modules.pico6.ui.design.windows.popup.VerticalPlacementRecord

/** `rememberSpatialPopupPositionProvider` in TypeScript always sends both placements. */
@OptimizedRecord
data class PopupPositionProviderRecord(
  @Field val horizontalPlacement: HorizontalPlacementRecord = HorizontalPlacementRecord(),
  @Field val verticalPlacement: VerticalPlacementRecord = VerticalPlacementRecord()
) : Record

@Composable
fun PopupPositionProviderRecord?.toPico(): PopupPositionProvider = if (this == null) {
  rememberSpatialPopupPositionProvider()
} else {
  rememberSpatialPopupPositionProvider(horizontalPlacement.toPico(), verticalPlacement.toPico())
}
