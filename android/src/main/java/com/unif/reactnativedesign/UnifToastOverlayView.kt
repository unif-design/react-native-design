package com.unif.reactnativedesign

import android.graphics.PixelFormat
import android.os.Build
import android.view.Gravity
import android.view.View
import android.view.WindowInsetsController
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.events.Event
import com.facebook.react.uimanager.events.EventDispatcher
import com.facebook.react.uimanager.events.EventDispatcherListener
import com.facebook.react.views.view.ReactViewGroup

/** 窗口只归应用根显示层所有；Modal 结束不会销毁这份视图或重置任何提示。 */
class UnifToastOverlayView(private val reactContext: ThemedReactContext) : ReactViewGroup(reactContext), LifecycleEventListener, EventDispatcherListener {
  private val content = ReactViewGroup(reactContext)
  private var manager: WindowManager? = null
  private var dispatcher: EventDispatcher? = null
  private var active = false
  private var foreground = true
  private var attached = false
  private var restoring = false
  var earliestExpiry = 0.0

  override fun addView(child: View?, index: Int) { content.addView(child, index) }
  override fun getChildCount(): Int = content.childCount
  override fun getChildAt(index: Int): View? = content.getChildAt(index)
  override fun removeViewAt(index: Int) { content.removeViewAt(index) }
  override fun removeView(child: View?) { content.removeView(child) }
  override fun removeAllViews() { content.removeAllViews() }
  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {}
  override fun addChildrenForAccessibility(outChildren: ArrayList<View>) {}
  override fun dispatchPopulateAccessibilityEvent(event: AccessibilityEvent): Boolean = false

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    attached = true
    reactContext.addLifecycleEventListener(this)
    // 保持公开 peer 所允许的 RN 0.86+ 接口；0.88 中此入口仍可用。
    @Suppress("DEPRECATION")
    val eventDispatcher = UIManagerHelper.getEventDispatcherForReactTag(reactContext, id)
    dispatcher = eventDispatcher
    dispatcher?.addListener(this)
    show()
  }
  override fun onDetachedFromWindow() { dispose(); super.onDetachedFromWindow() }

  fun setActive(value: Boolean) { active = value; if (!value) hide() }

  fun updateWindow() {
    if (restoring) {
      // 恢复时等当前 Fabric 提交里的条目也更新，再尝试显示窗口。
      post { show() }
    } else {
      show()
    }
  }

  @Suppress("DEPRECATION")
  private fun show() {
    if (!attached || !active || !foreground || manager != null) return
    // 恢复可能早于 JS 清理。当前已提交的列表含到期条目时，等新列表提交。
    if (restoring && earliestExpiry > 0 && earliestExpiry <= System.currentTimeMillis()) return
    val activity = reactContext.currentActivity ?: return
    if (activity.isFinishing || activity.isDestroyed) return
    val windowManager = activity.windowManager
    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT
    )
    val host = activity.window.attributes
    val layoutFlags = WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
      WindowManager.LayoutParams.FLAG_LAYOUT_INSET_DECOR or
      WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS or
      WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS or
      WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION or
      WindowManager.LayoutParams.FLAG_FULLSCREEN
    params.flags = params.flags or (host.flags and layoutFlags)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      params.layoutInDisplayCutoutMode = host.layoutInDisplayCutoutMode
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      params.setFitInsetsTypes(host.fitInsetsTypes)
      params.setFitInsetsSides(host.fitInsetsSides)
      params.setFitInsetsIgnoringVisibility(host.isFitInsetsIgnoringVisibility)
    }
    // 使用与应用相同的坐标范围和系统栏外观，安全区只由根 ToastHost 计算一次。
    content.systemUiVisibility = activity.window.decorView.systemUiVisibility
    params.gravity = Gravity.TOP or Gravity.START
    params.title = "UnifToastOverlay"
    // TYPE_APPLICATION 需要 Activity token，由 activity.windowManager 自动填写。
    // decorView 的 window token 属于已存在的窗口，不能用于新建应用窗口。
    params.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING
    params.windowAnimations = 0
    windowManager.addView(content, params)
    manager = windowManager
    restoring = false
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      activity.window.insetsController?.let { hostController ->
        content.windowInsetsController?.setSystemBarsAppearance(
          hostController.systemBarsAppearance,
          WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
        )
      }
    }
  }

  private fun hide() { manager?.removeViewImmediate(content); manager = null }

  override fun onEventDispatch(event: Event<*>) {
    // RN Modal 的原生 Dialog 刚显示时调整层级；不重新创建 React 提示、不参与计时。
    // 使用 RN 的 EventDispatcher 公共监听，不依赖业务回调、私有窗口列表或悬浮窗权限。
    if (event.eventName == "topShow") UiThreadUtil.runOnUiThread {
      if (attached && active && foreground) { hide(); show() }
    }
  }
  override fun onHostResume() { foreground = true; updateWindow() }
  override fun onHostPause() { foreground = false; restoring = true; hide() }
  override fun onHostDestroy() { hide() }
  fun dispose() {
    attached = false
    hide()
    dispatcher?.removeListener(this)
    dispatcher = null
    reactContext.removeLifecycleEventListener(this)
  }
}
