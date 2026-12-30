package expo.modules.pico6.ui.foundation.content

import com.pico.spatial.ui.foundation.content.orientation
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.pico6.ui.foundation.geometry.toRecord
import expo.modules.pico6.ui.platform.ViewPointRecord

/** Forwards to PICO's [orientation]. `src/ui/platform/ViewPoint.ts` calls it by name. */
internal fun ModuleDefinitionBuilder.viewPointFunctions() {
  Function("ViewPoint.orientation") { viewPoint: ViewPointRecord ->
    viewPoint.toPico().orientation.toRecord()
  }
}
