package expo.modules.pico6.ui.foundation.content

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import com.pico.spatial.ui.foundation.content.Model
import com.pico.spatial.ui.foundation.content.ModelLoadingState
import com.pico.spatial.ui.foundation.content.SpatialModelScope
import com.pico.spatial.ui.foundation.content.SpatialModelView
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.ErrorEvent
import expo.modules.pico6.ui.modifierOf
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import expo.modules.ui.UIComposableScope

@OptimizedRecord
data class ModelLoadedEvent(
  /** For `takeLoadedModel`. */
  @Field val id: Int = 0,
  @Field val animations: List<String> = emptyList()
) : Record

@OptimizedComposeProps
data class SpatialModelViewProps(
  val source: ModelSourceRecord = ModelSourceRecord(),
  val resizability: ResizabilityName = ResizabilityName.NONE,
  /** Shows the model without JS, instead of the children. */
  val showsModel: Boolean = false,
  val modifiers: ModifierList = emptyList()
) : ComposeProps

/** What a [ModelContent] needs from the [SpatialModelView] around it. */
internal class ModelViewContent(val scope: SpatialModelScope, val model: LoadedModelRef?)

internal val LocalModelViewContent = compositionLocalOf<ModelViewContent?> { null }

@Composable
fun FunctionalComposableScope.SpatialModelViewContent(
  props: SpatialModelViewProps,
  pendingModels: PendingModels,
  onLoad: () -> Unit,
  onSuccess: (ModelLoadedEvent) -> Unit,
  onError: (ErrorEvent) -> Unit
) {
  val currentOnLoad by rememberUpdatedState(onLoad)
  val currentOnSuccess by rememberUpdatedState(onSuccess)
  val currentOnError by rememberUpdatedState(onError)

  SpatialModelView(
    source = props.source.toPico(),
    modifier = modifierOf(props.modifiers),
    resizability = props.resizability.toPico()
  ) { state ->
    if (props.showsModel) {
      if (state is ModelLoadingState.Success) Model(state.model)
      return@SpatialModelView
    }

    val model =
      remember(state) { (state as? ModelLoadingState.Success)?.let { LoadedModelRef(it.model) } }
    DisposableEffect(model) {
      onDispose {
        model?.onUnload()
        model?.let(pendingModels::remove)
      }
    }
    LaunchedEffect(state) {
      when (state) {
        is ModelLoadingState.Success -> model?.let {
          val animations = it.loadAnimationNames()
          currentOnSuccess(ModelLoadedEvent(pendingModels.add(it), animations))
        }

        is ModelLoadingState.Error -> currentOnError(ErrorEvent(state.reason))

        is ModelLoadingState.Loading -> currentOnLoad()
      }
    }
    val content = remember(this, model) { ModelViewContent(this, model) }
    CompositionLocalProvider(LocalModelViewContent provides content) {
      Children(UIComposableScope())
    }
  }
}

internal fun ModuleDefinitionBuilder.spatialModelView(pendingModels: PendingModels) {
  ExpoUIView<SpatialModelViewProps>("SpatialModelView") {
    val onLoad by Event<Unit>()
    val onSuccess by Event<ModelLoadedEvent>()
    val onError by Event<ErrorEvent>()
    Content { props ->
      SpatialModelViewContent(
        props,
        pendingModels,
        { onLoad(Unit) },
        { onSuccess(it) },
        { onError(it) }
      )
    }
  }
}
