export const DEMO_DASHBOARD_DATA = {
  summary: {
    totalRevenue: 128450,
    routes: 8,
    drivers: 24,
    matatus: 12,
    averageRating: 4.7,
    payoutSchedules: 3,
  },
  matatus: [
    { plateNumber: 'KDA 123A', revenue: 48200 },
    { plateNumber: 'KDB 456B', revenue: 35600 },
    { plateNumber: 'KDC 789C', revenue: 24150 },
    { plateNumber: 'KDD 234D', revenue: 12800 },
    { plateNumber: 'KDE 567E', revenue: 7700 },
  ],
  payoutSchedules: [
    {
      id: 1,
      driver: { name: 'Alex Mwangi' },
      matatu: { plateNumber: 'KDA 123A' },
      payoutAmount: 12500,
      nextPayoutAt: '2026-12-29T09:00:00.000Z',
    },
    {
      id: 2,
      driver: { name: 'Grace Njeri' },
      matatu: { plateNumber: 'KDB 456B' },
      payoutAmount: 9800,
      nextPayoutAt: '2026-12-30T09:00:00.000Z',
    },
    {
      id: 3,
      driver: { name: 'David Otieno' },
      matatu: { plateNumber: 'KDC 789C' },
      payoutAmount: 7600,
      nextPayoutAt: '2026-12-31T09:00:00.000Z',
    },
  ],
};
