package expo.modules.pico6.gradle;

import com.android.build.api.instrumentation.AsmClassVisitorFactory;
import com.android.build.api.instrumentation.ClassContext;
import com.android.build.api.instrumentation.ClassData;
import com.android.build.api.instrumentation.InstrumentationParameters;
import org.objectweb.asm.ClassVisitor;
import org.objectweb.asm.MethodVisitor;
import org.objectweb.asm.Opcodes;

public abstract class ComposeCompatVisitorFactory
    implements AsmClassVisitorFactory<InstrumentationParameters.None> {
  private static final String COMPAT = "expo/modules/pico6/compat/ComposeCompat";
  private static final String POPUP = "androidx/compose/ui/window/PopupProperties";
  private static final String MARKER = "ILkotlin/jvm/internal/DefaultConstructorMarker;)V";
  private static final String LAYER_OUTSETS = "Landroidx/compose/ui/graphics/LayerOutsets;";

  @Override
  public ClassVisitor createClassVisitor(ClassContext context, ClassVisitor next) {
    int api = getInstrumentationContext().getApiVersion().get();
    return new ClassVisitor(api, next) {
      @Override
      public MethodVisitor visitMethod(
          int access, String name, String descriptor, String signature, String[] exceptions) {
        return new CallRewriter(
            api, super.visitMethod(access, name, descriptor, signature, exceptions));
      }
    };
  }

  @Override
  public boolean isInstrumentable(ClassData data) {
    return data.getClassName().startsWith("androidx.compose.material3.");
  }

  private static final class CallRewriter extends MethodVisitor {
    CallRewriter(int api, MethodVisitor next) {
      super(api, next);
    }

    @Override
    public void visitMethodInsn(
        int opcode, String owner, String name, String descriptor, boolean isInterface) {
      switch (owner) {
        case "androidx/compose/ui/graphics/GraphicsLayerModifierKt" -> {
          if (name.startsWith("graphicsLayer-") && name.endsWith("$default")
              && descriptor.contains(LAYER_OUTSETS)) {
            // (..., colorFilter, outsets, mask, null): the fork has no outsets parameter.
            dropArgumentsBeforeMask(1);
            descriptor = descriptor.replace(LAYER_OUTSETS, "");
            name = "graphicsLayer-_6ThJ44$default";
          }
        }
        case POPUP -> {
          if (name.equals("<init>") && descriptor.equals("(ZZZZZ" + MARKER)) {
            dropArgumentsBeforeMask(1);
            descriptor = "(ZZZZ" + MARKER;
          } else if (name.equals("<init>")
              && descriptor.equals("(IZZZZZILandroid/os/IBinder;" + MARKER)) {
            // Window type and token.
            dropArgumentsBeforeMask(2);
            descriptor = "(IZZZZZ" + MARKER;
          }
        }
        case "androidx/compose/foundation/text/input/TextObfuscationMode$Companion" -> {
          // The fork cannot follow the system's "show passwords" setting; this is Android's default.
          if (name.startsWith("getSystem-")) {
            name = name.replace("getSystem-", "getRevealLastTyped-");
          }
        }
        case "androidx/compose/ui/input/key/Key$Companion" -> {
          // Synthetic keys for a numpad with NumLock off. The fork never reports them, so any value
          // that no real key uses is right; these are upstream's.
          int code = syntheticKeyCode(name);
          if (code != 0) {
            super.visitInsn(Opcodes.POP);
            super.visitLdcInsn(((long) code) << 32);
            return;
          }
        }
        case "androidx/compose/ui/platform/CompositionLocalsKt" -> {
          if (name.equals("getLocalLocale")) {
            owner = COMPAT;
          }
        }
        default -> {}
      }
      super.visitMethodInsn(opcode, owner, name, descriptor, isInterface);
    }

    /** Stack: ..., dropped (one slot each), mask, null -> ..., mask, null. */
    private void dropArgumentsBeforeMask(int count) {
      super.visitInsn(Opcodes.POP);
      for (int i = 0; i < count; i++) {
        super.visitInsn(Opcodes.SWAP);
        super.visitInsn(Opcodes.POP);
      }
      super.visitInsn(Opcodes.ACONST_NULL);
    }

    private static int syntheticKeyCode(String getter) {
      int suffix = getter.indexOf('-');
      return switch (suffix < 0 ? getter : getter.substring(0, suffix)) {
        case "getNumPadDirectionUp" -> -1000000001;
        case "getNumPadDirectionDown" -> -1000000002;
        case "getNumPadDirectionLeft" -> -1000000003;
        case "getNumPadDirectionRight" -> -1000000004;
        case "getNumPadMoveHome" -> -1000000005;
        case "getNumPadMoveEnd" -> -1000000006;
        case "getNumPadPageUp" -> -1000000007;
        case "getNumPadPageDown" -> -1000000008;
        default -> 0;
      };
    }
  }
}
