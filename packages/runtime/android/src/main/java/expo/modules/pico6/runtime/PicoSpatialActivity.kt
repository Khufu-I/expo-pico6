package expo.modules.pico6.runtime

import android.content.Intent
import android.content.res.Configuration
import android.os.Bundle
import android.view.KeyEvent
import androidx.activity.OnBackPressedCallback
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.modules.core.DefaultHardwareBackBtnHandler
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener
import com.pico.spatial.ui.platform.stub.SpatialLaunchActivity

/**
 * PICO requires the launch activity to extend [SpatialLaunchActivity], so it can't be a
 * `ReactActivity`. This class forwards what `ReactActivity` normally would to the [ReactHost].
 */
abstract class PicoSpatialActivity :
  SpatialLaunchActivity(),
  DefaultHardwareBackBtnHandler,
  PermissionAwareActivity {
  private val reactHost: ReactHost?
    get() = (application as? ReactApplication)?.reactHost

  private var permissionListener: PermissionListener? = null

  private val backCallback = object : OnBackPressedCallback(true) {
    override fun handleOnBackPressed() {
      // JS gets the event first and calls `invokeDefaultOnBackPressed` when it doesn't handle it.
      if (reactHost?.onBackPressed() != true) {
        invokeDefaultOnBackPressed()
      }
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    onBackPressedDispatcher.addCallback(this, backCallback)
  }

  override fun onResume() {
    super.onResume()
    reactHost?.onHostResume(this, this)
  }

  override fun onPause() {
    reactHost?.onHostPause(this)
    super.onPause()
  }

  override fun onDestroy() {
    reactHost?.onHostDestroy(this)
    super.onDestroy()
  }

  override fun onUserLeaveHint() {
    super.onUserLeaveHint()
    reactHost?.onHostLeaveHint(this)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    reactHost?.onNewIntent(intent)
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    reactHost?.onWindowFocusChange(hasFocus)
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    reactHost?.onConfigurationChanged(this)
  }

  @Deprecated("Required to forward results to React Native")
  override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
    @Suppress("DEPRECATION")
    super.onActivityResult(requestCode, resultCode, data)
    reactHost?.onActivityResult(this, requestCode, resultCode, data)
  }

  override fun onKeyUp(keyCode: Int, event: KeyEvent): Boolean {
    val devSupport = reactHost?.devSupportManager
    if (keyCode == KeyEvent.KEYCODE_MENU && devSupport?.devSupportEnabled == true) {
      devSupport.showDevOptionsDialog()
      return true
    }
    return super.onKeyUp(keyCode, event)
  }

  override fun invokeDefaultOnBackPressed() {
    backCallback.isEnabled = false
    onBackPressedDispatcher.onBackPressed()
    backCallback.isEnabled = true
  }

  override fun requestPermissions(
    permissions: Array<String>,
    requestCode: Int,
    listener: PermissionListener?
  ) {
    permissionListener = listener
    requestPermissions(permissions, requestCode)
  }

  @Deprecated("Required to forward results to React Native")
  override fun onRequestPermissionsResult(
    requestCode: Int,
    permissions: Array<String>,
    grantResults: IntArray
  ) {
    @Suppress("DEPRECATION")
    super.onRequestPermissionsResult(requestCode, permissions, grantResults)
    if (permissionListener?.onRequestPermissionsResult(requestCode, permissions, grantResults) ==
      true
    ) {
      permissionListener = null
    }
  }
}
