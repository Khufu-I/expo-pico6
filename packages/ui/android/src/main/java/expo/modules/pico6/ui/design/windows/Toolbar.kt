package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.Toolbar
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.platform.ViewPointName
import expo.modules.pico6.ui.platform.toViewPoints
import expo.modules.ui.ExpoUIView
import expo.modules.ui.UIComposableScope

@OptimizedComposeProps
data class ToolbarProps(
  val followViewpoints: List<ViewPointName>? = null,
  val focusable: Boolean = true,
  val cornerSize: Float? = null
) : ComposeProps

@Composable
fun FunctionalComposableScope.ToolbarContent(props: ToolbarProps) {
  val viewpoints = props.followViewpoints.toViewPoints()
  val corner = props.cornerSize
  if (corner == null) {
    Toolbar(followViewpoints = viewpoints, focusable = props.focusable, supportingContent = null) {
      Children(UIComposableScope(rowScope = this))
    }
  } else {
    Toolbar(cornerSize = corner.dp, followViewpoints = viewpoints, focusable = props.focusable) {
      Children(UIComposableScope(rowScope = this))
    }
  }
}

internal fun ModuleDefinitionBuilder.toolbarView() {
  ExpoUIView<ToolbarProps>("Toolbar") {
    Content { props -> ToolbarContent(props) }
  }
}
