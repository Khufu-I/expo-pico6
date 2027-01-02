package expo.modules.pico6.ui.design.windows

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.ToolbarDefaults
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.graphics.ColorRecord
import expo.modules.ui.PaddingValuesRecord

/** `ToolbarDefaults` in TypeScript always sends every field. */
@OptimizedRecord
data class ToolbarSegmentConfigurationRecord(
  @Field val enableMaterial: Boolean = true,
  @Field val backgroundColor: ColorRecord = ColorRecord(),
  @Field val cornerSize: Float = 32f,
  @Field val contentPadding: PaddingValuesRecord? = null,
  @Field val itemGap: Float = 4f,
  @Field val minWidth: Float = 72f
) : Record {
  /** PICO's `contentConfiguration` and `supportingConfiguration` build the same class. */
  fun toPico() = ToolbarDefaults.contentConfiguration(
    enableMaterial = enableMaterial,
    backgroundColor = backgroundColor.toCompose(),
    cornerSize = cornerSize.dp,
    contentPadding = contentPadding?.toPaddingValues() ?: PaddingValues(8.dp),
    itemGap = itemGap.dp,
    minWidth = minWidth.dp
  )
}
