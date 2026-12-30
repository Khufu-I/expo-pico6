package expo.modules.pico6.ui.foundation.spatialhittest

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.annotation.ExperimentalSpatialUIApi
import com.pico.spatial.ui.foundation.spatialhittest.enableSpatialHittestProvider
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val ENABLE_SPATIAL_HITTEST_PROVIDER_MODIFIER = "enableSpatialHittestProvider"

@OptimizedRecord
data class EnableSpatialHittestProviderRecord(@Field val enable: Boolean = true) : Record

@OptIn(ExperimentalSpatialUIApi::class)
internal fun registerEnableSpatialHittestProviderModifier() {
  ModifierRegistry.register(ENABLE_SPATIAL_HITTEST_PROVIDER_MODIFIER) { map, _, ctx, _ ->
    Modifier.enableSpatialHittestProvider(
      recordFromMap<EnableSpatialHittestProviderRecord>(map, ctx).enable
    )
  }
}
