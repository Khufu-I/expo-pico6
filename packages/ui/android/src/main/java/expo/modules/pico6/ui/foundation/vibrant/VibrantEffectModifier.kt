package expo.modules.pico6.ui.foundation.vibrant

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.vibrant.vibrantEffect
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val VIBRANT_EFFECT_MODIFIER = "vibrantEffect"

@OptimizedRecord
data class VibrantEffectRecord(@Field val vibrant: VibrantName = VibrantName.UNSPECIFIED) : Record

internal fun registerVibrantEffectModifier() {
  ModifierRegistry.register(VIBRANT_EFFECT_MODIFIER) { map, _, ctx, _ ->
    Modifier.vibrantEffect(recordFromMap<VibrantEffectRecord>(map, ctx).vibrant.toPico())
  }
}
