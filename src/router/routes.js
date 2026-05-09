const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', component: () => import('src/pages/DashboardPage.vue'), name: 'Dashboard' },
      { path: 'issue-ticket', component: () => import('src/pages/IssueTicketPage.vue'), name: 'IssueTicket' },
      { path: 'ticket-types', component: () => import('src/pages/TicketTypesPage.vue'), name: 'TicketTypes' },
      { path: 'history', component: () => import('src/pages/HistoryPage.vue'), name: 'History' },
      { path: 'settings', component: () => import('src/pages/SettingsPage.vue'), name: 'Settings' },
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
