package expo.modules.pico6.ui.design.windows

import android.annotation.SuppressLint
import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.NumberBadge
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.windows.TabBar
import com.pico.spatial.ui.design.windows.TabBarDefaults
import com.pico.spatial.ui.design.windows.TabBarScope
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ComposableScope
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.ExpoComposeView
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.SlotContent
import expo.modules.pico6.ui.platform.ViewPointRecord
import expo.modules.pico6.ui.platform.toViewPoints
import expo.modules.ui.ModifierList
import expo.modules.ui.ModifierRegistry

@OptimizedComposeProps
data class TabBarProps(
  val followViewpoints: MutableState<List<ViewPointRecord>?> = mutableStateOf(null),
  val focusable: MutableState<Boolean> = mutableStateOf(true),
  val extraContentHeight: MutableState<Float?> = mutableStateOf(null)
) : ComposeProps

/** Class-based, like [TabBarItemView], because `TabBarScope` isn't composable: it reads its items as data. */
@SuppressLint("ViewConstructor")
class TabBarView(context: Context, appContext: AppContext) :
  ExpoComposeView<TabBarProps>(context, appContext) {
  override val props = TabBarProps()

  private val items = mutableStateOf(emptyList<TabBarItemView>())

  override fun onComposableChildrenChanged() {
    super.onComposableChildrenChanged()
    items.value = (0..<childCount).mapNotNull { getChildAt(it) as? TabBarItemView }
  }

  @Composable
  override fun ComposableScope.Content() {
    val itemsWithModifier = items.value.map { it to it.composeModifier(this) }
    TabBar(
      followViewpoints = props.followViewpoints.value.toViewPoints(),
      focusable = props.focusable.value,
      extraContentHeight =
        props.extraContentHeight.value?.dp ?: TabBarDefaults.ExpandedContentHeight
    ) {
      itemsWithModifier.forEach { (item, modifier) -> item.addTo(this, modifier) }
    }
  }
}

@OptimizedComposeProps
data class TabBarItemProps(
  val selected: MutableState<Boolean> = mutableStateOf(false),
  val modifiers: MutableState<ModifierList> = mutableStateOf(emptyList()),
  val mainText: MutableState<String?> = mutableStateOf(null),
  val badgeNumber: MutableState<Int?> = mutableStateOf(null),
  val supportText: MutableState<String?> = mutableStateOf(null),
  /** Names of the slots that have children. PICO lays out tabs differently when a slot is null. */
  val slots: MutableState<List<String>> = mutableStateOf(emptyList())
) : ComposeProps

@SuppressLint("ViewConstructor")
class TabBarItemView(context: Context, appContext: AppContext) :
  ExpoComposeView<TabBarItemProps>(context, appContext) {
  override val props = TabBarItemProps()
  private val onItemClick by EventDispatcher<Unit>()

  @Composable
  internal fun composeModifier(scope: ComposableScope): Modifier =
    ModifierRegistry.applyModifiers(props.modifiers.value, appContext, scope, globalEventDispatcher)

  internal fun addTo(scope: TabBarScope, modifier: Modifier) {
    scope.item(
      selected = props.selected.value,
      onClick = { onItemClick(Unit) },
      mainContent = text(props.mainText.value) ?: slot("mainContent") ?: {},
      modifier = modifier,
      badge =
        props.badgeNumber.value?.let { number -> { NumberBadge(number = number) } }
          ?: slot("badge"),
      supportContent = text(props.supportText.value) ?: slot("supportContent"),
      extraContent = slot("extraContent")
    )
  }

  private fun text(value: String?): (@Composable () -> Unit)? = value?.let { { Text(it) } }

  private fun slot(name: String): (@Composable () -> Unit)? =
    if (name in props.slots.value) ({ SlotContent(name) }) else null

  /** [TabBarView] renders the item. */
  @Composable
  override fun ComposableScope.Content() = Unit
}

internal fun ModuleDefinitionBuilder.tabBarView() {
  View(TabBarView::class) {
    Name("TabBar")
  }

  View(TabBarItemView::class) {
    Name("TabBarItem")
    Events("onItemClick")
  }
}
