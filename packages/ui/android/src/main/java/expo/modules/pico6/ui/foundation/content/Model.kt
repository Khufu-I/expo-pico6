package expo.modules.pico6.ui.foundation.content

import androidx.compose.runtime.Composable
import com.pico.spatial.ui.foundation.content.Model
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.modifierOf
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList

@OptimizedComposeProps
data class ModelProps(
  val model: LoadedModelRef? = null,
  val modifiers: ModifierList = emptyList()
) : ComposeProps

@Composable
fun FunctionalComposableScope.ModelContent(props: ModelProps) {
  val content = LocalModelViewContent.current
  val model = props.model
  // While the view loads another source, JS can still show the previous model, which PICO destroyed.
  if (model != null && model === content?.model) {
    content.scope.Model(model.ref, modifierOf(props.modifiers))
  }
}

internal fun ModuleDefinitionBuilder.modelView() {
  ExpoUIView<ModelProps>("Model") {
    Content { props -> ModelContent(props) }
  }
}
