package expo.modules.pico6.ui.foundation.layout

import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.foundation.layout.offset
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val OFFSET_Z_MODIFIER = "offsetZ"

@OptimizedRecord
data class ZOffsetRecord(
  @Field val z: Float = 0f
) : Record

internal fun registerOffsetModifier() {
  ModifierRegistry.register(OFFSET_Z_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<ZOffsetRecord>(map, ctx)
    // Exported as offset in JS. Registered as "offsetZ" because @expo/ui already registers "offset" for x and y.
    Modifier.offset(z = record.z.dp)
  }
}
