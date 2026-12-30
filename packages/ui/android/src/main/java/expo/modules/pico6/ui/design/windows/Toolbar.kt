package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.windows.Toolbar
import com.pico.spatial.ui.design.windows.ToolbarDefaults
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.SlotContent
import expo.modules.pico6.ui.platform.ViewPointRecord
import expo.modules.pico6.ui.platform.toViewPoints
import expo.modules.ui.ExpoUIView
import expo.modules.ui.UIComposableScope
import expo.modules.ui.isSlotView

@OptimizedComposeProps
data class ToolbarProps(
  val cornerSize: Float = 32f,
  val followViewpoints: List<ViewPointRecord>? = null,
  val focusable: Boolean = true,
  val contentConfiguration: ToolbarSegmentConfigurationRecord? = null,
  val supportingConfiguration: ToolbarSegmentConfigurationRecord? = null,
  val hasSupportingContent: Boolean = false
) : ComposeProps {
  val isSegmented
    get() = contentConfiguration != null || supportingConfiguration != null || hasSupportingContent
}

@Composable
fun FunctionalComposableScope.ToolbarContent(props: ToolbarProps) {
  val viewpoints = props.followViewpoints.toViewPoints()
  if (!props.isSegmented) {
    Toolbar(
      cornerSize = props.cornerSize.dp,
      followViewpoints = viewpoints,
      focusable = props.focusable
    ) {
      Children(UIComposableScope(rowScope = this))
    }
    return
  }
  Toolbar(
    followViewpoints = viewpoints,
    focusable = props.focusable,
    contentConfiguration =
      props.contentConfiguration?.toPico() ?: ToolbarDefaults.contentConfiguration(),
    supportingConfiguration =
      props.supportingConfiguration?.toPico() ?: ToolbarDefaults.supportingConfiguration(),
    supportingContent = if (props.hasSupportingContent) {
      { view.SlotContent("supportingContent", UIComposableScope(rowScope = this)) }
    } else {
      null
    }
  ) {
    Children(UIComposableScope(rowScope = this)) { !isSlotView(it) }
  }
}

internal fun ModuleDefinitionBuilder.toolbarView() {
  ExpoUIView<ToolbarProps>("Toolbar") {
    Content { props -> ToolbarContent(props) }
  }
}
