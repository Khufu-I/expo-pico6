package expo.modules.pico6.ui.design.windows

import com.pico.spatial.ui.design.windows.CoachmarkDirection
import expo.modules.kotlin.types.Enumerable

enum class CoachmarkDirectionName(val value: String) : Enumerable {
  TO_START("ToStart"),
  TO_END("ToEnd"),
  ABOVE("Above"),
  BELOW("Below");

  fun toPico() = when (this) {
    TO_START -> CoachmarkDirection.ToStart
    TO_END -> CoachmarkDirection.ToEnd
    ABOVE -> CoachmarkDirection.Above
    BELOW -> CoachmarkDirection.Below
  }
}
