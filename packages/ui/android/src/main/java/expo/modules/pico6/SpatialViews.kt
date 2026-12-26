package expo.modules.pico6

import android.graphics.BitmapFactory
import android.net.Uri
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.movableContentOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.Icon
import com.pico.spatial.ui.design.NumberBadge
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.stereoImage.StereoImage
import com.pico.spatial.ui.design.windows.SpatialPopup
import com.pico.spatial.ui.design.windows.Subwindow
import com.pico.spatial.ui.design.windows.TabBar
import com.pico.spatial.ui.design.windows.Toolbar
import com.pico.spatial.ui.foundation.content.Model
import com.pico.spatial.ui.foundation.content.ModelLoadingState
import com.pico.spatial.ui.foundation.content.Source
import com.pico.spatial.ui.foundation.content.SpatialModelScope
import com.pico.spatial.ui.foundation.content.SpatialModelView
import com.pico.spatial.ui.foundation.geometry.DpOffset3D
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.ui.ModifierList
import expo.modules.ui.ModifierRegistry
import expo.modules.ui.UIComposableScope
import java.io.File
import java.io.IOException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@Composable
private fun FunctionalComposableScope.modifierOf(modifiers: ModifierList) =
  ModifierRegistry.applyModifiers(modifiers, appContext, composableScope, globalEventDispatcher)

private fun isRemote(uri: String) = uri.startsWith("http://") || uri.startsWith("https://")

private fun filePath(uri: String): String =
  if (uri.startsWith("file:")) requireNotNull(Uri.parse(uri).path) { "Invalid file URI: $uri" } else uri

// region SpatialModelView

@OptimizedRecord
data class ModelSourceRecord(
  @Field val uri: String = ""
) : Record

@OptimizedRecord
data class ModelLoadedEvent(
  /** For `takeLoadedModel`. */
  @Field val id: Int = 0,
  @Field val animations: List<String> = emptyList()
) : Record

@OptimizedRecord
data class ErrorEvent(
  @Field val message: String = ""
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
private class ModelViewContent(val scope: SpatialModelScope, val model: LoadedModelRef?)

private val LocalModelViewContent = compositionLocalOf<ModelViewContent?> { null }

@Composable
fun FunctionalComposableScope.SpatialModelViewContent(
  props: SpatialModelViewProps,
  pendingModels: PendingModels,
  onLoad: () -> Unit,
  onSuccess: (ModelLoadedEvent) -> Unit,
  onError: (ErrorEvent) -> Unit
) {
  val context = LocalContext.current
  val uri = props.source.uri
  val currentOnLoad by rememberUpdatedState(onLoad)
  val currentOnSuccess by rememberUpdatedState(onSuccess)
  val currentOnError by rememberUpdatedState(onError)
  var source by remember(uri) { mutableStateOf<Source<*>?>(null) }

  // Leaving the composition or changing the URI cancels the download.
  LaunchedEffect(uri) {
    try {
      source = when {
        uri.isEmpty() -> null
        isRemote(uri) -> {
          currentOnLoad()
          Source.file(SpatialAssetCache.resolve(context, uri))
        }
        uri.startsWith("asset://") -> Source.assets(uri.removePrefix("asset://").trimStart('/'))
        else -> Source.file(File(filePath(uri)))
      }
    } catch (e: CancellationException) {
      throw e
    } catch (e: Exception) {
      currentOnError(ErrorEvent(e.message ?: e.toString()))
    }
  }

  val modifier = modifierOf(props.modifiers)
  // Movable, so children keep their state when the placeholder is replaced by the model view.
  val children = remember { movableContentOf { Children(UIComposableScope()) } }
  val resolved = source
  if (resolved == null) {
    // Keeps the layout stable while a remote model downloads.
    Box(modifier, contentAlignment = Alignment.Center) { children() }
    return
  }

  SpatialModelView(
    source = resolved,
    modifier = modifier,
    resizability = props.resizability.toPico()
  ) { state ->
    if (props.showsModel) {
      if (state is ModelLoadingState.Success) Model(state.model)
      return@SpatialModelView
    }

    val model = remember(state) { (state as? ModelLoadingState.Success)?.let { LoadedModelRef(it.model) } }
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
        // Remote sources already reported the start of the download.
        else -> if (!isRemote(uri)) currentOnLoad()
      }
    }
    val content = remember(this, model) { ModelViewContent(this, model) }
    CompositionLocalProvider(LocalModelViewContent provides content) { children() }
  }
}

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

// endregion

// region StereoImage

@OptimizedComposeProps
data class StereoImageProps(
  val uri: String = "",
  val textureLayout: TextureLayoutName = TextureLayoutName.SIDE_BY_SIDE,
  val modifiers: ModifierList = emptyList()
) : ComposeProps

@Composable
fun FunctionalComposableScope.StereoImageContent(props: StereoImageProps, onError: (ErrorEvent) -> Unit) {
  val context = LocalContext.current
  val uri = props.uri
  val modifier = modifierOf(props.modifiers)
  val layout = props.textureLayout.toPico()

  if (uri.startsWith("asset://")) {
    StereoImage(assetUri = uri, textureLayout = layout, modifier = modifier)
    return
  }

  // PICO only reads asset URIs itself, so files and remote images are decoded here.
  val currentOnError by rememberUpdatedState(onError)
  var bitmap by remember(uri) { mutableStateOf<ImageBitmap?>(null) }
  LaunchedEffect(uri) {
    if (uri.isEmpty()) return@LaunchedEffect
    try {
      val file = if (isRemote(uri)) SpatialAssetCache.resolve(context, uri) else File(filePath(uri))
      bitmap = withContext(Dispatchers.IO) {
        BitmapFactory.decodeFile(file.path)?.asImageBitmap() ?: throw IOException("Could not decode $uri")
      }
    } catch (e: CancellationException) {
      throw e
    } catch (e: Exception) {
      currentOnError(ErrorEvent(e.message ?: e.toString()))
    }
  }

  val decoded = bitmap
  if (decoded == null) {
    Box(modifier)
  } else {
    StereoImage(bitmap = decoded, textureLayout = layout, modifier = modifier)
  }
}

// endregion

// region Windows

@OptimizedComposeProps
data class SubwindowProps(
  val placement: PlacementName = PlacementName.DEFAULT,
  val gap: Float? = null,
  val offset: Vector3Record? = null,
  val rotation3D: Rotate3DRecord? = null,
  val followViewpoints: List<ViewPointName>? = null,
  val focusable: Boolean = true
) : ComposeProps

@Composable
fun FunctionalComposableScope.SubwindowContent(props: SubwindowProps) {
  val rotation = props.rotation3D?.toRotation3D()
  val viewpoints = props.followViewpoints.toViewPoints()
  val placement = props.placement.toPico()
  val offset = props.offset?.toDpOffset3D() ?: props.gap?.let { gap ->
    // PICO's docs say Default is on the left in LTR, but its implementation resolves it to the right.
    val isRight = when (props.placement) {
      PlacementName.RIGHT -> true
      PlacementName.LEFT -> false
      PlacementName.DEFAULT -> LocalLayoutDirection.current == LayoutDirection.Ltr
    }
    DpOffset3D((if (isRight) gap else -gap).dp, 0.dp, 0.dp)
  }
  if (offset == null) {
    Subwindow(rotation, viewpoints, placement, focusable = props.focusable) {
      Children(UIComposableScope(boxScope = this))
    }
  } else {
    Subwindow(rotation, viewpoints, placement, offset, props.focusable) {
      Children(UIComposableScope(boxScope = this))
    }
  }
}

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

@OptimizedComposeProps
data class SpatialPopupProps(
  val disableMaterialBackground: Boolean = false,
  val modifiers: ModifierList = emptyList()
) : ComposeProps

@Composable
fun FunctionalComposableScope.SpatialPopupContent(props: SpatialPopupProps, onDismissRequest: () -> Unit) {
  SpatialPopup(
    onDismissRequest = onDismissRequest,
    modifier = modifierOf(props.modifiers),
    disableMaterialBackground = props.disableMaterialBackground
  ) {
    Children(UIComposableScope(boxScope = this))
  }
}

@OptimizedRecord
data class TabBarItemRecord(
  @Field val key: String = "",
  @Field val title: String = "",
  /** Name of an Android drawable resource. */
  @Field val icon: String? = null,
  @Field val badge: Int? = null
) : Record

@OptimizedRecord
data class TabSelectedEvent(
  @Field val key: String = ""
) : Record

@OptimizedComposeProps
data class TabBarProps(
  val items: List<TabBarItemRecord> = emptyList(),
  val selectedKey: String? = null,
  val followViewpoints: List<ViewPointName>? = null,
  val focusable: Boolean = true
) : ComposeProps

@Composable
fun TabBarContent(props: TabBarProps, onSelect: (TabSelectedEvent) -> Unit) {
  val context = LocalContext.current
  TabBar(followViewpoints = props.followViewpoints.toViewPoints(), focusable = props.focusable) {
    props.items.forEach { tab ->
      val icon = tab.icon
        ?.let { context.resources.getIdentifier(it, "drawable", context.packageName) }
        ?.takeIf { it != 0 }
      item(
        selected = tab.key == props.selectedKey,
        onClick = { onSelect(TabSelectedEvent(tab.key)) },
        mainContent = {
          if (icon != null) Icon(painterResource(icon), contentDescription = tab.title) else Text(tab.title)
        },
        badge = tab.badge?.let { count -> { NumberBadge(number = count) } },
        supportContent = if (icon != null) ({ Text(tab.title) }) else null
      )
    }
  }
}

// endregion
