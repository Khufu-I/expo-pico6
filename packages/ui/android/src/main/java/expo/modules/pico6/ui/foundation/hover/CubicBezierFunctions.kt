package expo.modules.pico6.ui.foundation.hover

import androidx.compose.ui.geometry.Offset
import com.pico.spatial.ui.foundation.hover.CubicBezier
import com.pico.spatial.ui.foundation.hover.toCubicBezier
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.animation.core.CubicBezierEasingRecord

@OptimizedRecord
data class OffsetRecord(@Field val x: Float = 0f, @Field val y: Float = 0f) : Record

@OptimizedRecord
data class CubicBezierRecord(
  @Field val p1: OffsetRecord = OffsetRecord(),
  @Field val p2: OffsetRecord = OffsetRecord(1f, 1f)
) : Record

private fun Offset.toRecord() = OffsetRecord(x, y)

private fun CubicBezier.toRecord() = CubicBezierRecord(p1.toRecord(), p2.toRecord())

/** Forwards to PICO and Compose. `src/animation/core/CubicBezierEasing.ts` calls these by name. */
internal fun ModuleDefinitionBuilder.cubicBezierFunctions() {
  Function("toCubicBezier") { easing: CubicBezierEasingRecord ->
    easing.toCompose().toCubicBezier().toRecord()
  }
  Function("CubicBezierEasing.transform") { easing: CubicBezierEasingRecord, fraction: Float ->
    easing.toCompose().transform(fraction)
  }
}
