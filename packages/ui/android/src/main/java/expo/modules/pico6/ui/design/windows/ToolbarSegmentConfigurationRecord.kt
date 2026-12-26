package expo.modules.pico6.ui.design.windows

import android.graphics.Color
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.ToolbarDefaults
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.PaddingValuesRecord
import expo.modules.ui.composeOrNull

/** `ToolbarDefaults` in TypeScript always sends every field. */
@OptimizedRecord
data class ToolbarSegmentConfigurationRecord(
  @Field val enableMaterial: Boolean = true,
  @Field val backgroundColor: Color? = null,
  @Field val cornerSize: Float = 32f,
  @Field val contentPadding: PaddingValuesRecord? = null,
  @Field val itemGap: Float = 4f,
  @Field val minWidth: Float = 72f
) : Record {
  /** PICO's `contentConfiguration` and `supportingConfiguration` build the same class. */
  fun toPico() = ToolbarDefaults.contentConfiguration(
    enableMaterial = enableMaterial,
    backgroundColor = backgroundColor.composeOrNull ?: ComposeColor.Transparent,
    cornerSize = cornerSize.dp,
    contentPadding = contentPadding?.toPaddingValues() ?: PaddingValues(8.dp),
    itemGap = itemGap.dp,
    minWidth = minWidth.dp
  )
}
