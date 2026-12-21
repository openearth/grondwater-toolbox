// A Mapbox control with one icon button.
export class MapboxButtonControl {
  constructor ({ className = '', icon = '', title = '', eventHandler = () => {} }) {
    this._className = className
    this._eventHandler = eventHandler
    this._icon = icon
    this._title = title
  }

  onAdd () {
    this._btn = document.createElement('button')
    this._btn.className = `mapboxgl-ctrl-icon ${this._className} map-control-tooltip map-control-tooltip--right`
    this._btn.type = 'button'
    this._btn.title = this._title
    this._btn.addEventListener('click', this._eventHandler)

    const icon = document.createElement('i')
    icon.setAttribute('aria-hidden', 'true')
    icon.className = `mdi ${this._icon}`
    this._btn.append(icon)

    this._container = document.createElement('div')
    this._container.className = 'mapboxgl-ctrl-group mapboxgl-ctrl'
    this._container.append(this._btn)

    return this._container
  }

  onRemove () {
    this._container.remove()
  }

  setDisabled (disabled) {
    this._btn.disabled = disabled
  }
}
