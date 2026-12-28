package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import com.pico.spatial.ui.design.windows.SpatialPopup
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.modifierOf
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import expo.modules.ui.UIComposableScope

@OptimizedComposeProps
data class SpatialPopupProps(
  val disableMaterialBackground: Boolean = false,
  val modifiers: ModifierList = emptyList()
) : ComposeProps

@Composable
fun FunctionalComposableScope.SpatialPopupContent(
  props: SpatialPopupProps,
  onDismissRequest: () -> Unit
) {
  SpatialPopup(
    onDismissRequest = onDismissRequest,
    modifier = modifierOf(props.modifiers),
    disableMaterialBackground = props.disableMaterialBackground
  ) {
    Children(UIComposableScope(boxScope = this))
  }
}

internal fun ModuleDefinitionBuilder.spatialPopupView() {
  ExpoUIView<SpatialPopupProps>("SpatialPopup") {
    val onDismissRequest by Event<Unit>()
    Content { props -> SpatialPopupContent(props) { onDismissRequest(Unit) } }
  }
}
