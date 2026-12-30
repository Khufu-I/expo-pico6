package expo.modules.pico6.ui.design.calendar

import com.pico.spatial.ui.design.calendar.formatWithSkeleton
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import java.util.Locale

/** Forwards to PICO's [formatWithSkeleton]. `src/ui/design/calendar/formatWithSkeleton.ts` calls it by name. */
internal fun ModuleDefinitionBuilder.calendarFunctions() {
  Function("formatWithSkeleton") { utcTimeMillis: Long, skeleton: String, locale: String? ->
    formatWithSkeleton(
      utcTimeMillis,
      skeleton,
      locale?.let(Locale::forLanguageTag) ?: Locale.getDefault()
    )
  }
}
