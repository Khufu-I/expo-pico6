package expo.modules.pico6.core.math

import com.pico.spatial.core.math.Quat
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class QuatRecord(
  @Field val x: Float = 0f,
  @Field val y: Float = 0f,
  @Field val z: Float = 0f,
  @Field val w: Float = 1f
) : Record {
  fun toPico() = Quat(x, y, z, w)
}

internal fun Quat.toRecord() = QuatRecord(x, y, z, w)

/** Forwards to PICO's [Quat]. `src/core/math/Quat.ts` calls these functions by name. */
internal fun ModuleDefinitionBuilder.quatFunctions() {
  Function("Quat") { x: Float, y: Float, z: Float, w: Float -> Quat(x, y, z, w).toRecord() }
  Function("Quat.identity") { -> Quat.identity().toRecord() }
}
