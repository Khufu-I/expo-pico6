package expo.modules.pico6.ui.platform

import com.pico.spatial.ui.platform.LengthUnit
import com.pico.spatial.ui.platform.centimeters2Meters
import com.pico.spatial.ui.platform.convertFromMeters
import com.pico.spatial.ui.platform.convertToMeters
import com.pico.spatial.ui.platform.meters2Centimeters
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.types.Enumerable

enum class LengthUnitName(val value: String) : Enumerable {
  METERS("Meters"),
  CENTIMETERS("Centimeters");

  fun toPico() = when (this) {
    METERS -> LengthUnit.Meters
    CENTIMETERS -> LengthUnit.Centimeters
  }
}

/** Forwards to PICO's extensions on [Float]. `src/ui/platform/lengthConversions.ts` calls them by name. */
internal fun ModuleDefinitionBuilder.lengthConversionFunctions() {
  Function("convertToMeters") { value: Float, fromUnit: LengthUnitName ->
    value.convertToMeters(fromUnit.toPico())
  }
  Function("convertFromMeters") { value: Float, toUnit: LengthUnitName ->
    value.convertFromMeters(toUnit.toPico())
  }
  Function("centimeters2Meters") { value: Float -> value.centimeters2Meters }
  Function("meters2Centimeters") { value: Float -> value.meters2Centimeters }
}
