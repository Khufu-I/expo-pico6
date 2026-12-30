package expo.modules.pico6.core.platform

import com.pico.spatial.core.platform.SpatialBuild
import expo.modules.kotlin.modules.ModuleDefinitionBuilder

/** Forwards to PICO's [SpatialBuild]. `src/core/platform/SpatialBuild.ts` calls it by name. */
internal fun ModuleDefinitionBuilder.spatialBuildFunctions() {
  Function("SpatialBuild.isSpatialPlatform") { -> SpatialBuild.isSpatialPlatform() }
}
