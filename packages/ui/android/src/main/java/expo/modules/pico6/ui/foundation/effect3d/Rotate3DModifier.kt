package expo.modules.pico6.ui.foundation.effect3d

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.effect3d.rotate3D
import expo.modules.kotlin.records.recordFromMap
import expo.modules.pico6.ui.foundation.geometry.Rotate3DRecord
import expo.modules.ui.ModifierRegistry

internal const val ROTATE_3D_MODIFIER = "rotate3D"

internal fun registerRotate3DModifier() {
  ModifierRegistry.register(ROTATE_3D_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<Rotate3DRecord>(map, ctx)
    Modifier.rotate3D(degree = record.degree, axis = record.axis(), pivot = record.pivot())
  }
}
