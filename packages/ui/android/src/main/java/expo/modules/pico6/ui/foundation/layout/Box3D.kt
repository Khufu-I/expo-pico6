package expo.modules.pico6.ui.foundation.layout

import androidx.compose.foundation.layout.BoxScope
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.layout.Box3D
import com.pico.spatial.ui.foundation.layout.Box3DScope
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.modifierOf
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import expo.modules.ui.UIComposableScope

@OptimizedComposeProps
data class Box3DProps(
  val modifiers: ModifierList = emptyList(),
  val depthAlignment: DepthAlignmentName = DepthAlignmentName.DEPTH_CENTER,
  val propagateMinConstraints: Boolean = false
) : ComposeProps

/** Bridges [Box3DScope] to `@expo/ui`'s [BoxScope]-based `align` and `matchParentSize` modifiers. */
private class Box3DBoxScope(private val scope: Box3DScope) : BoxScope {
  override fun Modifier.align(alignment: Alignment): Modifier =
    with(scope) { this@align.align(alignment) }

  override fun Modifier.matchParentSize(): Modifier =
    with(scope) { this@matchParentSize.matchParentSize() }
}

@Composable
fun FunctionalComposableScope.Box3DContent(props: Box3DProps) {
  Box3D(
    modifier = modifierOf(props.modifiers),
    depthAlignment = props.depthAlignment.toPico(),
    propagateMinConstraints = props.propagateMinConstraints
  ) {
    Children(UIComposableScope(boxScope = Box3DBoxScope(this)))
  }
}

internal fun ModuleDefinitionBuilder.box3DView() {
  ExpoUIView<Box3DProps>("Box3D") {
    Content { props -> Box3DContent(props) }
  }
}
