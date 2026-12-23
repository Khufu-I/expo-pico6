package expo.modules.pico6.runtime

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import com.facebook.react.ReactApplication
import com.pico.spatial.ui.design.PicoTheme
import com.pico.spatial.ui.foundation.dsl.DefaultWindowContainer
import com.pico.spatial.ui.foundation.dsl.SpatialAppScope

private const val MAIN_COMPONENT = "main"

/** Spatial entry point, started from `MainApplication` with `launch(::mainApp)`. */
fun mainApp(scope: SpatialAppScope) {
  scope.DefaultWindowContainer {
    PicoTheme {
      ReactSurfaceHost(MAIN_COMPONENT)
    }
  }
}

/** Mounts a React Native surface from the application's `ReactHost` in the current composition. */
@Composable
fun ReactSurfaceHost(moduleName: String, modifier: Modifier = Modifier) {
  val context = LocalContext.current
  val surface = remember(context, moduleName) {
    val application = context.applicationContext as? ReactApplication
      ?: error("The application must implement ReactApplication")
    val reactHost = requireNotNull(application.reactHost) { "ReactApplication.reactHost is null" }
    reactHost.createSurface(context, moduleName, null)
  }

  DisposableEffect(surface) {
    surface.start()
    onDispose {
      surface.stop()
      surface.detach()
    }
  }

  AndroidView(
    factory = { requireNotNull(surface.view) { "ReactSurface has no view" } },
    modifier = modifier.fillMaxSize()
  )
}
