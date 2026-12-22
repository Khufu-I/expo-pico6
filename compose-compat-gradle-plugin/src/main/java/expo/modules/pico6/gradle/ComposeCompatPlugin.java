package expo.modules.pico6.gradle;

import com.android.build.api.instrumentation.FramesComputationMode;
import com.android.build.api.instrumentation.InstrumentationParameters;
import com.android.build.api.instrumentation.InstrumentationScope;
import com.android.build.api.variant.AndroidComponentsExtension;
import kotlin.Unit;
import org.gradle.api.Plugin;
import org.gradle.api.Project;

/**
 * Expo needs a Material3 built against Compose 1.12, while PICO's Compose fork is based on 1.10.
 * This redirects the few calls the fork lacks, which would otherwise throw NoSuchMethodError.
 */
public final class ComposeCompatPlugin implements Plugin<Project> {
  @Override
  public void apply(Project project) {
    project.getPlugins().withId("com.android.application", ignored -> {
      AndroidComponentsExtension<?, ?, ?> components =
          project.getExtensions().getByType(AndroidComponentsExtension.class);
      components.onVariants(components.selector().all(), variant -> {
        variant.getInstrumentation().transformClassesWith(
            ComposeCompatVisitorFactory.class,
            InstrumentationScope.ALL,
            (InstrumentationParameters.None params) -> Unit.INSTANCE);
        // Every rewrite leaves the stack as the original call did, so existing frames stay valid.
        variant.getInstrumentation().setAsmFramesComputationMode(FramesComputationMode.COPY_FRAMES);
      });
    });
  }
}
