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
