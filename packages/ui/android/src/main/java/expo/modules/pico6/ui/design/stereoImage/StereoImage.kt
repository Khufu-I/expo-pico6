package expo.modules.pico6.ui.design.stereoImage

import android.graphics.BitmapFactory
import android.net.Uri
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.pico.spatial.ui.design.stereoImage.StereoImage
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.ErrorEvent
import expo.modules.pico6.ui.modifierOf
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import java.io.IOException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private fun filePath(uri: String): String = if (uri.startsWith("file:")) {
  requireNotNull(Uri.parse(uri).path) {
    "Invalid file URI: $uri"
  }
} else {
  uri
}

@OptimizedComposeProps
data class StereoImageProps(
  val assetUri: String = "",
  val textureLayout: TextureLayoutName = TextureLayoutName.NONE,
  val deviceCrop: DeviceCropRecord? = null,
  val modifiers: ModifierList = emptyList()
) : ComposeProps

@Composable
fun FunctionalComposableScope.StereoImageContent(
  props: StereoImageProps,
  onError: (ErrorEvent) -> Unit
) {
  val uri = props.assetUri
  val modifier = modifierOf(props.modifiers)
  val layout = props.textureLayout.toPico()
  val crop = props.deviceCrop?.toDeviceCrop()

  if (uri.startsWith("asset://")) {
    StereoImage(assetUri = uri, textureLayout = layout, deviceCrop = crop, modifier = modifier)
    return
  }

  // PICO only reads asset URIs itself, so files are decoded here.
  val currentOnError by rememberUpdatedState(onError)
  var bitmap by remember(uri) { mutableStateOf<ImageBitmap?>(null) }
  LaunchedEffect(uri) {
    if (uri.isEmpty()) return@LaunchedEffect
    try {
      bitmap = withContext(Dispatchers.IO) {
        BitmapFactory.decodeFile(filePath(uri))?.asImageBitmap()
          ?: throw IOException("Could not decode $uri")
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
    StereoImage(bitmap = decoded, textureLayout = layout, deviceCrop = crop, modifier = modifier)
  }
}

internal fun ModuleDefinitionBuilder.stereoImageView() {
  ExpoUIView<StereoImageProps>("StereoImage") {
    val onError by Event<ErrorEvent>()
    Content { props -> StereoImageContent(props) { onError(it) } }
  }
}
