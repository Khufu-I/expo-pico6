package expo.modules.pico6.ui.design.windows

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.DialogProperties
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.tokens.LocalTokensBearer
import com.pico.spatial.ui.design.windows.BasicSheet
import com.pico.spatial.ui.design.windows.HeadImageSheet
import com.pico.spatial.ui.design.windows.Sheet
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.SlotContent
import expo.modules.pico6.ui.modifierOf
import expo.modules.pico6.ui.platform.ViewPointRecord
import expo.modules.pico6.ui.platform.toViewPoints
import expo.modules.pico6.ui.slotOrNull
import expo.modules.ui.ExpoDialogProperties
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierList
import expo.modules.ui.PaddingValuesRecord
import expo.modules.ui.UIComposableScope
import expo.modules.ui.isSlotView

@OptimizedComposeProps
data class BasicSheetProps(
  val properties: ExpoDialogProperties? = null,
  val cornerRadius: Float? = null,
  val followViewpoints: List<ViewPointRecord>? = null
) : ComposeProps

/** Props of both `Sheet` and `HeadImageSheet`. */
@OptimizedComposeProps
data class SheetProps(
  val modifiers: ModifierList = emptyList(),
  val properties: ExpoDialogProperties? = null,
  val cornerRadius: Float? = null,
  val followViewpoints: List<ViewPointRecord>? = null,
  val contentPadding: PaddingValuesRecord? = null,
  val contentSpace: Float? = null,
  val titleText: String? = null,
  /** PICO's own close button isn't public, so it only appears when its parameter is left out. */
  val hasDefaultCloseButton: Boolean = true,
  /** Names of the slots that have children. PICO lays out sheets differently when a slot is null. */
  val slots: List<String> = emptyList()
) : ComposeProps

/** The value of `SheetDefaults.DefaultSheetsProperties`, which isn't public. */
private val DefaultSheetsProperties =
  ExpoDialogProperties(dismissOnBackPress = false, dismissOnClickOutside = false)

private fun ExpoDialogProperties?.toCompose() = (this ?: DefaultSheetsProperties).let {
  DialogProperties(
    dismissOnBackPress = it.dismissOnBackPress,
    dismissOnClickOutside = it.dismissOnClickOutside,
    usePlatformDefaultWidth = it.usePlatformDefaultWidth,
    decorFitsSystemWindows = it.decorFitsSystemWindows
  )
}

// The same tokens as `SheetDefaults`.
@Composable
private fun cornerRadiusOf(value: Float?) =
  value?.dp ?: LocalTokensBearer.current.dimension.RadiusExtraLarge

@Composable
private fun contentPaddingOf(value: PaddingValuesRecord?) =
  value?.toPaddingValues() ?: PaddingValues(LocalTokensBearer.current.dimension.PaddingLarge)

@Composable
private fun contentSpaceOf(value: Float?) =
  value?.dp ?: LocalTokensBearer.current.dimension.PaddingLarge

@Composable
fun FunctionalComposableScope.BasicSheetContent(
  props: BasicSheetProps,
  onDismissRequest: () -> Unit
) {
  BasicSheet(
    onDismissRequest = onDismissRequest,
    properties = props.properties.toCompose(),
    cornerRadius = cornerRadiusOf(props.cornerRadius),
    followViewpoints = props.followViewpoints.toViewPoints()
  ) {
    Children(UIComposableScope())
  }
}

private fun FunctionalComposableScope.titleOf(props: SheetProps): (@Composable () -> Unit)? =
  props.titleText?.let { { Text(it) } } ?: view.slotOrNull(props.slots, "title")

@Composable
fun FunctionalComposableScope.SheetContent(props: SheetProps, onDismissRequest: () -> Unit) {
  val modifier = modifierOf(props.modifiers)
  val properties = props.properties.toCompose()
  val cornerRadius = cornerRadiusOf(props.cornerRadius)
  val viewpoints = props.followViewpoints.toViewPoints()
  val contentPadding = contentPaddingOf(props.contentPadding)
  val contentSpace = contentSpaceOf(props.contentSpace)
  val title = titleOf(props)
  val trailingAction = view.slotOrNull(props.slots, "trailingAction")
  val bottom = view.slotOrNull(props.slots, "bottom")
  val content = @Composable { Children(UIComposableScope()) { !isSlotView(it) } }
  if (props.hasDefaultCloseButton) {
    Sheet(
      modifier = modifier,
      properties = properties,
      onDismissRequest = onDismissRequest,
      cornerRadius = cornerRadius,
      followViewpoints = viewpoints,
      contentPadding = contentPadding,
      contentSpace = contentSpace,
      title = title,
      trailingAction = trailingAction,
      bottom = bottom,
      content = content
    )
  } else {
    Sheet(
      modifier = modifier,
      properties = properties,
      onDismissRequest = onDismissRequest,
      cornerRadius = cornerRadius,
      followViewpoints = viewpoints,
      contentPadding = contentPadding,
      contentSpace = contentSpace,
      title = title,
      leadingAction = view.slotOrNull(props.slots, "leadingAction"),
      trailingAction = trailingAction,
      bottom = bottom,
      content = content
    )
  }
}

@Composable
fun FunctionalComposableScope.HeadImageSheetContent(
  props: SheetProps,
  onDismissRequest: () -> Unit
) {
  val headerImage = @Composable { view.SlotContent("headerImage") }
  val modifier = modifierOf(props.modifiers)
  val properties = props.properties.toCompose()
  val cornerRadius = cornerRadiusOf(props.cornerRadius)
  val viewpoints = props.followViewpoints.toViewPoints()
  val contentPadding = contentPaddingOf(props.contentPadding)
  val contentSpace = contentSpaceOf(props.contentSpace)
  val title = titleOf(props)
  val bottom = view.slotOrNull(props.slots, "bottom")
  val content = @Composable { Children(UIComposableScope()) { !isSlotView(it) } }
  if (props.hasDefaultCloseButton) {
    HeadImageSheet(
      headerImage = headerImage,
      modifier = modifier,
      properties = properties,
      onDismissRequest = onDismissRequest,
      cornerRadius = cornerRadius,
      followViewpoints = viewpoints,
      contentPadding = contentPadding,
      contentSpace = contentSpace,
      title = title,
      bottom = bottom,
      content = content
    )
  } else {
    HeadImageSheet(
      headerImage = headerImage,
      modifier = modifier,
      properties = properties,
      onDismissRequest = onDismissRequest,
      cornerRadius = cornerRadius,
      followViewpoints = viewpoints,
      contentPadding = contentPadding,
      contentSpace = contentSpace,
      closeIcon = { view.SlotContent("closeIcon") },
      title = title,
      bottom = bottom,
      content = content
    )
  }
}

internal fun ModuleDefinitionBuilder.sheetViews() {
  ExpoUIView<BasicSheetProps>("BasicSheet") {
    val onDismissRequest by Event<Unit>()
    Content { props -> BasicSheetContent(props) { onDismissRequest(Unit) } }
  }

  ExpoUIView<SheetProps>("Sheet") {
    val onDismissRequest by Event<Unit>()
    Content { props -> SheetContent(props) { onDismissRequest(Unit) } }
  }

  ExpoUIView<SheetProps>("HeadImageSheet") {
    val onDismissRequest by Event<Unit>()
    Content { props -> HeadImageSheetContent(props) { onDismissRequest(Unit) } }
  }
}
