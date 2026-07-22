/**
 * Mock API Utility
 * Simulates a backend server with localStorage persistence and artificial network delay.
 * Perfect for demonstrating asynchronous workflows (loading states, success/error feedback)
 * in accordance with CO3 - Apply (Bloom's Taxonomy Level 3).
 */

const STORAGE_KEY = 'draft_management_system_drafts';

// Pre-seeded initial data for first-time use
const INITIAL_DRAFTS = [
  {
    id: '1',
    title: 'An Introduction to React Server Components',
    body: 'React Server Components (RSC) represent a major shift in how we think about building React applications. By allowing components to render on the server, we can drastically reduce the bundle size sent to the client, leading to faster load times and improved performance.',
    category: 'Technology',
    tags: ['React', 'WebDev', 'Frontend'],
    status: 'Draft',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString()       // 4 hours ago
  },
  {
    id: '2',
    title: 'Top 5 CSS Features to Watch in 2026',
    body: 'As we progress into 2026, CSS continues to evolve at a breakneck speed. From native container queries and subgrid to the new nesting syntax and scroll-driven animations, here are five cutting-edge features you should start using in your projects today.',
    category: 'Design',
    tags: ['CSS', 'WebDev', 'DesignUI'],
    status: 'In Review',
    createdAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString()  // 1 day ago
  },
  {
    id: '3',
    title: 'A Guide to State Management: When to Use Reducer vs State',
    body: 'For simple component state, useState is usually more than enough. However, when state logic gets complex, with multiple sub-values or when the next state depends on the previous one, useReducer is a much better choice. In this post, we will explore practical examples of both approaches.',
    category: 'Education',
    tags: ['React', 'JavaScript', 'StateManagement'],
    status: 'Draft',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),      // 2 hours ago
    updatedAt: new Date(Date.now() - 3600000 * 0.5).toISOString()    // 30 mins ago
  }
];

// Helper to get drafts from localStorage
function getRawDrafts() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DRAFTS));
    return INITIAL_DRAFTS;
  }
  return JSON.parse(data);
}

// Helper to save drafts to localStorage
function saveRawDrafts(drafts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}

// Simulated Delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // Configurable options
  latency: 800, // milliseconds
  shouldFail: false, // flag to simulate network/server error

  /**
   * Helper to check and simulate failure if enabled
   */
  async checkFailure() {
    await delay(this.latency);
    if (this.shouldFail) {
      throw new Error('500 Internal Server Error: Mock Database Connection Failed!');
    }
  },

  /**
   * GET all drafts
   */
  async getDrafts() {
    await this.checkFailure();
    return getRawDrafts();
  },

  /**
   * GET single draft
   */
  async getDraftById(id) {
    await this.checkFailure();
    const drafts = getRawDrafts();
    const draft = drafts.find(d => d.id === id);
    if (!draft) {
      throw new Error(`404 Not Found: Draft with ID "${id}" does not exist.`);
    }
    return draft;
  },

  /**
   * CREATE a new draft
   */
  async createDraft(draftData) {
    await this.checkFailure();
    
    if (!draftData.title || !draftData.title.trim()) {
      throw new Error('400 Bad Request: Draft Title is required.');
    }

    const drafts = getRawDrafts();
    const newDraft = {
      id: Math.random().toString(36).substr(2, 9),
      title: draftData.title,
      body: draftData.body || '',
      category: draftData.category || 'Uncategorized',
      tags: Array.isArray(draftData.tags) ? draftData.tags : [],
      status: draftData.status || 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    drafts.unshift(newDraft); // Add to the top of the list
    saveRawDrafts(drafts);
    return newDraft;
  },

  /**
   * UPDATE an existing draft
   */
  async updateDraft(id, draftData) {
    await this.checkFailure();

    if (!draftData.title || !draftData.title.trim()) {
      throw new Error('400 Bad Request: Draft Title is required.');
    }

    const drafts = getRawDrafts();
    const index = drafts.findIndex(d => d.id === id);
    
    if (index === -1) {
      throw new Error(`404 Not Found: Cannot update draft. ID "${id}" not found.`);
    }

    const updatedDraft = {
      ...drafts[index],
      ...draftData,
      updatedAt: new Date().toISOString() // Always update modification time
    };

    drafts[index] = updatedDraft;
    saveRawDrafts(drafts);
    return updatedDraft;
  },

  /**
   * DELETE a draft
   */
  async deleteDraft(id) {
    await this.checkFailure();
    
    const drafts = getRawDrafts();
    const index = drafts.findIndex(d => d.id === id);
    
    if (index === -1) {
      throw new Error(`404 Not Found: Cannot delete draft. ID "${id}" not found.`);
    }

    const deletedDraft = drafts[index];
    const filteredDrafts = drafts.filter(d => d.id !== id);
    saveRawDrafts(filteredDrafts);
    return deletedDraft;
  },

  /**
   * Reset database back to default initial records
   */
  async resetDatabase() {
    await delay(500);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DRAFTS));
    return INITIAL_DRAFTS;
  }
};
