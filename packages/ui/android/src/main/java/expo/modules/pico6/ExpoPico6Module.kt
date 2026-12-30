package expo.modules.pico6

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.pico6.core.ecs.animation.animationPlaybackControllerClass
import expo.modules.pico6.core.math.quatFunctions
import expo.modules.pico6.ui.design.stereoImage.stereoImageView
import expo.modules.pico6.ui.design.windows.spatialPopupView
import expo.modules.pico6.ui.design.windows.subwindowView
import expo.modules.pico6.ui.design.windows.tabBarView
import expo.modules.pico6.ui.design.windows.toolbarView
import expo.modules.pico6.ui.foundation.content.PendingModels
import expo.modules.pico6.ui.foundation.content.loadedModelClass
import expo.modules.pico6.ui.foundation.content.modelView
import expo.modules.pico6.ui.foundation.content.spatialModelView
import expo.modules.pico6.ui.foundation.effect3d.ROTATE_3D_MODIFIER
import expo.modules.pico6.ui.foundation.effect3d.SCALE_3D_MODIFIER
import expo.modules.pico6.ui.foundation.effect3d.registerRotate3DModifier
import expo.modules.pico6.ui.foundation.effect3d.registerScale3DModifier
import expo.modules.pico6.ui.foundation.geometry.rotation3DFunctions
import expo.modules.pico6.ui.foundation.layout.OFFSET_Z_MODIFIER
import expo.modules.pico6.ui.foundation.layout.registerOffsetModifier
import expo.modules.pico6.ui.foundation.material.BACKGROUND_MATERIAL_MODIFIER
import expo.modules.pico6.ui.foundation.material.registerBackgroundMaterialModifier
import expo.modules.pico6.ui.foundation.spatialhittest.ENABLE_SPATIAL_HITTEST_PROVIDER_MODIFIER
import expo.modules.pico6.ui.foundation.spatialhittest.registerEnableSpatialHittestProviderModifier
import expo.modules.ui.ModifierRegistry

private val MODIFIERS = listOf(
  ENABLE_SPATIAL_HITTEST_PROVIDER_MODIFIER,
  OFFSET_Z_MODIFIER,
  BACKGROUND_MATERIAL_MODIFIER,
  ROTATE_3D_MODIFIER,
  SCALE_3D_MODIFIER
)

class ExpoPico6Module : Module() {
  private val pendingModels = PendingModels()

  override fun definition() = ModuleDefinition {
    Name("ExpoPico6")

    OnCreate {
      registerEnableSpatialHittestProviderModifier()
      registerOffsetModifier()
      registerBackgroundMaterialModifier()
      registerRotate3DModifier()
      registerScale3DModifier()
    }

    OnDestroy {
      MODIFIERS.forEach(ModifierRegistry::unregister)
    }

    loadedModelClass(pendingModels) { appContext.mainQueue }
    animationPlaybackControllerClass { appContext.mainQueue }

    quatFunctions()
    rotation3DFunctions()

    spatialModelView(pendingModels)
    modelView()
    stereoImageView()
    subwindowView()
    toolbarView()
    spatialPopupView()
    tabBarView()
  }
}
