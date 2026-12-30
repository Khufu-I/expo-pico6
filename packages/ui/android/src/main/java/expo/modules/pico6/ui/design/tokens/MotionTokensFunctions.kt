package expo.modules.pico6.ui.design.tokens

import androidx.compose.animation.core.Easing
import com.pico.spatial.ui.design.tokens.MotionTokens
import com.pico.spatial.ui.design.tokens.SpringEasingArgs
import com.pico.spatial.ui.foundation.hover.toCubicBezier
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.animation.core.CubicBezierEasingRecord

@OptimizedRecord
data class SpringEasingArgsRecord(
  @Field val dampingRatio: Float = Float.NaN,
  @Field val stiffness: Float = Float.NaN
) : Record

private fun SpringEasingArgs.toRecord() = SpringEasingArgsRecord(dampingRatio, stiffness)

/** An [Easing] doesn't expose its control points, but PICO's [toCubicBezier] does. */
private fun Easing.toRecord() = toCubicBezier().run {
  CubicBezierEasingRecord(p1.x, p1.y, p2.x, p2.y)
}

private fun motionTokens() = with(MotionTokens) {
  mapOf(
    "springEasingGradual" to springEasingGradual.toRecord(),
    "springEasingSteady" to springEasingSteady.toRecord(),
    "springEasingRapid" to springEasingRapid.toRecord(),
    "springEasingInstant" to springEasingInstant.toRecord(),
    "springEasingSnapy" to springEasingSnapy.toRecord(),
    "springEasingFair" to springEasingFair.toRecord(),
    "springEasingBouncy" to springEasingBouncy.toRecord(),
    "bezierEasingStandard" to bezierEasingStandard.toRecord(),
    "bezierEasingDecelerate" to bezierEasingDecelerate.toRecord(),
    "bezierEasingAccelerate" to bezierEasingAccelerate.toRecord(),
    "bezierEasingPowerStandard" to bezierEasingPowerStandard.toRecord(),
    "bezierEasingPowerDecelerate" to bezierEasingPowerDecelerate.toRecord(),
    "bezierEasingPowerAccelerate" to bezierEasingPowerAccelerate.toRecord(),
    "durationShort1" to durationShort1,
    "durationShort2" to durationShort2,
    "durationShort3" to durationShort3,
    "durationMedium1" to durationMedium1,
    "durationMedium2" to durationMedium2,
    "durationMedium3" to durationMedium3,
    "durationMedium4" to durationMedium4,
    "durationLong1" to durationLong1,
    "durationLong2" to durationLong2,
    "durationLong3" to durationLong3,
    "durationLong4" to durationLong4
  )
}

/** Forwards to PICO's [MotionTokens]. `src/ui/design/tokens/MotionTokens.ts` calls it by name. */
internal fun ModuleDefinitionBuilder.motionTokensFunctions() {
  Function("MotionTokens") { -> motionTokens() }
}
