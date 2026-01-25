// constants/activityTypes.js
// Activity logging types and categories for e-Komuna system

// =============================================================================
// ACTION TYPES - Specific actions that can be logged
// =============================================================================

export const ACTION_TYPES = {
  // Authentication actions
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  PASSWORD_RESET_REQUESTED: 'PASSWORD_RESET_REQUESTED',

  // Request actions
  REQUEST_CREATED: 'REQUEST_CREATED',
  REQUEST_UPDATED: 'REQUEST_UPDATED',
  REQUEST_STATUS_CHANGED: 'REQUEST_STATUS_CHANGED',
  REQUEST_REPLIED: 'REQUEST_REPLIED',

  // Profile actions
  PROFILE_UPDATED: 'PROFILE_UPDATED',
  PROFILE_VIEWED: 'PROFILE_VIEWED',

  // Feedback actions
  FEEDBACK_CREATED: 'FEEDBACK_CREATED',
  FEEDBACK_STATUS_CHANGED: 'FEEDBACK_STATUS_CHANGED',
  FEEDBACK_REPLIED: 'FEEDBACK_REPLIED',

  // Report actions
  REPORT_CREATED: 'REPORT_CREATED',
  REPORT_STATUS_CHANGED: 'REPORT_STATUS_CHANGED',
  REPORT_REPLIED: 'REPORT_REPLIED',

  // Document actions
  DOCUMENT_VIEWED: 'DOCUMENT_VIEWED',
  DOCUMENT_DOWNLOADED: 'DOCUMENT_DOWNLOADED',

  // Settings actions
  SETTINGS_UPDATED: 'SETTINGS_UPDATED',
  NOTIFICATIONS_UPDATED: 'NOTIFICATIONS_UPDATED',
  EMAIL_NOTIFICATIONS_ENABLED: 'EMAIL_NOTIFICATIONS_ENABLED',
  EMAIL_NOTIFICATIONS_DISABLED: 'EMAIL_NOTIFICATIONS_DISABLED',
  PUSH_NOTIFICATIONS_ENABLED: 'PUSH_NOTIFICATIONS_ENABLED',
  PUSH_NOTIFICATIONS_DISABLED: 'PUSH_NOTIFICATIONS_DISABLED',

  // Admin actions
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
  ANNOUNCEMENT_CREATED: 'ANNOUNCEMENT_CREATED',
  ANNOUNCEMENT_UPDATED: 'ANNOUNCEMENT_UPDATED',
  ANNOUNCEMENT_DELETED: 'ANNOUNCEMENT_DELETED',
};

// =============================================================================
// ACTION CATEGORIES - Group actions by domain
// =============================================================================

export const ACTION_CATEGORIES = {
  AUTH: 'AUTH',
  REQUEST: 'REQUEST',
  PROFILE: 'PROFILE',
  FEEDBACK: 'FEEDBACK',
  REPORT: 'REPORT',
  DOCUMENT: 'DOCUMENT',
  SETTINGS: 'SETTINGS',
  ADMIN: 'ADMIN',
};

// =============================================================================
// ACTION TYPE TO CATEGORY MAPPING
// =============================================================================

export const ACTION_CATEGORY_MAP = {
  // Auth category
  [ACTION_TYPES.LOGIN]: ACTION_CATEGORIES.AUTH,
  [ACTION_TYPES.LOGOUT]: ACTION_CATEGORIES.AUTH,
  [ACTION_TYPES.PASSWORD_CHANGED]: ACTION_CATEGORIES.AUTH,
  [ACTION_TYPES.PASSWORD_RESET_REQUESTED]: ACTION_CATEGORIES.AUTH,

  // Request category
  [ACTION_TYPES.REQUEST_CREATED]: ACTION_CATEGORIES.REQUEST,
  [ACTION_TYPES.REQUEST_UPDATED]: ACTION_CATEGORIES.REQUEST,
  [ACTION_TYPES.REQUEST_STATUS_CHANGED]: ACTION_CATEGORIES.REQUEST,
  [ACTION_TYPES.REQUEST_REPLIED]: ACTION_CATEGORIES.REQUEST,

  // Profile category
  [ACTION_TYPES.PROFILE_UPDATED]: ACTION_CATEGORIES.PROFILE,
  [ACTION_TYPES.PROFILE_VIEWED]: ACTION_CATEGORIES.PROFILE,

  // Feedback category
  [ACTION_TYPES.FEEDBACK_CREATED]: ACTION_CATEGORIES.FEEDBACK,
  [ACTION_TYPES.FEEDBACK_STATUS_CHANGED]: ACTION_CATEGORIES.FEEDBACK,
  [ACTION_TYPES.FEEDBACK_REPLIED]: ACTION_CATEGORIES.FEEDBACK,

  // Report category
  [ACTION_TYPES.REPORT_CREATED]: ACTION_CATEGORIES.REPORT,
  [ACTION_TYPES.REPORT_STATUS_CHANGED]: ACTION_CATEGORIES.REPORT,
  [ACTION_TYPES.REPORT_REPLIED]: ACTION_CATEGORIES.REPORT,

  // Document category
  [ACTION_TYPES.DOCUMENT_VIEWED]: ACTION_CATEGORIES.DOCUMENT,
  [ACTION_TYPES.DOCUMENT_DOWNLOADED]: ACTION_CATEGORIES.DOCUMENT,

  // Settings category
  [ACTION_TYPES.SETTINGS_UPDATED]: ACTION_CATEGORIES.SETTINGS,
  [ACTION_TYPES.NOTIFICATIONS_UPDATED]: ACTION_CATEGORIES.SETTINGS,
  [ACTION_TYPES.EMAIL_NOTIFICATIONS_ENABLED]: ACTION_CATEGORIES.SETTINGS,
  [ACTION_TYPES.EMAIL_NOTIFICATIONS_DISABLED]: ACTION_CATEGORIES.SETTINGS,
  [ACTION_TYPES.PUSH_NOTIFICATIONS_ENABLED]: ACTION_CATEGORIES.SETTINGS,
  [ACTION_TYPES.PUSH_NOTIFICATIONS_DISABLED]: ACTION_CATEGORIES.SETTINGS,

  // Admin category
  [ACTION_TYPES.USER_ROLE_CHANGED]: ACTION_CATEGORIES.ADMIN,
  [ACTION_TYPES.ANNOUNCEMENT_CREATED]: ACTION_CATEGORIES.ADMIN,
  [ACTION_TYPES.ANNOUNCEMENT_UPDATED]: ACTION_CATEGORIES.ADMIN,
  [ACTION_TYPES.ANNOUNCEMENT_DELETED]: ACTION_CATEGORIES.ADMIN,
};

// =============================================================================
// DISPLAY CONFIGURATIONS - UI labels and icons for each action
// =============================================================================

export const ACTION_DISPLAY = {
  [ACTION_TYPES.LOGIN]: {
    label: 'Kyçje në sistem',
    icon: 'log-in-outline',
    color: '#22C55E',
    defaultDescription: 'Përdoruesi u kyç në sistem',
  },
  [ACTION_TYPES.LOGOUT]: {
    label: 'Dalje nga sistemi',
    icon: 'log-out-outline',
    color: '#64748B',
    defaultDescription: 'Përdoruesi doli nga sistemi',
  },
  [ACTION_TYPES.PASSWORD_CHANGED]: {
    label: 'Ndryshim fjalëkalimi',
    icon: 'key-outline',
    color: '#F59E0B',
    defaultDescription: 'Fjalëkalimi u ndryshua me sukses',
  },
  [ACTION_TYPES.PASSWORD_RESET_REQUESTED]: {
    label: 'Kërkesë për rivendosje fjalëkalimi',
    icon: 'refresh-outline',
    color: '#3B82F6',
    defaultDescription: 'U kërkua rivendosja e fjalëkalimit',
  },
  [ACTION_TYPES.REQUEST_CREATED]: {
    label: 'Kërkesë e re',
    icon: 'document-text-outline',
    color: '#3B82F6',
    defaultDescription: 'U krijua një kërkesë e re',
  },
  [ACTION_TYPES.REQUEST_UPDATED]: {
    label: 'Kërkesë e përditësuar',
    icon: 'create-outline',
    color: '#8B5CF6',
    defaultDescription: 'Kërkesa u përditësua',
  },
  [ACTION_TYPES.REQUEST_STATUS_CHANGED]: {
    label: 'Statusi i kërkesës u ndryshua',
    icon: 'swap-horizontal-outline',
    color: '#F59E0B',
    defaultDescription: 'Statusi i kërkesës ndryshoi',
  },
  [ACTION_TYPES.REQUEST_REPLIED]: {
    label: 'Përgjigje në kërkesë',
    icon: 'chatbubble-outline',
    color: '#22C55E',
    defaultDescription: 'U përgjigj në kërkesë',
  },
  [ACTION_TYPES.PROFILE_UPDATED]: {
    label: 'Profili u përditësua',
    icon: 'person-outline',
    color: '#8B5CF6',
    defaultDescription: 'Të dhënat personale u përditësuan',
  },
  [ACTION_TYPES.PROFILE_VIEWED]: {
    label: 'Profili u shikua',
    icon: 'eye-outline',
    color: '#64748B',
    defaultDescription: 'Profili u shikua',
  },
  [ACTION_TYPES.FEEDBACK_CREATED]: {
    label: 'Feedback i ri',
    icon: 'chatbubble-ellipses-outline',
    color: '#EF4444',
    defaultDescription: 'U krijua një feedback i ri',
  },
  [ACTION_TYPES.FEEDBACK_STATUS_CHANGED]: {
    label: 'Statusi i feedback u ndryshua',
    icon: 'swap-horizontal-outline',
    color: '#F59E0B',
    defaultDescription: 'Statusi i feedback ndryshoi',
  },
  [ACTION_TYPES.FEEDBACK_REPLIED]: {
    label: 'Përgjigje në feedback',
    icon: 'chatbubble-outline',
    color: '#22C55E',
    defaultDescription: 'U përgjigj në feedback',
  },
  [ACTION_TYPES.REPORT_CREATED]: {
    label: 'Raport i ri',
    icon: 'warning-outline',
    color: '#EF4444',
    defaultDescription: 'U krijua një raport i ri',
  },
  [ACTION_TYPES.REPORT_STATUS_CHANGED]: {
    label: 'Statusi i raportit u ndryshua',
    icon: 'swap-horizontal-outline',
    color: '#F59E0B',
    defaultDescription: 'Statusi i raportit ndryshoi',
  },
  [ACTION_TYPES.REPORT_REPLIED]: {
    label: 'Përgjigje në raport',
    icon: 'chatbubble-outline',
    color: '#22C55E',
    defaultDescription: 'U përgjigj në raport',
  },
  [ACTION_TYPES.DOCUMENT_VIEWED]: {
    label: 'Dokument i shikuar',
    icon: 'document-outline',
    color: '#64748B',
    defaultDescription: 'Dokumenti u shikua',
  },
  [ACTION_TYPES.DOCUMENT_DOWNLOADED]: {
    label: 'Dokument i shkarkuar',
    icon: 'download-outline',
    color: '#3B82F6',
    defaultDescription: 'Dokumenti u shkarkua',
  },
  [ACTION_TYPES.SETTINGS_UPDATED]: {
    label: 'Cilësimet u përditësuan',
    icon: 'settings-outline',
    color: '#8B5CF6',
    defaultDescription: 'Cilësimet e llogarisë u përditësuan me sukses',
  },
  [ACTION_TYPES.NOTIFICATIONS_UPDATED]: {
    label: 'Preferencat e njoftimeve u përditësuan',
    icon: 'notifications-outline',
    color: '#8B5CF6',
    defaultDescription: 'Cilësimet e njoftimeve u përditësuan',
  },
  [ACTION_TYPES.EMAIL_NOTIFICATIONS_ENABLED]: {
    label: 'Njoftimet me email u aktivizuan',
    icon: 'mail-outline',
    color: '#22C55E',
    defaultDescription: 'Njoftimet përmes email-it u aktivizuan',
  },
  [ACTION_TYPES.EMAIL_NOTIFICATIONS_DISABLED]: {
    label: 'Njoftimet me email u çaktivizuan',
    icon: 'mail-outline',
    color: '#64748B',
    defaultDescription: 'Njoftimet përmes email-it u çaktivizuan',
  },
  [ACTION_TYPES.PUSH_NOTIFICATIONS_ENABLED]: {
    label: 'Njoftimet push u aktivizuan',
    icon: 'notifications-outline',
    color: '#22C55E',
    defaultDescription: 'Njoftimet push u aktivizuan',
  },
  [ACTION_TYPES.PUSH_NOTIFICATIONS_DISABLED]: {
    label: 'Njoftimet push u çaktivizuan',
    icon: 'notifications-outline',
    color: '#64748B',
    defaultDescription: 'Njoftimet push u çaktivizuan',
  },
  [ACTION_TYPES.USER_ROLE_CHANGED]: {
    label: 'Roli i përdoruesit u ndryshua',
    icon: 'shield-outline',
    color: '#EF4444',
    defaultDescription: 'Roli i përdoruesit ndryshoi',
  },
  [ACTION_TYPES.ANNOUNCEMENT_CREATED]: {
    label: 'Njoftim i ri',
    icon: 'megaphone-outline',
    color: '#22C55E',
    defaultDescription: 'U krijua një njoftim i ri',
  },
  [ACTION_TYPES.ANNOUNCEMENT_UPDATED]: {
    label: 'Njoftim i përditësuar',
    icon: 'create-outline',
    color: '#8B5CF6',
    defaultDescription: 'Njoftimi u përditësua',
  },
  [ACTION_TYPES.ANNOUNCEMENT_DELETED]: {
    label: 'Njoftim i fshirë',
    icon: 'trash-outline',
    color: '#EF4444',
    defaultDescription: 'Njoftimi u fshi',
  },
};

// =============================================================================
// CATEGORY DISPLAY CONFIGURATIONS
// =============================================================================

export const CATEGORY_DISPLAY = {
  [ACTION_CATEGORIES.AUTH]: {
    label: 'Autentifikim',
    icon: 'key-outline',
    color: '#22C55E',
  },
  [ACTION_CATEGORIES.REQUEST]: {
    label: 'Kërkesa',
    icon: 'document-text-outline',
    color: '#3B82F6',
  },
  [ACTION_CATEGORIES.PROFILE]: {
    label: 'Profili',
    icon: 'person-outline',
    color: '#8B5CF6',
  },
  [ACTION_CATEGORIES.FEEDBACK]: {
    label: 'Feedback',
    icon: 'chatbubble-ellipses-outline',
    color: '#EF4444',
  },
  [ACTION_CATEGORIES.REPORT]: {
    label: 'Raporte',
    icon: 'warning-outline',
    color: '#F59E0B',
  },
  [ACTION_CATEGORIES.DOCUMENT]: {
    label: 'Dokumente',
    icon: 'folder-outline',
    color: '#64748B',
  },
  [ACTION_CATEGORIES.SETTINGS]: {
    label: 'Cilësimet',
    icon: 'settings-outline',
    color: '#8B5CF6',
  },
  [ACTION_CATEGORIES.ADMIN]: {
    label: 'Admin',
    icon: 'shield-outline',
    color: '#0F172A',
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get action display configuration
 * @param {string} actionType - The action type
 * @returns {object} Display configuration with label, icon, color, and description
 */
export const getActionDisplay = (actionType) => {
  const config = ACTION_DISPLAY[actionType];
  return config
    ? {
      label: config.label,
      icon: config.icon,
      color: config.color,
      description: config.defaultDescription,
    }
    : {
      label: actionType,
      icon: 'ellipse-outline',
      color: '#64748B',
      description: actionType,
    };
};

/**
 * Get category for an action type
 * @param {string} actionType - The action type
 * @returns {string} The category
 */
export const getActionCategory = (actionType) => {
  return ACTION_CATEGORY_MAP[actionType] || ACTION_CATEGORIES.SETTINGS;
};

/**
 * Get category display configuration
 * @param {string} category - The category
 * @returns {object} Display configuration with label, icon, and color
 */
export const getCategoryDisplay = (category) => {
  return CATEGORY_DISPLAY[category] || {
    label: category,
    icon: 'ellipse-outline',
    color: '#64748B',
  };
};

/**
 * Format settings changes into readable description
 * @param {object} changes - Object containing setting changes
 * @returns {string} Human-readable description of changes
 */
export const formatSettingsChanges = (changes) => {
  if (!changes || typeof changes !== 'object') {
    return 'Cilësimet u përditësuan';
  }

  const descriptions = [];

  // Email notifications
  if ('email_notifications' in changes) {
    descriptions.push(
      changes.email_notifications
        ? 'Njoftimet me email u aktivizuan'
        : 'Njoftimet me email u çaktivizuan'
    );
  }

  // Push notifications
  if ('push_notifications' in changes) {
    descriptions.push(
      changes.push_notifications
        ? 'Njoftimet push u aktivizuan'
        : 'Njoftimet push u çaktivizuan'
    );
  }

  // Language
  if ('language' in changes) {
    const languageNames = {
      sq: 'Shqip',
      en: 'Anglisht',
      sr: 'Serbisht',
    };
    descriptions.push(
      `Gjuha u ndryshua në ${languageNames[changes.language] || changes.language}`
    );
  }

  // Theme
  if ('theme' in changes) {
    const themeNames = {
      light: 'E çelët',
      dark: 'E errët',
      auto: 'Automatike',
    };
    descriptions.push(
      `Tema u ndryshua në ${themeNames[changes.theme] || changes.theme}`
    );
  }

  return descriptions.length > 0
    ? descriptions.join(', ')
    : 'Cilësimet u përditësuan';
};

/**
 * Get specific action type based on setting change
 * @param {object} changes - Object containing setting changes
 * @returns {string} Specific action type
 */
export const getSpecificSettingsAction = (changes) => {
  if (!changes || typeof changes !== 'object') {
    return ACTION_TYPES.SETTINGS_UPDATED;
  }

  // Return specific action type for single notification changes
  if (Object.keys(changes).length === 1) {
    if ('email_notifications' in changes) {
      return changes.email_notifications
        ? ACTION_TYPES.EMAIL_NOTIFICATIONS_ENABLED
        : ACTION_TYPES.EMAIL_NOTIFICATIONS_DISABLED;
    }
    if ('push_notifications' in changes) {
      return changes.push_notifications
        ? ACTION_TYPES.PUSH_NOTIFICATIONS_ENABLED
        : ACTION_TYPES.PUSH_NOTIFICATIONS_DISABLED;
    }
  }

  // For multiple changes or other settings, use generic action
  return ACTION_TYPES.SETTINGS_UPDATED;
};

export default {
  ACTION_TYPES,
  ACTION_CATEGORIES,
  ACTION_CATEGORY_MAP,
  ACTION_DISPLAY,
  CATEGORY_DISPLAY,
  getActionDisplay,
  getActionCategory,
  getCategoryDisplay,
  formatSettingsChanges,
  getSpecificSettingsAction,
};