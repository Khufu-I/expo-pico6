package expo.modules.pico6.ui.foundation.hover

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.hover.disableSpatialHoverEffect
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val DISABLE_SPATIAL_HOVER_EFFECT_MODIFIER = "disableSpatialHoverEffect"

@OptimizedRecord
data class DisableSpatialHoverEffectRecord(@Field val disabled: Boolean = false) : Record

internal fun registerDisableSpatialHoverEffectModifier() {
  ModifierRegistry.register(DISABLE_SPATIAL_HOVER_EFFECT_MODIFIER) { map, _, ctx, _ ->
    Modifier.disableSpatialHoverEffect(
      recordFromMap<DisableSpatialHoverEffectRecord>(map, ctx).disabled
    )
  }
}
