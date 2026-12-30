package expo.modules.pico6.ui.foundation.geometry

import com.pico.spatial.ui.foundation.geometry.NormalizedPoint3D
import com.pico.spatial.ui.foundation.geometry.Rotation3D
import com.pico.spatial.ui.foundation.geometry.RotationAxis3D
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.core.math.QuatRecord
import expo.modules.pico6.core.math.toRecord

@OptimizedRecord
data class Rotate3DRecord(
  @Field val degree: Float = 0f,
  @Field val axis: Vector3Record = Vector3Record(y = 1f),
  @Field val pivot: Vector3Record? = null
) : Record {
  fun axis() = RotationAxis3D(axis.x, axis.y, axis.z)

  fun pivot() = pivot?.let { NormalizedPoint3D(it.x, it.y, it.z) } ?: NormalizedPoint3D.Center

  fun toRotation3D() = Rotation3D(degree, axis(), pivot())
}

internal fun Rotation3D.toRecord() = Rotate3DRecord(
  degree = degree,
  axis = Vector3Record(axis.x, axis.y, axis.z),
  pivot = Vector3Record(pivot.x, pivot.y, pivot.z)
)

/** Forwards to PICO's [Rotation3D]. `src/ui/foundation/geometry/Rotation3D.ts` calls these functions by name. */
internal fun ModuleDefinitionBuilder.rotation3DFunctions() {
  Function("Rotation3D.identity") { -> Rotation3D.identity().toRecord() }
  Function("Rotation3D.fromQuaternion") { quat: QuatRecord ->
    Rotation3D.fromQuaternion(quat.toPico()).toRecord()
  }
  Function("Rotation3D.toQuaternion") { rotation: Rotate3DRecord ->
    rotation.toRotation3D().toQuaternion().toRecord()
  }
  Function("Rotation3D.rotateBy") { rotation: Rotate3DRecord, other: Rotate3DRecord ->
    rotation.toRotation3D().rotateBy(other.toRotation3D()).toRecord()
  }
  Function("Rotation3D.rotateByQuat") { rotation: Rotate3DRecord, quat: QuatRecord ->
    rotation.toRotation3D().rotateBy(quat.toPico()).toRecord()
  }
}
