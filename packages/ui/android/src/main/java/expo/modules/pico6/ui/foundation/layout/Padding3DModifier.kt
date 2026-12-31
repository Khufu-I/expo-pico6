package expo.modules.pico6.ui.foundation.layout

import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.foundation.layout.padding3D
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val PADDING_3D_MODIFIER = "padding3D"

@OptimizedRecord
data class Padding3DRecord(
  @Field val start: Float = 0f,
  @Field val top: Float = 0f,
  @Field val end: Float = 0f,
  @Field val bottom: Float = 0f,
  @Field val back: Float = 0f,
  @Field val front: Float = 0f
) : Record

internal fun registerPadding3DModifier() {
  ModifierRegistry.register(PADDING_3D_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<Padding3DRecord>(map, ctx)
    Modifier.padding3D(
      start = record.start.dp,
      top = record.top.dp,
      end = record.end.dp,
      bottom = record.bottom.dp,
      back = record.back.dp,
      front = record.front.dp
    )
  }
}
