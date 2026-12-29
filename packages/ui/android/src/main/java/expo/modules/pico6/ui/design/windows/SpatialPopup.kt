package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import androidx.compose.ui.window.PopupProperties
import com.pico.spatial.ui.design.tokens.LocalTokensBearer
import com.pico.spatial.ui.design.windows.SpatialPopup
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.modifierOf
import expo.modules.pico6.ui.unit.DpValue
import expo.modules.pico6.ui.unit.toDp
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import expo.modules.ui.UIComposableScope
import expo.modules.ui.menu.ExpoPopupProperties

@OptimizedComposeProps
data class SpatialPopupProps(
  val modifiers: ModifierList = emptyList(),
  val popupPositionProvider: PopupPositionProviderRecord? = null,
  val cornerRadius: DpValue? = null,
  val defaultMinWidth: DpValue? = null,
  val defaultMinHeight: DpValue? = null,
  val disableMaterialBackground: Boolean = false,
  val properties: ExpoPopupProperties? = null
) : ComposeProps

/** The value of `SpatialPopupDefaults.DefaultPopupProperties`, which isn't public. */
private val DefaultPopupProperties = ExpoPopupProperties(clippingEnabled = false)

@Composable
fun FunctionalComposableScope.SpatialPopupContent(
  props: SpatialPopupProps,
  onDismissRequest: () -> Unit
) {
  // The same tokens as `SpatialPopupDefaults`.
  val dimension = LocalTokensBearer.current.dimension
  val properties = props.properties ?: DefaultPopupProperties
  SpatialPopup(
    onDismissRequest = onDismissRequest,
    modifier = modifierOf(props.modifiers),
    popupPositionProvider = props.popupPositionProvider.toPico(),
    cornerRadius = props.cornerRadius?.toDp() ?: dimension.RadiusExtraLarge,
    defaultMinWidth = props.defaultMinWidth?.toDp() ?: dimension.WidthMedium,
    defaultMinHeight = props.defaultMinHeight?.toDp() ?: dimension.HeightMin,
    disableMaterialBackground = props.disableMaterialBackground,
    properties = PopupProperties(
      focusable = properties.focusable,
      dismissOnBackPress = properties.dismissOnBackPress,
      dismissOnClickOutside = properties.dismissOnClickOutside,
      clippingEnabled = properties.clippingEnabled
    )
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
