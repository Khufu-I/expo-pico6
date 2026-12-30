package expo.modules.pico6.ui.foundation.haptic

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.haptic.controllerHapticFeedback
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.platform.HandControllerHapticTypeRecord
import expo.modules.ui.ModifierRegistry

internal const val CONTROLLER_HAPTIC_FEEDBACK_MODIFIER = "controllerHapticFeedback"

@OptimizedRecord
data class ControllerHapticFeedbackRecord(@Field val type: HandControllerHapticTypeRecord? = null) :
  Record

internal fun registerControllerHapticFeedbackModifier() {
  ModifierRegistry.register(CONTROLLER_HAPTIC_FEEDBACK_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<ControllerHapticFeedbackRecord>(map, ctx)
    Modifier.controllerHapticFeedback(type = record.type?.toPico())
  }
}
