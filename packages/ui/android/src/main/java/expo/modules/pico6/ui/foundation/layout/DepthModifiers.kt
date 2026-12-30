package expo.modules.pico6.ui.foundation.layout

import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.foundation.layout.depth
import com.pico.spatial.ui.foundation.layout.depthIn
import com.pico.spatial.ui.foundation.layout.requiredDepth
import com.pico.spatial.ui.foundation.layout.requiredDepthIn
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

private const val DEPTH_MODIFIER = "depth"
private const val DEPTH_IN_MODIFIER = "depthIn"
private const val REQUIRED_DEPTH_MODIFIER = "requiredDepth"
private const val REQUIRED_DEPTH_IN_MODIFIER = "requiredDepthIn"

internal val DEPTH_MODIFIERS =
  listOf(DEPTH_MODIFIER, DEPTH_IN_MODIFIER, REQUIRED_DEPTH_MODIFIER, REQUIRED_DEPTH_IN_MODIFIER)

/** `NaN` is `Dp.Unspecified`. */
@OptimizedRecord
data class DepthRecord(@Field val depth: Float = Float.NaN) : Record

@OptimizedRecord
data class DepthInRecord(@Field val min: Float = Float.NaN, @Field val max: Float = Float.NaN) :
  Record

internal fun registerDepthModifiers() {
  ModifierRegistry.register(DEPTH_MODIFIER) { map, _, ctx, _ ->
    Modifier.depth(recordFromMap<DepthRecord>(map, ctx).depth.dp)
  }
  ModifierRegistry.register(DEPTH_IN_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<DepthInRecord>(map, ctx)
    Modifier.depthIn(record.min.dp, record.max.dp)
  }
  ModifierRegistry.register(REQUIRED_DEPTH_MODIFIER) { map, _, ctx, _ ->
    Modifier.requiredDepth(recordFromMap<DepthRecord>(map, ctx).depth.dp)
  }
  ModifierRegistry.register(REQUIRED_DEPTH_IN_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<DepthInRecord>(map, ctx)
    Modifier.requiredDepthIn(record.min.dp, record.max.dp)
  }
}
