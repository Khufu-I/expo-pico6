package expo.modules.pico6.ui.platform.containers

import com.pico.spatial.ui.platform.containers.ColorScale
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class ColorScaleRecord(
  @Field val r: Float = 1f,
  @Field val g: Float = 1f,
  @Field val b: Float = 1f
) : Record

/** Forwards to PICO's [ColorScale]. `src/ui/platform/containers/ColorScale.ts` calls it by name. */
internal fun ModuleDefinitionBuilder.colorScaleFunctions() {
  Function("ColorScale") { r: Float, g: Float, b: Float ->
    ColorScale(r, g, b).run { ColorScaleRecord(this.r, this.g, this.b) }
  }
}
