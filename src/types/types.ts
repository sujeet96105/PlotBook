export interface Coordinate {
  latitude: number;
  longitude: number;
}

export type PlotStatusType = 'available' | 'sold' | 'pending' | 'done';

export interface Colony {
  id: string;
  name: string;
  location: string;
  totalPlots: number;
  soldPlots: number;
  pendingRegistry: number;
  doneRegistry: number;
  totalArea?: string;
  description?: string;
  centerCoordinate: Coordinate;
  boundaryCoordinates?: Coordinate[];
  createdAt: string;
}

export interface Plot {
  id: string;
  colonyId: string;
  plotNumber: string;
  status: PlotStatusType;
  areaSqFt: number;
  boundaryCoordinates: Coordinate[];
  buyerId?: string;
  allotmentDate?: string;
  registrySteps?: RegistryStep[];
  documents?: PlotDocument[];
  notes?: Note[];
}

export interface Buyer {
  id: string;
  name: string;
  phone: string;
  address?: string;
}

export interface RegistryStep {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'done';
  completedDate?: string;
  notes?: string;
}

export interface PlotDocument {
  id: string;
  name: string;
  type: 'sale_deed' | 'noc' | 'registry' | 'agreement' | 'other';
  uploadDate: string;
  uploadedBy: string;
  fileType: 'pdf' | 'image';
  plotId?: string;
  colonyId?: string;
}

export interface Partner {
  id: string;
  name: string;
  phone: string;
  role: 'owner' | 'partner' | 'viewer';
  initials: string;
  colonyId: string;
}

export interface Note {
  id: string;
  text: string;
  date: string;
  author: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  initials: string;
}

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  ColonyDetail: {colonyId: string};
  PlotDetail: {plotId: string; colonyId: string};
  RegistryProgress: {plotId: string; colonyId: string};
  AddColony: undefined;
  PartnerManagement: {colonyId: string};
};

export type BottomTabParamList = {
  HomeTab: undefined;
  ColoniesTab: undefined;
  DocumentsTab: undefined;
  ProfileTab: undefined;
};
