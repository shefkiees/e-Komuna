// constants/adminTheme.js
// Admin theme - Extends unified theme with admin-specific configurations

import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from './theme';

// Admin-specific color overrides (maintaining consistency with main theme)
export const ADMIN_COLORS = {
  ...COLORS,
  // Admin accent variations
  adminAccent: COLORS.accent,
  adminBg: COLORS.background,
  adminCard: COLORS.surface,
};

// Status configurations for admin screens
export const ADMIN_STATUS = {
  // Request status configurations
  requests: {
    pending: {
      bg: '#FEF3C7',
      text: '#92400E',
      label: 'NE PRITJE',
      icon: 'time',
    },
    review: {
      bg: '#E0F2FE',
      text: '#075985',
      label: 'NE SHQYRTIM',
      icon: 'eye',
    },
    approved: {
      bg: '#DCFCE7',
      text: '#166534',
      label: 'APROVUAR',
      icon: 'checkmark-circle',
    },
    rejected: {
      bg: '#FEE2E2',
      text: '#991B1B',
      label: 'REFUZUAR',
      icon: 'close-circle',
    },
  },

  // Feedback status configurations
  feedback: {
    new: {
      bg: '#DBEAFE',
      text: '#1E40AF',
      label: 'E RE',
      icon: 'mail-unread',
    },
    reviewed: {
      bg: '#FEF3C7',
      text: '#92400E',
      label: 'SHQYRTUAR',
      icon: 'eye',
    },
    resolved: {
      bg: '#DCFCE7',
      text: '#166534',
      label: 'ZGJIDHUR',
      icon: 'checkmark-done',
    },
  },

  // Feedback type configurations
  feedbackType: {
    ankese: {
      bg: '#FEE2E2',
      text: '#991B1B',
      label: 'ANKESE',
      icon: 'warning',
    },
    sugjerim: {
      bg: '#DCFCE7',
      text: '#166534',
      label: 'SUGJERIM',
      icon: 'bulb',
    },
  },

  // Report category configurations
  reports: {
    infrastructure: {
      bg: '#DBEAFE',
      text: '#1E40AF',
      label: 'INFRASTRUKTURE',
      icon: 'construct-outline',
      color: '#2563EB',
    },
    trash: {
      bg: '#FEE2E2',
      text: '#991B1B',
      label: 'MBETURINA',
      icon: 'trash-outline',
      color: '#EF4444',
    },
    lighting: {
      bg: '#FEF3C7',
      text: '#92400E',
      label: 'NDRICIMI',
      icon: 'bulb-outline',
      color: '#F59E0B',
    },
    other: {
      bg: '#F3E8FF',
      text: '#7C3AED',
      label: 'TJETER',
      icon: 'apps-outline',
      color: '#8B5CF6',
    },
  },

  // Report status
  reportStatus: {
    pending: {
      bg: '#FEF3C7',
      text: '#92400E',
      label: 'NE PRITJE',
      icon: 'time',
    },
    in_progress: {
      bg: '#E0F2FE',
      text: '#075985',
      label: 'NE PROCES',
      icon: 'construct',
    },
    resolved: {
      bg: '#DCFCE7',
      text: '#166534',
      label: 'ZGJIDHUR',
      icon: 'checkmark-circle',
    },
  },
};

// Announcement color options
export const ANNOUNCEMENT_COLORS = [
  { value: '#FFD76E', label: 'E Verdhe', name: 'yellow' },
  { value: '#93C5FD', label: 'Blu', name: 'blue' },
  { value: '#86EFAC', label: 'E Gjelber', name: 'green' },
  { value: '#FCA5A5', label: 'E Kuqe', name: 'red' },
  { value: '#C4B5FD', label: 'Vjollce', name: 'purple' },
];

// Role badge configurations
export const ROLE_CONFIG = {
  admin: {
    bg: '#DBEAFE',
    text: '#1E40AF',
    label: 'ADMIN',
  },
  user: {
    bg: COLORS.neutral[100],
    text: COLORS.neutral[600],
    label: 'PERDORUES',
  },
};

// Dashboard stat configurations
export const DASHBOARD_STATS = {
  users: {
    icon: 'people',
    color: COLORS.accent,
    label: 'Perdorues',
  },
  requests: {
    icon: 'document-text',
    color: COLORS.neutral[700],
    label: 'Kerkesa',
  },
  pending: {
    icon: 'time',
    color: COLORS.semantic.warning,
    label: 'Ne Pritje',
  },
  feedback: {
    icon: 'chatbubble-ellipses',
    color: COLORS.semantic.error,
    label: 'Feedback',
  },
  reports: {
    icon: 'warning',
    color: '#D97706',
    label: 'Raporte',
  },
  admins: {
    icon: 'shield-checkmark',
    color: '#2563EB',
    label: 'Admine',
  },
};

// Menu item configurations for admin dashboard
export const ADMIN_MENU_ITEMS = {
  requests: {
    title: 'Shqyrto Kerkesat',
    subtitle: 'Pergjigju kerkesave te qytetareve',
    icon: 'chatbubbles',
    iconBg: '#E0F2FE',
    iconColor: '#0369A1',
    route: 'AdminRequests',
    badgeKey: 'pending',
  },
  feedback: {
    title: 'Ankesa & Sugjerime',
    subtitle: 'Shiko feedback-un e qytetareve',
    icon: 'chatbubble-ellipses',
    iconBg: '#FEE2E2',
    iconColor: '#DC2626',
    route: 'AdminFeedback',
    badgeKey: 'newFeedback',
  },
  reports: {
    title: 'Raportet e Problemeve',
    subtitle: 'Menaxho raportimet e infrastruktures',
    icon: 'warning',
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    route: 'AdminReports',
    badgeKey: 'pendingReports',
  },
  users: {
    title: 'Perdoruesit',
    subtitle: 'Shiko te gjithe perdoruesit',
    icon: 'people',
    iconBg: '#E0E7FF',
    iconColor: '#4F46E5',
    route: 'AdminUsers',
  },
  announcements: {
    title: 'Njoftimet',
    subtitle: 'Shto dhe menaxho njoftimet',
    icon: 'megaphone',
    iconBg: '#DCFCE7',
    iconColor: '#166534',
    route: 'PostAnnouncement',
  },
  logs: {
    title: 'Logu i Sistemit',
    subtitle: 'Shiko aktivitetin e fundit',
    icon: 'list-outline',
    iconBg: COLORS.neutral[100],
    iconColor: COLORS.neutral[700],
    route: 'AdminLogs',
  },
};

// Legacy export for backward compatibility
export const ADMIN_THEME = {
  primary: COLORS.accent,
  accent: COLORS.accent,
  bg: COLORS.background,
  card: COLORS.surface,
  text: COLORS.text,
  textDark: COLORS.neutral[900],
  textGray: COLORS.neutral[500],
  muted: COLORS.neutral[500],
  border: COLORS.divider,
  success: COLORS.semantic.success,
  warning: COLORS.semantic.warning,
  danger: COLORS.semantic.error,
  info: COLORS.semantic.info,
  status: ADMIN_STATUS.requests,
  feedbackStatus: ADMIN_STATUS.feedback,
  feedbackType: ADMIN_STATUS.feedbackType,
  reportCategory: ADMIN_STATUS.reports,
  announcementColors: ANNOUNCEMENT_COLORS,
  role: ROLE_CONFIG,
};
