package com.unif.reactnativedesign

import android.graphics.PixelFormat
import android.view.Gravity
import android.view.View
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

  fun setActive(value: Boolean) { active = value; if (value) show() else hide() }

  private fun show() {
    if (!attached || !active || !foreground || manager != null) return
    val activity = reactContext.currentActivity ?: return
    if (activity.isFinishing || activity.isDestroyed) return
    val windowManager = activity.windowManager
    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.TYPE_APPLICATION,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT
    )
    params.gravity = Gravity.TOP or Gravity.START
    params.title = "UnifToastOverlay"
    params.token = activity.window.decorView.applicationWindowToken
    params.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING
    params.windowAnimations = 0
    windowManager.addView(content, params)
    manager = windowManager
  }

  private fun hide() { manager?.removeViewImmediate(content); manager = null }

  override fun onEventDispatch(event: Event<*>) {
    // RN Modal 的原生 Dialog 刚显示时调整层级；不重新创建 React 提示、不参与计时。
    // 使用 RN 的 EventDispatcher 公共监听，不依赖业务回调、私有窗口列表或悬浮窗权限。
    if (event.eventName == "topShow") UiThreadUtil.runOnUiThread {
      if (attached && active && foreground) { hide(); show() }
    }
  }
  override fun onHostResume() { foreground = true; show() }
  override fun onHostPause() { foreground = false; hide() }
  override fun onHostDestroy() { hide() }
  fun dispose() {
    attached = false
    hide()
    dispatcher?.removeListener(this)
    dispatcher = null
    reactContext.removeLifecycleEventListener(this)
  }
}
