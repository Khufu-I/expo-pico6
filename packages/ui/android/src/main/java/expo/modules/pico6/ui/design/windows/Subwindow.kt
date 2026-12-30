package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import com.pico.spatial.ui.design.windows.Subwindow
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.foundation.geometry.Rotate3DRecord
import expo.modules.pico6.ui.foundation.geometry.Vector3Record
import expo.modules.pico6.ui.foundation.geometry.toDpOffset3D
import expo.modules.pico6.ui.platform.ViewPointRecord
import expo.modules.pico6.ui.platform.toViewPoints
import expo.modules.ui.ExpoUIView
import expo.modules.ui.UIComposableScope

@OptimizedComposeProps
data class SubwindowProps(
  val rotation3D: Rotate3DRecord? = null,
  val followViewpoints: List<ViewPointRecord>? = null,
  val placement: SubwindowPlacementName = SubwindowPlacementName.DEFAULT,
  val offset: Vector3Record? = null,
  val focusable: Boolean = true
) : ComposeProps

@Composable
fun FunctionalComposableScope.SubwindowContent(props: SubwindowProps) {
  val rotation = props.rotation3D?.toRotation3D()
  val viewpoints = props.followViewpoints.toViewPoints()
  val placement = props.placement.toPico()
  val offset = props.offset?.toDpOffset3D()
  if (offset == null) {
    // PICO's default offset depends on the side, and isn't public.
    Subwindow(rotation, viewpoints, placement, focusable = props.focusable) {
      Children(UIComposableScope(boxScope = this))
    }
  } else {
    Subwindow(rotation, viewpoints, placement, offset, props.focusable) {
      Children(UIComposableScope(boxScope = this))
    }
  }
}

internal fun ModuleDefinitionBuilder.subwindowView() {
  ExpoUIView<SubwindowProps>("Subwindow") {
    Content { props -> SubwindowContent(props) }
  }
}
