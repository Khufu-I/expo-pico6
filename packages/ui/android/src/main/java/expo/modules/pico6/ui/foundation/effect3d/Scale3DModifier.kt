package expo.modules.pico6.ui.foundation.effect3d

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.effect3d.scale3D
import com.pico.spatial.ui.foundation.geometry.NormalizedPoint3D
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.foundation.geometry.Vector3Record
import expo.modules.ui.ModifierRegistry

internal const val SCALE_3D_MODIFIER = "scale3D"

@OptimizedRecord
data class Scale3DRecord(
  @Field val scaleX: Float = 1f,
  @Field val scaleY: Float = 1f,
  @Field val scaleZ: Float = 1f,
  @Field val pivot: Vector3Record? = null
) : Record {
  fun pivot() = pivot?.let { NormalizedPoint3D(it.x, it.y, it.z) } ?: NormalizedPoint3D.Center
}

internal fun registerScale3DModifier() {
  ModifierRegistry.register(SCALE_3D_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<Scale3DRecord>(map, ctx)
    Modifier.scale3D(record.scaleX, record.scaleY, record.scaleZ, record.pivot())
  }
}
