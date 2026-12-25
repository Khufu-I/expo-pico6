package expo.modules.pico6.gradle

import com.android.build.api.instrumentation.FramesComputationMode
import com.android.build.api.instrumentation.InstrumentationScope
import com.android.build.api.variant.AndroidComponentsExtension
import org.gradle.api.Plugin
import org.gradle.api.Project

/**
 * Expo needs a Material3 built against Compose 1.12, while PICO's Compose fork is based on 1.10.
 * This redirects the few calls the fork lacks, which would otherwise throw NoSuchMethodError.
 */
class ComposeCompatPlugin : Plugin<Project> {
  override fun apply(project: Project) {
    project.plugins.withId("com.android.application") {
      val components = project.extensions.getByType(AndroidComponentsExtension::class.java)
      components.onVariants { variant ->
        variant.instrumentation.transformClassesWith(
          ComposeCompatVisitorFactory::class.java,
          InstrumentationScope.ALL,
        ) {}
        // Every rewrite leaves the stack as the original call did, so existing frames stay valid.
        variant.instrumentation.setAsmFramesComputationMode(FramesComputationMode.COPY_FRAMES)
      }
    }
  }
}
