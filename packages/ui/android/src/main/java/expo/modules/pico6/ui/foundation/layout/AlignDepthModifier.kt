package expo.modules.pico6.ui.foundation.layout

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.layout.alignDepth
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val ALIGN_DEPTH_MODIFIER = "alignDepth"

@OptimizedRecord
data class AlignDepthRecord(
  @Field val alignment: DepthAlignmentName = DepthAlignmentName.DEPTH_CENTER
) : Record

internal fun registerAlignDepthModifier() {
  ModifierRegistry.register(ALIGN_DEPTH_MODIFIER) { map, _, ctx, _ ->
    Modifier.alignDepth(recordFromMap<AlignDepthRecord>(map, ctx).alignment.toPico())
  }
}
