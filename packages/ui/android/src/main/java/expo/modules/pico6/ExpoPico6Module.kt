package expo.modules.pico6

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.ui.ModifierRegistry

private val MODIFIERS = listOf(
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
