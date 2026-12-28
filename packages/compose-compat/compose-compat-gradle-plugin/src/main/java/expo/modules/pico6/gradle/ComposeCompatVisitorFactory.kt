package expo.modules.pico6.gradle

import com.android.build.api.instrumentation.AsmClassVisitorFactory
import com.android.build.api.instrumentation.ClassContext
import com.android.build.api.instrumentation.ClassData
import com.android.build.api.instrumentation.InstrumentationParameters
import org.objectweb.asm.ClassVisitor
import org.objectweb.asm.MethodVisitor
import org.objectweb.asm.Opcodes

private const val COMPAT = "expo/modules/pico6/compat/ComposeCompat"
private const val MARKER = "ILkotlin/jvm/internal/DefaultConstructorMarker;)V"
private const val LAYER_OUTSETS = "Landroidx/compose/ui/graphics/LayerOutsets;"

/**
 * Synthetic keys for a numpad with NumLock off. The fork never reports them, so any value that no
 * real key uses is right; these are upstream's.
 */
private val SYNTHETIC_KEY_CODES = mapOf(
  "getNumPadDirectionUp" to -1000000001L,
  "getNumPadDirectionDown" to -1000000002L,
  "getNumPadDirectionLeft" to -1000000003L,
  "getNumPadDirectionRight" to -1000000004L,
  "getNumPadMoveHome" to -1000000005L,
  "getNumPadMoveEnd" to -1000000006L,
  "getNumPadPageUp" to -1000000007L,
  "getNumPadPageDown" to -1000000008L
)

abstract class ComposeCompatVisitorFactory :
  AsmClassVisitorFactory<InstrumentationParameters.None> {
  override fun createClassVisitor(
    classContext: ClassContext,
    nextClassVisitor: ClassVisitor
  ): ClassVisitor {
    val api = instrumentationContext.apiVersion.get()
    return object : ClassVisitor(api, nextClassVisitor) {
      override fun visitMethod(
        access: Int,
        name: String,
        descriptor: String,
        signature: String?,
        exceptions: Array<out String>?
      ): MethodVisitor =
        CallRewriter(api, super.visitMethod(access, name, descriptor, signature, exceptions))
    }
  }

  override fun isInstrumentable(classData: ClassData): Boolean =
    classData.className.startsWith("androidx.compose.material3.")
}

private class CallRewriter(api: Int, next: MethodVisitor?) : MethodVisitor(api, next) {
  override fun visitMethodInsn(
    opcode: Int,
    owner: String,
    name: String,
    descriptor: String,
    isInterface: Boolean
  ) {
    var newOwner = owner
    var newName = name
    var newDescriptor = descriptor
    when (owner) {
      "androidx/compose/ui/graphics/GraphicsLayerModifierKt" ->
        if (name.startsWith("graphicsLayer-") && name.endsWith("\$default") &&
          LAYER_OUTSETS in descriptor
        ) {
          // (..., colorFilter, outsets, mask, null): the fork has no outsets parameter.
          dropArgumentsBeforeMask(1)
          newDescriptor = descriptor.replace(LAYER_OUTSETS, "")
          newName = "graphicsLayer-_6ThJ44\$default"
        }

      "androidx/compose/ui/window/PopupProperties" ->
        if (name == "<init>" && descriptor == "(ZZZZZ$MARKER") {
          dropArgumentsBeforeMask(1)
          newDescriptor = "(ZZZZ$MARKER"
        } else if (name == "<init>" && descriptor == "(IZZZZZILandroid/os/IBinder;$MARKER") {
          // Window type and token.
          dropArgumentsBeforeMask(2)
          newDescriptor = "(IZZZZZ$MARKER"
        }

      "androidx/compose/foundation/text/input/TextObfuscationMode\$Companion" ->
        // The fork cannot follow the system's "show passwords" setting; this is Android's default.
        if (name.startsWith("getSystem-")) {
          newName = name.replace("getSystem-", "getRevealLastTyped-")
        }

      "androidx/compose/ui/input/key/Key\$Companion" ->
        SYNTHETIC_KEY_CODES[name.substringBefore('-')]?.let { code ->
          super.visitInsn(Opcodes.POP)
          super.visitLdcInsn(code shl 32)
          return
        }

      "androidx/compose/ui/platform/CompositionLocalsKt" ->
        if (name == "getLocalLocale") {
          newOwner = COMPAT
        }
    }
    super.visitMethodInsn(opcode, newOwner, newName, newDescriptor, isInterface)
  }

  /** Stack: ..., dropped (one slot each), mask, null -> ..., mask, null. */
  private fun dropArgumentsBeforeMask(count: Int) {
    super.visitInsn(Opcodes.POP)
    repeat(count) {
      super.visitInsn(Opcodes.SWAP)
      super.visitInsn(Opcodes.POP)
    }
    super.visitInsn(Opcodes.ACONST_NULL)
  }
}
