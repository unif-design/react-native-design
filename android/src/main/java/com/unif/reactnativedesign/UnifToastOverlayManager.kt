package com.unif.reactnativedesign

import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.viewmanagers.UnifToastOverlayManagerDelegate
import com.facebook.react.viewmanagers.UnifToastOverlayManagerInterface

class UnifToastOverlayManager : ViewGroupManager<UnifToastOverlayView>(), UnifToastOverlayManagerInterface<UnifToastOverlayView> {
  private val delegate = UnifToastOverlayManagerDelegate(this)
  override fun getDelegate(): ViewManagerDelegate<UnifToastOverlayView> = delegate
  override fun getName() = "UnifToastOverlay"
  override fun createViewInstance(context: ThemedReactContext) = UnifToastOverlayView(context)
  @ReactProp(name = "active")
  override fun setActive(view: UnifToastOverlayView, value: Boolean) { view.setActive(value) }
  @ReactProp(name = "earliestExpiry")
  override fun setEarliestExpiry(view: UnifToastOverlayView, value: Double) { view.earliestExpiry = value }
  override fun onAfterUpdateTransaction(view: UnifToastOverlayView) {
    super.onAfterUpdateTransaction(view)
    view.updateWindow()
  }
  override fun onDropViewInstance(view: UnifToastOverlayView) { view.dispose(); super.onDropViewInstance(view) }
}
