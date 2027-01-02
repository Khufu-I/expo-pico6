package expo.modules.pico6.ui.graphics

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.colorspace.Rgb
import androidx.compose.ui.graphics.isSpecified
import androidx.compose.ui.graphics.isUnspecified
import com.pico.spatial.ui.foundation.vibrant.containsVibrant
import com.pico.spatial.ui.foundation.vibrant.obtainVibrant
import com.pico.spatial.ui.foundation.vibrant.withVibrant
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.foundation.vibrant.VibrantName
import expo.modules.pico6.ui.foundation.vibrant.toName
import expo.modules.pico6.ui.graphics.colorspace.ColorSpaceName
import expo.modules.pico6.ui.graphics.colorspace.toName

/** [Color.value] in hexadecimal, as a JavaScript number can't hold all of its 64 bits. */
@OptimizedRecord
data class ColorRecord(@Field val value: String = "0") : Record {
  fun toCompose() = Color(value.toULong(16))
}

private fun Color.toRecord() = ColorRecord(value.toString(16))

/** Forwards to Compose and PICO. `src/ui/graphics/Color.ts` calls these functions by name. */
internal fun ModuleDefinitionBuilder.colorFunctions() {
  Function("Color") {
      red: Float,
      green: Float,
      blue: Float,
      alpha: Float,
      colorSpace: ColorSpaceName
    ->
    Color(red, green, blue, alpha, colorSpace.toCompose()).toRecord()
  }
  Function("Color.hsv") {
      hue: Float,
      saturation: Float,
      value: Float,
      alpha: Float,
      colorSpace: ColorSpaceName
    ->
    Color.hsv(hue, saturation, value, alpha, colorSpace.toCompose() as Rgb).toRecord()
  }
  Function("Color.hsl") {
      hue: Float,
      saturation: Float,
      lightness: Float,
      alpha: Float,
      colorSpace: ColorSpaceName
    ->
    Color.hsl(hue, saturation, lightness, alpha, colorSpace.toCompose() as Rgb).toRecord()
  }
  Function("Color.red") { color: ColorRecord -> color.toCompose().red }
  Function("Color.green") { color: ColorRecord -> color.toCompose().green }
  Function("Color.blue") { color: ColorRecord -> color.toCompose().blue }
  Function("Color.alpha") { color: ColorRecord -> color.toCompose().alpha }
  Function("Color.colorSpace") { color: ColorRecord -> color.toCompose().colorSpace.toName() }
  Function("Color.isSpecified") { color: ColorRecord -> color.toCompose().isSpecified }
  Function("Color.isUnspecified") { color: ColorRecord -> color.toCompose().isUnspecified }
  Function("Color.copy") {
      color: ColorRecord,
      alpha: Float?,
      red: Float?,
      green: Float?,
      blue: Float?
    ->
    val c = color.toCompose()
    c.copy(
      alpha = alpha ?: c.alpha,
      red = red ?: c.red,
      green = green ?: c.green,
      blue = blue ?: c.blue
    ).toRecord()
  }
  Function("Color.convert") { color: ColorRecord, colorSpace: ColorSpaceName ->
    color.toCompose().convert(colorSpace.toCompose()).toRecord()
  }
  Function("Color.withVibrant") { color: ColorRecord, vibrant: VibrantName ->
    color.toCompose().withVibrant(vibrant.toPico()).toRecord()
  }
  Function("Color.obtainVibrant") { color: ColorRecord ->
    color.toCompose().obtainVibrant().toName()
  }
  Function("Color.containsVibrant") { color: ColorRecord ->
    color.toCompose().containsVibrant()
  }
}
