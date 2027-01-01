package expo.modules.pico6.ui.design.windows

import androidx.compose.foundation.layout.RowScope
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.PicoTheme
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.tokens.LocalTokensBearer
import com.pico.spatial.ui.design.windows.CoachmarkBox
import com.pico.spatial.ui.design.windows.CoachmarkDefaults
import com.pico.spatial.ui.design.windows.CoachmarkScope
import com.pico.spatial.ui.design.windows.ImageCoachmark
import com.pico.spatial.ui.design.windows.RichCoachmark
import com.pico.spatial.ui.design.windows.SimpleCoachmark
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.SlotContent
import expo.modules.pico6.ui.graphics.ColorRecord
import expo.modules.pico6.ui.modifierOf
import expo.modules.pico6.ui.slotOrNull
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import expo.modules.ui.UIComposableScope
import expo.modules.ui.isSlotView

@OptimizedComposeProps
data class CoachmarkBoxProps(
  val modifiers: ModifierList = emptyList(),
  val showCoachmark: Boolean = true,
  val direction: CoachmarkDirectionName = CoachmarkDirectionName.TO_END,
  val gap: Float = 8f
) : ComposeProps

// PICO lays out coachmarks differently when a slot is null, so `slots` has the names of the ones
// that have children.

@OptimizedComposeProps
data class SimpleCoachmarkProps(
  val modifiers: ModifierList = emptyList(),
  val backgroundColor: ColorRecord? = null,
  val cornerSize: Float? = null,
  val text: String? = null,
  val slots: List<String> = emptyList()
) : ComposeProps

@OptimizedComposeProps
data class RichCoachmarkProps(
  val modifiers: ModifierList = emptyList(),
  val backgroundColor: ColorRecord? = null,
  val cornerSize: Float? = null,
  val titleText: String? = null,
  val contentText: String? = null,
  val slots: List<String> = emptyList()
) : ComposeProps

@OptimizedComposeProps
data class ImageCoachmarkProps(
  val modifiers: ModifierList = emptyList(),
  val backgroundColor: ColorRecord? = null,
  val cornerSize: Float? = null,
  val padding: Float = 8f,
  val slots: List<String> = emptyList()
) : ComposeProps

@OptimizedComposeProps
data class CoachmarkButtonProps(
  val modifiers: ModifierList = emptyList(),
  val text: String? = null
) : ComposeProps

/** The scope of the [CoachmarkBox] around a coachmark. Null anywhere else, where PICO can't show one. */
private val LocalCoachmarkScope = compositionLocalOf<CoachmarkScope?> { null }

/** The value of `CoachmarkDefaults.DefaultBackgroundColor`, which isn't public. */
@Composable
private fun backgroundColorOf(value: ColorRecord?) =
  value?.toCompose() ?: PicoTheme.colorScheme.interaction

@Composable
fun FunctionalComposableScope.CoachmarkBoxContent(props: CoachmarkBoxProps) {
  CoachmarkBox(
    coachmark = {
      CompositionLocalProvider(LocalCoachmarkScope provides this) { view.SlotContent("coachmark") }
    },
    modifier = modifierOf(props.modifiers),
    showCoachmark = props.showCoachmark,
    direction = props.direction.toPico(),
    gap = props.gap.dp
  ) {
    Children(UIComposableScope(boxScope = this)) { !isSlotView(it) }
  }
}

@Composable
fun FunctionalComposableScope.SimpleCoachmarkContent(props: SimpleCoachmarkProps) {
  val scope = LocalCoachmarkScope.current ?: return
  scope.SimpleCoachmark(
    text = { props.text?.let { Text(it) } ?: view.SlotContent("text") },
    modifier = modifierOf(props.modifiers),
    button = view.slotOrNull(props.slots, "button"),
    backgroundColor = backgroundColorOf(props.backgroundColor),
    cornerSize = props.cornerSize?.dp ?: LocalTokensBearer.current.dimension.RadiusMedium
  )
}

@Composable
fun FunctionalComposableScope.RichCoachmarkContent(props: RichCoachmarkProps) {
  val scope = LocalCoachmarkScope.current ?: return
  val dimension = LocalTokensBearer.current.dimension
  val image = view.slotOrNull(props.slots, "image")
  val buttons: @Composable RowScope.() -> Unit = {
    view.SlotContent("buttons", UIComposableScope(rowScope = this))
  }
  scope.RichCoachmark(
    modifier = modifierOf(props.modifiers),
    image = image,
    title = props.titleText?.let { { Text(it) } } ?: view.slotOrNull(props.slots, "title"),
    buttons = buttons.takeIf { "buttons" in props.slots },
    backgroundColor = backgroundColorOf(props.backgroundColor),
    cornerSize = props.cornerSize?.dp
      ?: if (image != null) dimension.RadiusLarge else dimension.RadiusMedium
  ) {
    props.contentText?.let { Text(it) } ?: Children(UIComposableScope()) { !isSlotView(it) }
  }
}

@Composable
fun FunctionalComposableScope.ImageCoachmarkContent(props: ImageCoachmarkProps) {
  val scope = LocalCoachmarkScope.current ?: return
  scope.ImageCoachmark(
    image = { view.SlotContent("image") },
    modifier = modifierOf(props.modifiers),
    button = view.slotOrNull(props.slots, "button"),
    backgroundColor = backgroundColorOf(props.backgroundColor),
    cornerSize = props.cornerSize?.dp ?: LocalTokensBearer.current.dimension.RadiusLarge,
    padding = props.padding.dp
  )
}

@Composable
fun FunctionalComposableScope.CoachmarkButtonContent(
  props: CoachmarkButtonProps,
  onClick: () -> Unit
) {
  CoachmarkDefaults.CoachmarkButton(onClick = onClick, modifier = modifierOf(props.modifiers)) {
    props.text?.let { Text(it) } ?: Children(UIComposableScope(rowScope = this))
  }
}

internal fun ModuleDefinitionBuilder.coachmarkViews() {
  ExpoUIView<CoachmarkBoxProps>("CoachmarkBox") {
    Content { props -> CoachmarkBoxContent(props) }
  }

  ExpoUIView<SimpleCoachmarkProps>("SimpleCoachmark") {
    Content { props -> SimpleCoachmarkContent(props) }
  }

  ExpoUIView<RichCoachmarkProps>("RichCoachmark") {
    Content { props -> RichCoachmarkContent(props) }
  }

  ExpoUIView<ImageCoachmarkProps>("ImageCoachmark") {
    Content { props -> ImageCoachmarkContent(props) }
  }

  ExpoUIView<CoachmarkButtonProps>("CoachmarkButton") {
    val onButtonClick by Event<Unit>()
    Content { props -> CoachmarkButtonContent(props) { onButtonClick(Unit) } }
  }
}
