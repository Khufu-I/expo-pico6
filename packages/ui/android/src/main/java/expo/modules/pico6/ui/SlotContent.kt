package expo.modules.pico6.ui

import android.view.ViewGroup
import androidx.compose.runtime.Composable
import expo.modules.kotlin.views.ComposableScope
import expo.modules.ui.UIComposableScope
import expo.modules.ui.findChildSlotView

/** Renders the children marked for [slotName], or nothing while they aren't mounted. */
@Composable
internal fun ViewGroup.SlotContent(slotName: String, scope: ComposableScope = UIComposableScope()) {
  val slot = findChildSlotView(this, slotName) ?: return
  with(scope) { with(slot) { Content() } }
}

/** The slot [slotName], or null if it isn't in [slots], the names of the slots that have children. */
internal fun ViewGroup.slotOrNull(
  slots: List<String>,
  slotName: String
): (@Composable () -> Unit)? = if (slotName in slots) ({ SlotContent(slotName) }) else null
