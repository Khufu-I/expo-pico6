package expo.modules.pico6.ui.geometry

import com.pico.spatial.ui.geometry.Offset3D
import com.pico.spatial.ui.geometry.isFinite
import com.pico.spatial.ui.geometry.isSpecified
import com.pico.spatial.ui.geometry.isUnspecified
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.pico6.ui.foundation.geometry.Vector3Record

fun Vector3Record.toOffset3D() = Offset3D(x, y, z)

private fun Offset3D.toRecord() = Vector3Record(x, y, z)

/** Forwards to PICO's [Offset3D]. `src/ui/geometry/Offset3D.ts` calls these functions by name. */
internal fun ModuleDefinitionBuilder.offset3DFunctions() {
  Function("Offset3D.isValid") { offset: Vector3Record ->
    offset.toOffset3D().isValid()
  }
  Function("Offset3D.getDistance") { offset: Vector3Record ->
    offset.toOffset3D().getDistance()
  }
  Function("Offset3D.getDistanceSquared") { offset: Vector3Record ->
    offset.toOffset3D().getDistanceSquared()
  }
  Function("Offset3D.isFinite") { offset: Vector3Record ->
    offset.toOffset3D().isFinite
  }
  Function("Offset3D.isSpecified") { offset: Vector3Record ->
    offset.toOffset3D().isSpecified
  }
  Function("Offset3D.isUnspecified") { offset: Vector3Record ->
    offset.toOffset3D().isUnspecified
  }
  Function("Offset3D.unaryMinus") { offset: Vector3Record ->
    (-offset.toOffset3D()).toRecord()
  }
  Function("Offset3D.plus") { offset: Vector3Record, other: Vector3Record ->
    (offset.toOffset3D() + other.toOffset3D()).toRecord()
  }
  Function("Offset3D.minus") { offset: Vector3Record, other: Vector3Record ->
    (offset.toOffset3D() - other.toOffset3D()).toRecord()
  }
  Function("Offset3D.times") { offset: Vector3Record, operand: Float ->
    (offset.toOffset3D() * operand).toRecord()
  }
  Function("Offset3D.div") { offset: Vector3Record, operand: Float ->
    (offset.toOffset3D() / operand).toRecord()
  }
  Function("Offset3D.rem") { offset: Vector3Record, operand: Float ->
    (offset.toOffset3D() % operand).toRecord()
  }
}
