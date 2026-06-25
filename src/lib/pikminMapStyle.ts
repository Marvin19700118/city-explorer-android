// Pikmin Bloom-inspired map style
// Soft green land, white roads, pastel blue water, minimal POI clutter
export const PIKMIN_MAP_STYLE = [
  // ── Base ─────────────────────────────────────────────────────────
  {
    featureType: 'all',
    elementType: 'geometry',
    stylers: [{ color: '#d4edaa' }],
  },
  {
    featureType: 'all',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#4a5568' }],
  },
  {
    featureType: 'all',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#ffffff' }, { weight: 3 }],
  },

  // ── Landscape ────────────────────────────────────────────────────
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#dff0b0' }],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry',
    stylers: [{ color: '#c8e6a0' }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry',
    stylers: [{ color: '#e8f5c8' }],
  },

  // ── Parks & green areas ───────────────────────────────────────────
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#a8d878' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#3d7a2a' }],
  },

  // ── Water ────────────────────────────────────────────────────────
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#a8d8f0' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#5ba3c9' }],
  },

  // ── Roads ────────────────────────────────────────────────────────
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#d0e8a0' }, { weight: 1 }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#f5f0d8' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#c8d890' }, { weight: 1.5 }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.local',
    elementType: 'geometry',
    stylers: [{ color: '#f8fdf0' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#6b8060' }],
  },

  // ── Transit ──────────────────────────────────────────────────────
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#e0f0c8' }],
  },
  {
    featureType: 'transit.station',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#3a6e2a' }],
  },

  // ── Buildings ────────────────────────────────────────────────────
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#e8f5c8' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.business',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.medical',
    elementType: 'labels',
    stylers: [{ visibility: 'simplified' }],
  },

  // ── Administrative labels ─────────────────────────────────────────
  {
    featureType: 'administrative',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#4a6035' }],
  },
  {
    featureType: 'administrative.neighborhood',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#3d7040', weight: 1 }],
  },
];
