// utils/activityLogger.js
// Activity logging utility for e-Komuna system

import { supabase } from '../lib/supabase';
import { ACTION_CATEGORY_MAP, ACTION_CATEGORIES } from '../constants/activityTypes';

/**
 * Log an activity to the activity_logs table
 *
 * @param {string} userId - The user ID performing the action
 * @param {string} actionType - The type of action (from ACTION_TYPES)
 * @param {string} description - Human-readable description of the action
 * @param {object} metadata - Additional data to store (optional)
 * @returns {Promise<{success: boolean, error?: string, data?: object}>}
 */
export const logActivity = async (userId, actionType, description = '', metadata = {}) => {
  try {
    if (!userId || !actionType) {
      console.warn('Activity log skipped: missing userId or actionType');
      return { success: false, error: 'Missing required parameters' };
    }

    // Get the category for this action type
    const actionCategory = ACTION_CATEGORY_MAP[actionType] || ACTION_CATEGORIES.SETTINGS;

    const { data, error } = await supabase
      .from('activity_logs')
      .insert({
        user_id: userId,
        action_type: actionType,
        action_category: actionCategory,
        description: description,
        metadata: metadata,
      })
      .select()
      .single();

    if (error) {
      console.error('Error logging activity:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Activity logger error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get activity logs for a specific user
 *
 * @param {string} userId - The user ID to fetch logs for
 * @param {object} options - Query options
 * @param {number} options.limit - Number of records to fetch (default: 50)
 * @param {number} options.offset - Offset for pagination (default: 0)
 * @param {string} options.actionType - Filter by specific action type
 * @param {string} options.category - Filter by category
 * @returns {Promise<{success: boolean, data?: array, error?: string}>}
 */
export const getUserActivityLogs = async (userId, options = {}) => {
  try {
    const { limit = 50, offset = 0, actionType, category } = options;

    let query = supabase
      .from('activity_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (actionType) {
      query = query.eq('action_type', actionType);
    }

    if (category) {
      query = query.eq('action_category', category);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching user activity logs:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Get user activity logs error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get all activity logs (admin only)
 *
 * @param {object} options - Query options
 * @param {number} options.limit - Number of records to fetch (default: 100)
 * @param {number} options.offset - Offset for pagination (default: 0)
 * @param {string} options.actionType - Filter by specific action type
 * @param {string} options.category - Filter by category
 * @param {string} options.userId - Filter by specific user
 * @param {string} options.startDate - Filter logs from this date
 * @param {string} options.endDate - Filter logs until this date
 * @param {string} options.searchTerm - Search in description
 * @returns {Promise<{success: boolean, data?: array, count?: number, error?: string}>}
 */
export const getAllActivityLogs = async (options = {}) => {
  try {
    const {
      limit = 100,
      offset = 0,
      actionType,
      category,
      userId,
      startDate,
      endDate,
      searchTerm,
    } = options;

    // Build the query
    let query = supabase
      .from('activity_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (actionType) {
      query = query.eq('action_type', actionType);
    }

    if (category) {
      query = query.eq('action_category', category);
    }

    if (userId) {
      query = query.eq('user_id', userId);
    }

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    if (searchTerm) {
      query = query.ilike('description', `%${searchTerm}%`);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error('Error fetching all activity logs:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data, count };
  } catch (error) {
    console.error('Get all activity logs error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get activity statistics (admin only)
 *
 * @param {object} options - Query options
 * @param {string} options.startDate - Start date for the period
 * @param {string} options.endDate - End date for the period
 * @returns {Promise<{success: boolean, data?: object, error?: string}>}
 */
export const getActivityStats = async (options = {}) => {
  try {
    const { startDate, endDate } = options;

    // Get counts by category
    let query = supabase
      .from('activity_logs')
      .select('action_category');

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching activity stats:', error);
      return { success: false, error: error.message };
    }

    // Calculate stats
    const stats = {
      total: data.length,
      byCategory: {},
    };

    data.forEach((log) => {
      const category = log.action_category;
      stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
    });

    return { success: true, data: stats };
  } catch (error) {
    console.error('Get activity stats error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete old activity logs (admin only, for maintenance)
 *
 * @param {number} daysOld - Delete logs older than this many days
 * @returns {Promise<{success: boolean, deletedCount?: number, error?: string}>}
 */
export const deleteOldActivityLogs = async (daysOld = 90) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const { data, error } = await supabase
      .from('activity_logs')
      .delete()
      .lt('created_at', cutoffDate.toISOString())
      .select('id');

    if (error) {
      console.error('Error deleting old activity logs:', error);
      return { success: false, error: error.message };
    }

    return { success: true, deletedCount: data?.length || 0 };
  } catch (error) {
    console.error('Delete old activity logs error:', error);
    return { success: false, error: error.message };
  }
};

export default {
  logActivity,
  getUserActivityLogs,
  getAllActivityLogs,
  getActivityStats,
  deleteOldActivityLogs,
};
