import {
  Colony,
  Plot,
  Buyer,
  PlotDocument,
  Partner,
  RegistryStep,
  User,
  Note,
} from '../types/types';

// ============================================================
// Current User
// ============================================================
export const currentUser: User = {
  id: 'user-1',
  name: 'Rajesh Sharma',
  phone: '+91 98765 43210',
  initials: 'RS',
};

// ============================================================
// Buyers
// ============================================================
export const buyers: Record<string, Buyer> = {
  'buyer-1': {
    id: 'buyer-1',
    name: 'Amit Verma',
    phone: '+91 94123 56789',
    address: '45, Lal Kothi, Jaipur',
  },
  'buyer-2': {
    id: 'buyer-2',
    name: 'Suresh Patel',
    phone: '+91 98456 12345',
    address: '12, Ratanada, Jodhpur',
  },
  'buyer-3': {
    id: 'buyer-3',
    name: 'Vikram Singh',
    phone: '+91 87654 32109',
    address: '78, Hiran Magri, Udaipur',
  },
  'buyer-4': {
    id: 'buyer-4',
    name: 'Pradeep Jain',
    phone: '+91 99887 65432',
    address: '23, Malviya Nagar, Jaipur',
  },
  'buyer-5': {
    id: 'buyer-5',
    name: 'Kamal Agarwal',
    phone: '+91 93456 78901',
    address: '56, Sardarpura, Jodhpur',
  },
};

// ============================================================
// Registry Steps Template
// ============================================================
const createRegistrySteps = (
  completedCount: number,
  inProgressStep?: number,
): RegistryStep[] => {
  const stepNames = [
    'Token / Agreement',
    'Stamp Duty',
    'Presentation',
    'Registration',
    'Document Delivery',
  ];

  return stepNames.map((name, index) => ({
    id: `step-${index + 1}`,
    name,
    status:
      index < completedCount
        ? 'done' as const
        : index === inProgressStep
        ? 'in_progress' as const
        : 'pending' as const,
    completedDate:
      index < completedCount
        ? `${15 + index * 5} Jan 2024`
        : undefined,
  }));
};

// ============================================================
// Notes
// ============================================================
const sampleNotes: Note[] = [
  {
    id: 'note-1',
    text: 'Buyer requested corner plot adjustment. Discussed with surveyor.',
    date: '10 Mar 2024',
    author: 'Rajesh',
  },
  {
    id: 'note-2',
    text: 'Payment schedule confirmed. First installment received.',
    date: '5 Mar 2024',
    author: 'Rajesh',
  },
];

// ============================================================
// Colonies
// ============================================================
// Colony 1 — Shri Ganesh Colony (Jaipur, ~26.9°N, 75.78°E)
const jaipurBase = {latitude: 26.9124, longitude: 75.7873};

// Colony 2 — Surya Nagar Extension (Jodhpur, ~26.29°N, 73.02°E)
const jodhpurBase = {latitude: 26.2389, longitude: 73.0243};

// Colony 3 — Krishna Vihar Phase II (Udaipur, ~24.58°N, 73.68°E)
const udaipurBase = {latitude: 24.5854, longitude: 73.7125};

export const colonies: Colony[] = [
  {
    id: 'colony-1',
    name: 'Shri Ganesh Colony',
    location: 'Jaipur, Rajasthan',
    totalPlots: 120,
    soldPlots: 87,
    pendingRegistry: 14,
    doneRegistry: 73,
    totalArea: '15 acres',
    description: 'Premium residential colony near Tonk Road with excellent connectivity.',
    centerCoordinate: jaipurBase,
    createdAt: '1 Jan 2024',
  },
  {
    id: 'colony-2',
    name: 'Surya Nagar Extension',
    location: 'Jodhpur, Rajasthan',
    totalPlots: 64,
    soldPlots: 32,
    pendingRegistry: 8,
    doneRegistry: 24,
    totalArea: '8 acres',
    description: 'Affordable plots in developing area near bypass road.',
    centerCoordinate: jodhpurBase,
    createdAt: '15 Feb 2024',
  },
  {
    id: 'colony-3',
    name: 'Krishna Vihar Phase II',
    location: 'Udaipur, Rajasthan',
    totalPlots: 200,
    soldPlots: 45,
    pendingRegistry: 12,
    doneRegistry: 33,
    totalArea: '22 acres',
    description: 'Scenic colony with lake view plots.',
    centerCoordinate: udaipurBase,
    createdAt: '1 Mar 2024',
  },
];

// ============================================================
// Plots — Colony 1 (Shri Ganesh Colony, Jaipur)
// ============================================================
const plotOffset = 0.0004; // ~44m spacing between plots

function createPlotGrid(
  baseCoord: {latitude: number; longitude: number},
  colonyId: string,
  rowLabel: string,
  rowIndex: number,
  plotsInRow: number,
  statusPattern: Array<'available' | 'sold' | 'pending' | 'done'>,
  buyerIds: (string | undefined)[],
): Plot[] {
  const plots: Plot[] = [];
  const rowOffset = rowIndex * plotOffset * 1.2;

  for (let i = 0; i < plotsInRow; i++) {
    const colOffset = i * plotOffset;
    const bl = {latitude: baseCoord.latitude + rowOffset, longitude: baseCoord.longitude + colOffset};
    const br = {latitude: baseCoord.latitude + rowOffset, longitude: baseCoord.longitude + colOffset + plotOffset * 0.9};
    const tr = {latitude: baseCoord.latitude + rowOffset + plotOffset, longitude: baseCoord.longitude + colOffset + plotOffset * 0.9};
    const tl = {latitude: baseCoord.latitude + rowOffset + plotOffset, longitude: baseCoord.longitude + colOffset};

    const status = statusPattern[i % statusPattern.length];
    const buyerId = buyerIds[i % buyerIds.length];

    plots.push({
      id: `${colonyId}-${rowLabel}-${i + 1}`,
      colonyId,
      plotNumber: `${rowLabel}-${i + 1}`,
      status,
      areaSqFt: 1200 + Math.floor(Math.random() * 600),
      boundaryCoordinates: [bl, br, tr, tl],
      buyerId: status !== 'available' ? buyerId : undefined,
      allotmentDate: status !== 'available' ? '15 Jan 2024' : undefined,
      registrySteps:
        status === 'done'
          ? createRegistrySteps(5)
          : status === 'pending'
          ? createRegistrySteps(2, 2)
          : status === 'sold'
          ? createRegistrySteps(1, 1)
          : undefined,
      documents: status !== 'available' ?
        [{
          id: `doc-${colonyId}-${rowLabel}-${i + 1}`,
          name: `Sale Deed - ${rowLabel}-${i + 1}`,
          type: 'sale_deed',
          uploadDate: '12 Jan 2024',
          uploadedBy: 'Rajesh',
          fileType: 'pdf',
          plotId: `${colonyId}-${rowLabel}-${i + 1}`,
          colonyId,
        }] : [],
      notes: status !== 'available' ? sampleNotes : [],
    });
  }
  return plots;
}

export const plots: Plot[] = [
  // Colony 1 — Shri Ganesh Colony
  ...createPlotGrid(jaipurBase, 'colony-1', 'A', 0, 5,
    ['sold', 'done', 'pending', 'sold', 'done'],
    ['buyer-1', 'buyer-2', 'buyer-4', 'buyer-1', 'buyer-2']),
  ...createPlotGrid(jaipurBase, 'colony-1', 'B', 1, 5,
    ['available', 'sold', 'done', 'available', 'pending'],
    [undefined, 'buyer-3', 'buyer-5', undefined, 'buyer-4']),
  ...createPlotGrid(jaipurBase, 'colony-1', 'C', 2, 5,
    ['done', 'done', 'sold', 'pending', 'available'],
    ['buyer-1', 'buyer-3', 'buyer-5', 'buyer-2', undefined]),

  // Colony 2 — Surya Nagar Extension
  ...createPlotGrid(jodhpurBase, 'colony-2', 'A', 0, 4,
    ['sold', 'done', 'available', 'pending'],
    ['buyer-2', 'buyer-5', undefined, 'buyer-3']),
  ...createPlotGrid(jodhpurBase, 'colony-2', 'B', 1, 4,
    ['available', 'sold', 'done', 'sold'],
    [undefined, 'buyer-1', 'buyer-4', 'buyer-2']),

  // Colony 3 — Krishna Vihar Phase II
  ...createPlotGrid(udaipurBase, 'colony-3', 'A', 0, 5,
    ['available', 'sold', 'available', 'done', 'available'],
    [undefined, 'buyer-3', undefined, 'buyer-1', undefined]),
  ...createPlotGrid(udaipurBase, 'colony-3', 'B', 1, 5,
    ['sold', 'pending', 'available', 'available', 'sold'],
    ['buyer-4', 'buyer-5', undefined, undefined, 'buyer-2']),
];

// ============================================================
// Documents
// ============================================================
export const documents: PlotDocument[] = [
  {
    id: 'doc-1',
    name: 'Sale Deed - Plot A-1',
    type: 'sale_deed',
    uploadDate: '12 Jan 2024',
    uploadedBy: 'Rajesh',
    fileType: 'pdf',
    plotId: 'colony-1-A-1',
    colonyId: 'colony-1',
  },
  {
    id: 'doc-2',
    name: 'NOC - Plot A-2',
    type: 'noc',
    uploadDate: '20 Feb 2024',
    uploadedBy: 'Rajesh',
    fileType: 'pdf',
    plotId: 'colony-1-A-2',
    colonyId: 'colony-1',
  },
  {
    id: 'doc-3',
    name: 'Registry - Plot B-1',
    type: 'registry',
    uploadDate: '5 Mar 2024',
    uploadedBy: 'Vikram',
    fileType: 'pdf',
    plotId: 'colony-2-A-1',
    colonyId: 'colony-2',
  },
  {
    id: 'doc-4',
    name: 'Agreement - Plot A-4',
    type: 'agreement',
    uploadDate: '15 Mar 2024',
    uploadedBy: 'Rajesh',
    fileType: 'pdf',
    plotId: 'colony-1-A-4',
    colonyId: 'colony-1',
  },
  {
    id: 'doc-5',
    name: 'Site Plan - Colony 1',
    type: 'other',
    uploadDate: '1 Jan 2024',
    uploadedBy: 'Rajesh',
    fileType: 'image',
    colonyId: 'colony-1',
  },
];

// ============================================================
// Partners
// ============================================================
export const partners: Partner[] = [
  {
    id: 'partner-1',
    name: 'Mahesh Sharma',
    phone: '+91 97654 32100',
    role: 'partner',
    initials: 'MS',
    colonyId: 'colony-1',
  },
  {
    id: 'partner-2',
    name: 'Dinesh Gupta',
    phone: '+91 88765 43210',
    role: 'viewer',
    initials: 'DG',
    colonyId: 'colony-1',
  },
  {
    id: 'partner-3',
    name: 'Rajendra Joshi',
    phone: '+91 91234 56780',
    role: 'partner',
    initials: 'RJ',
    colonyId: 'colony-2',
  },
];

// ============================================================
// Helper functions
// ============================================================
export const getColonyPlots = (colonyId: string): Plot[] =>
  plots.filter(p => p.colonyId === colonyId);

export const getColonyPartners = (colonyId: string): Partner[] =>
  partners.filter(p => p.colonyId === colonyId);

export const getBuyer = (buyerId: string): Buyer | undefined =>
  buyers[buyerId];

export const getPlot = (plotId: string): Plot | undefined =>
  plots.find(p => p.id === plotId);

export const getColony = (colonyId: string): Colony | undefined =>
  colonies.find(c => c.id === colonyId);
