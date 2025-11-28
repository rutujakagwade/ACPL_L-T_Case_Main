/**
 * Offline Queue Utility
 * Manages offline expense submissions and syncs when online
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { expenseAPI, uploadAPI } from '../services/api';

const QUEUE_KEY = '@fieldx_offline_queue';

/**
 * Get offline queue
 * @returns {Promise<Array>} Queue items
 */
export const getQueue = async () => {
  try {
    const queueJson = await AsyncStorage.getItem(QUEUE_KEY);
    return queueJson ? JSON.parse(queueJson) : [];
  } catch (error) {
    console.error('Error getting offline queue:', error);
    return [];
  }
};

/**
 * Add item to offline queue
 * @param {Object} item - Queue item
 * @returns {Promise<void>}
 */
export const addToQueue = async (item) => {
  try {
    const queue = await getQueue();
    const newItem = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      status: 'pending',
      ...item,
    };
    queue.push(newItem);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    console.log('Added to offline queue:', newItem.id);
  } catch (error) {
    console.error('Error adding to offline queue:', error);
    throw error;
  }
};

/**
 * Remove item from queue
 * @param {string} id - Item ID
 * @returns {Promise<void>}
 */
export const removeFromQueue = async (id) => {
  try {
    const queue = await getQueue();
    const newQueue = queue.filter((item) => item.id !== id);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(newQueue));
    console.log('Removed from offline queue:', id);
  } catch (error) {
    console.error('Error removing from offline queue:', error);
  }
};

/**
 * Update queue item status
 * @param {string} id - Item ID
 * @param {string} status - New status
 * @param {string} error - Error message (optional)
 * @returns {Promise<void>}
 */
export const updateQueueItemStatus = async (id, status, error = null) => {
  try {
    const queue = await getQueue();
    const itemIndex = queue.findIndex((item) => item.id === id);
    if (itemIndex !== -1) {
      queue[itemIndex].status = status;
      if (error) {
        queue[itemIndex].error = error;
      }
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    }
  } catch (error) {
    console.error('Error updating queue item status:', error);
  }
};

/**
 * Clear completed items from queue
 * @returns {Promise<void>}
 */
export const clearCompletedItems = async () => {
  try {
    const queue = await getQueue();
    const newQueue = queue.filter((item) => item.status !== 'completed');
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(newQueue));
    console.log('Cleared completed items from queue');
  } catch (error) {
    console.error('Error clearing completed items:', error);
  }
};

/**
 * Process offline queue
 * Uploads pending expenses when online
 * @returns {Promise<Object>} Result with success and failure counts
 */
export const processQueue = async () => {
  try {
    // Check network status
    const netInfo = await NetInfo.fetch();
    if (!netInfo.isConnected) {
      console.log('No internet connection, skipping queue processing');
      return { success: 0, failed: 0, skipped: 0 };
    }

    const queue = await getQueue();
    const pendingItems = queue.filter((item) => item.status === 'pending');

    if (pendingItems.length === 0) {
      console.log('No pending items in queue');
      return { success: 0, failed: 0, skipped: 0 };
    }

    console.log(`Processing ${pendingItems.length} pending items...`);

    let successCount = 0;
    let failedCount = 0;

    for (const item of pendingItems) {
      try {
        await updateQueueItemStatus(item.id, 'processing');

        // Upload files first
        const uploadedUrls = [];
        if (item.files && item.files.length > 0) {
          for (const file of item.files) {
            try {
              const uploadResponse = await uploadAPI.uploadFile(file);
              uploadedUrls.push(uploadResponse.data.url);
            } catch (uploadError) {
              console.error('Error uploading file:', uploadError);
              // Continue with other files
            }
          }
        }

        // Create expense
        const expenseData = {
          ...item.data,
          proofUrls: uploadedUrls,
        };

        await expenseAPI.create(expenseData);

        // Mark as completed
        await updateQueueItemStatus(item.id, 'completed');
        successCount++;

        console.log(`Successfully processed queue item: ${item.id}`);
      } catch (error) {
        console.error(`Error processing queue item ${item.id}:`, error);
        await updateQueueItemStatus(item.id, 'failed', error.message);
        failedCount++;
      }
    }

    // Clear completed items
    await clearCompletedItems();

    console.log(`Queue processing complete: ${successCount} success, ${failedCount} failed`);

    return { success: successCount, failed: failedCount, skipped: 0 };
  } catch (error) {
    console.error('Error processing offline queue:', error);
    return { success: 0, failed: 0, skipped: 0 };
  }
};

/**
 * Check network status and process queue if online
 * @returns {Promise<boolean>} True if online
 */
export const checkAndProcessQueue = async () => {
  try {
    const netInfo = await NetInfo.fetch();
    if (netInfo.isConnected) {
      await processQueue();
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking network and processing queue:', error);
    return false;
  }
};

export default {
  getQueue,
  addToQueue,
  removeFromQueue,
  updateQueueItemStatus,
  clearCompletedItems,
  processQueue,
  checkAndProcessQueue,
};

