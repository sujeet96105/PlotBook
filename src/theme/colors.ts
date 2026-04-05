export const Colors = {
  // Primary
  primary: '#C2622D',
  primaryDark: '#8B3E1A',
  primaryLight: '#D4845A',
  primaryFaded: 'rgba(194, 98, 45, 0.12)',

  // Backgrounds
  background: '#FAF7F2',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceDark: '#F4EFEB',

  // Text
  textPrimary: '#2C1A0E',
  textSecondary: '#7A5C45',
  textTertiary: '#A89282',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Borders & Dividers
  border: '#E8DDD3',
  borderLight: '#F0E8DF',
  divider: '#E8DDD3',

  // Status Colors
  success: '#3A7D44',
  successDark: '#2E7D32',
  warning: '#D4A017',
  danger: '#B03A2E',
  error: '#B03A2E',

  // Plot Status
  plotAvailableFill: '#E8F5E9',
  plotAvailableBorder: '#3A7D44',
  plotSoldFill: '#FDECEA',
  plotSoldBorder: '#B03A2E',
  plotPendingFill: '#FFF8E1',
  plotPendingBorder: '#D4A017',
  plotDoneFill: '#E8F5E9',
  plotDoneBorder: '#2E7D32',

  // Map Polygon Colors (with alpha for overlays)
  mapAvailable: 'rgba(58, 125, 68, 0.35)',
  mapAvailableStroke: '#3A7D44',
  mapSold: 'rgba(176, 58, 46, 0.35)',
  mapSoldStroke: '#B03A2E',
  mapPending: 'rgba(212, 160, 23, 0.35)',
  mapPendingStroke: '#D4A017',
  mapDone: 'rgba(46, 125, 50, 0.35)',
  mapDoneStroke: '#2E7D32',

  // Misc
  overlay: 'rgba(44, 26, 14, 0.5)',
  shadow: 'rgba(44, 26, 14, 0.08)',
  disabled: '#C4B5A8',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export type PlotStatus = 'available' | 'reserved' | 'sold' | 'registry_pending' | 'registry_done';

export const getPlotStatusColors = (status: PlotStatus) => {
  switch (status) {
    case 'available':
      return {
        fill: Colors.plotAvailableFill,
        border: Colors.plotAvailableBorder,
        mapFill: Colors.mapAvailable,
        mapStroke: Colors.mapAvailableStroke,
        label: 'Available',
      };
    case 'reserved':
      return {
        fill: Colors.plotPendingFill,
        border: Colors.plotPendingBorder,
        mapFill: Colors.mapPending,
        mapStroke: Colors.mapPendingStroke,
        label: 'Reserved',
      };
    case 'sold':
      return {
        fill: Colors.plotSoldFill,
        border: Colors.plotSoldBorder,
        mapFill: Colors.mapSold,
        mapStroke: Colors.mapSoldStroke,
        label: 'Sold',
      };
    case 'registry_pending':
      return {
        fill: Colors.plotPendingFill,
        border: Colors.plotPendingBorder,
        mapFill: Colors.mapPending,
        mapStroke: Colors.mapPendingStroke,
        label: 'Registry Pending',
      };
    case 'registry_done':
      return {
        fill: Colors.plotDoneFill,
        border: Colors.plotDoneBorder,
        mapFill: Colors.mapDone,
        mapStroke: Colors.mapDoneStroke,
        label: 'Registry Done',
      };
    default:
      return {
        fill: Colors.plotAvailableFill,
        border: Colors.plotAvailableBorder,
        mapFill: Colors.mapAvailable,
        mapStroke: Colors.mapAvailableStroke,
        label: 'Unknown',
      };
  }
};
