// Draw mode that shows the drawn areas but does not let the user change them,
// and disables the draw button while it is active.
const drawButtonSelector = '.mapbox-gl-draw_ctrl-draw-btn'

export const StaticMode = {
  onSetup () {
    document.querySelector(drawButtonSelector)?.setAttribute('disabled', true)
    // The default actionable state is false for all actions.
    // Mapbox Draw calls mode methods with the mode context as `this`.
    // eslint-disable-next-line unicorn/no-this-outside-of-class
    this.setActionableState()
    return {}
  },
  onStop () {
    document.querySelector(drawButtonSelector)?.removeAttribute('disabled')
  },
  toDisplayFeatures (state, geojson, display) {
    display(geojson)
  },
}
