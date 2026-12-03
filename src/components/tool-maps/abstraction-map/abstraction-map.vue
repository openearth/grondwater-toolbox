<template>
  <div class="abstraction-map">
    <mgl-map
      mapStyle="mapbox://styles/mapbox/streets-v11"
      :accessToken="mapBoxToken"
      :center="mapCenter"
      :zoom="mapZoom"
      @load="onMapCreated"
    >
      <map-legend v-if="legendSource" v-bind="legendSource"/>

      <!-- Controls -->
      <map-select-tool
        position="top-left"
        :active-tools="['marker']"
        highlighted-tool="marker" />
      <map-search position="top-right" />
      <mgl-navigation-control position="bottom-right" />
      <map-raster-opacity-control v-if="activeLayers.length" :layers="activeLayers" />

      <raster-layer :layer="waterwaysReferenceLayer" />

      <!-- Show calculation layers when available -->
      <template v-if="activeLayers.length">
        <raster-layer
          v-for="wmsLayer in activeLayers"
          :key="wmsLayer.id"
          :layer="wmsLayer"
          before="waterways-reference"
        />
        <template v-if="viewerCurrentStepNumber === 3">
          <map-layer-info
            :layers="activeLayers"
          />
        </template>
      </template>

      <map-popup
        v-if="activePopup && activePopupCoordinates"
        :coordinates="activePopupCoordinates"
        showed
        :content="activePopup.content"
        :close-button="true"
        @close="onClosePopup"
      >
      </map-popup>
    </mgl-map>
  </div>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import { MglMap, MglNavigationControl } from 'vue-mapbox';
  import Mapbox from 'mapbox-gl';

  // Shared map components
  import MapLegend from '@/components/map-components/map-legend';
  import MapPopup from '@/components/map-components/map-popup';
  import MapRasterOpacityControl from '@/components/map-components/map-raster-opacity-control';
  import MapSearch from '@/components/map-components/map-search';
  import MapSelectTool from '@/components/map-components/map-select-tool';
  import RasterLayer from '@/components/map-components/raster-layer';
  import MapLayerInfo from '@/components/map-components/map-layer-info';
  import { waterwaysReferenceLayer } from '@/lib/project-layers';


  //import MapLayerInfo from './map-layer-info';

  export default {
    components: {
      MapLayerInfo,
      MapSelectTool,
      MapLegend,
      MapPopup,
      MapRasterOpacityControl,
      MapSearch,
      MglMap,
      MglNavigationControl,
      RasterLayer,
    },
    data() {
      return {
        mapZoom: 6.5,
        mapCenter: [ 5.2913, 52.1326 ],
        waterwaysReferenceLayer,
      };
    },
    computed: {
      ...mapGetters('app', [ 'viewerCurrentStepNumber' ]),
      ...mapGetters('mapbox', [ 'activeMarker', 'activePopup', 'wmsLayers', 'hiddenWmsLayers' ]),
      activeLayers() {
        return this.wmsLayers.filter(layer => !this.hiddenWmsLayers.some(({ id }) => layer.id === id));
      },
      activePopupCoordinates() {
        return this.activePopup._lngLat && Object.values(this.activePopup._lngLat);
      },
      legendSource() {
        return this.activeLayers.length
          ? {
            url: this.activeLayers[0].baseUrl,
            layer: this.activeLayers[0].id,
          } : null;
      },
      mapBoxToken() {
        return process.env.VUE_APP_MAPBOX_TOKEN;
      },
    },
    created() {
      this.mapbox = Mapbox;
    },
    methods: {
      ...mapActions('mapbox', [ 'setActivePopup' ]),
      ...mapActions('app', [ 'removeLockedViewerStep', 'addLockedViewerStep' ]),
      onClosePopup() {
        if (this.activePopup) {
          this.setActivePopup({ popup: null });
        }
      },
      onMapCreated({ map }) {
        this.$root.map = map;
      },
    },
    watch: {
      activeMarker(newValue) {
        if (newValue) {
          this.removeLockedViewerStep({ step: 2 });
        } else {
          this.addLockedViewerStep({ step: 2 });
        }
      },
    },
  };
</script>


<style>
  .abstraction-map {
    height: 100%;
    width: 100%;
  }
  .mapboxgl-popup-content {
      width: 320px !important; /* or 400px */
      max-width: none;
      box-shadow: 0 0 5px 2px rgba(0, 0, 0, .3);
    }

  .abstraction-map__map {
    width: 100%;
    height: 100%;
  }
</style>
