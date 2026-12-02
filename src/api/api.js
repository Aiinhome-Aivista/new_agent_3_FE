import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://187.127.163.17:3011/api',
});

// Request interceptor to inject the JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 Unauthorized errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized (and not from the login endpoint itself), clear local storage and force reload to login
      if (!error.config.url.includes('/auth/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginUser = (data) => api.post('/auth/login', data);


// Stakeholders
export const getStakeholders = (role) => api.get(role ? `/stakeholders/?role=${encodeURIComponent(role)}` : '/stakeholders/');
export const getStakeholder = (id) => api.get(`/stakeholders/${id}`);
export const createStakeholder = (data) => api.post('/stakeholders/', data);
export const updateStakeholder = (id, data) => api.put(`/stakeholders/${id}`, data);
export const deleteStakeholder = (id) => api.delete(`/stakeholders/${id}`);
export const uploadStakeholdersExcel = (formData) => api.post('/stakeholders/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const downloadStakeholdersTemplate = () => api.get('/stakeholders/template', { responseType: 'blob' });


// Plans
export const generatePlan = (data) => api.post('/plans/generate', data);
export const generateTentativePlan = (data) => api.post('/plans/generate-tentative', data);
export const downloadTentativeDoc = (data) => api.post('/plans/download-tentative-doc', data, { responseType: 'blob' });
export const extractPlanInfoFromDoc = (formData) => api.post('/plans/extract-from-doc', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getPlans = (params) => {
  const qs = params ? new URLSearchParams(params).toString() : '';
  return api.get(qs ? `/plans/?${qs}` : '/plans/');
};
export const getProjects = () => api.get('/projects/');
export const getPlan = (id) => api.get(`/plans/${id}`);
export const approvePlan = (id) => api.put(`/plans/${id}/approve`);
export const closePlan = (id) => api.put(`/plans/${id}/close`);
export const linkPlanToProject = (planId, projectId) => api.put(`/plans/${planId}/link-project`, { project_id: projectId });
export const editPlan = (id, data) => api.put(`/plans/${id}/edit`, data);
export const getPlanTopicOptions = (planId) => api.get(`/plans/${planId}/topics`);
export const resyncPlanTopics = (planId) => api.post(`/plans/${planId}/topics/resync`);
export const assignPlanManager = (planId, stakeholderId) => api.put(`/plans/${planId}/assign-manager`, { stakeholder_id: stakeholderId });
export const addPlanTopic = (planId, data) => api.post(`/plans/${planId}/topics`, data);
export const updatePlanTopic = (topicId, data) => api.put(`/plans/topics/${topicId}`, data);
export const deletePlanTopic = (topicId) => api.delete(`/plans/topics/${topicId}`);


// Schedule
export const createMeeting = (data) => api.post('/schedule/meetings', data);
export const bulkScheduleMeetings = (formData) => api.post('/schedule/bulk-upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getMeetings = (planId) => {
  const url = planId ? `/schedule/meetings?plan_id=${planId}` : '/schedule/meetings';
  return api.get(url);
};
export const updateMeetingStatus = (id, status) => api.put(`/schedule/meetings/${id}/status`, { status });
export const notifyMeeting = (id, data = {}) => api.post(`/schedule/meetings/${id}/notify`, data);
export const notifyRequirements = (data) => api.post(`/schedule/notify-requirements`, data);
export const getResourceMappings = (planId) => api.get(`/schedule/resource-mappings?plan_id=${planId}`);
export const rescheduleMeeting = (id, data) => api.put(`/schedule/meetings/${id}/reschedule`, data);
export const getMeetingFeedback = (id) => api.get(`/schedule/meetings/${id}/feedback`);
export const submitMeetingFeedback = (id, data) => api.post(`/schedule/meetings/${id}/feedback`, data);
export const getMeetingBotStatus = (id) => api.get(`/schedule/meetings/${id}/bot-status`);
export const getMeetingIntelligence = (id) => api.get(`/schedule/meetings/${id}/intelligence`);
export const downloadMeetingReport = (id) => api.get(`/schedule/meetings/${id}/report`, { responseType: 'blob' });
export const botJoinNow = (id) => api.post(`/schedule/meetings/${id}/bot-join-now`);

// Tracking
export const markAttendance = (data) => api.post('/tracking/attendance', data);
export const getAttendance = (meetingId) => api.get(`/tracking/attendance/${meetingId}`);
export const updateCompletion = (data) => api.post('/tracking/completion', data);
export const getPlanSummary = (planId) => api.get(`/tracking/plan/${planId}/summary`);
export const getPlanTopics = (planId) => api.get(`/tracking/plan/${planId}/topics`);

// Risks
export const detectRisks = (planId) => api.post('/risks/detect', { plan_id: planId });
export const getRisks = (planId) => {
  const url = planId ? `/risks/?plan_id=${planId}` : '/risks/';
  return api.get(url);
};
export const escalateRisk = (id, assigned_to, initial_note) => api.put(`/risks/${id}/escalate`, { assigned_to, initial_note });
export const getAssignedRisks = () => api.get('/risks/assigned');
export const addRiskComment = (id, comment) => api.post(`/risks/${id}/comments`, { comment });
export const updateRiskStatus = (id, status) => api.put(`/risks/${id}/status`, { status });
export const downloadRisksDoc = (planId) => api.get(`/risks/export-doc?plan_id=${planId}`, { responseType: 'blob' });
export const getRiskSuggestions = (id, forceRefresh = false) => api.post(`/risks/${id}/suggestions`, { force_refresh: forceRefresh });

// Assessments
export const generateQuestions = (planId, assessmentType = 'final', dayLabel = null, stakeholderId = null) =>
  api.post('/assessments/generate-questions', { plan_id: planId, assessment_type: assessmentType, day_label: dayLabel, stakeholder_id: stakeholderId });
export const submitAnswer = (data) => api.post('/assessments/submit', data);
export const getResults = (planId, stakeholderId, limit) => {
  const params = new URLSearchParams();
  if (stakeholderId) params.append('stakeholder_id', stakeholderId);
  if (limit) params.append('limit', limit);
  const query = params.toString() ? `?${params.toString()}` : '';
  return api.get(`/assessments/plan/${planId}/results${query}`);
}
export const getPlanAssessmentSettings = (planId) => api.get(`/assessments/plan/${planId}/settings`);
export const updatePlanAssessmentSettings = (planId, data) => api.put(`/assessments/plan/${planId}/settings`, data);
export const sendFinalAssessmentReminder = (planId) => api.post(`/assessments/plan/${planId}/notify-reminder`);

// Holidays
export const uploadHolidayList = (formData) => api.post('/holidays/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const insertHolidays = (data) => api.post('/holidays/insert', data);
export const getHolidays = () => api.get('/holidays/');
export const updateHoliday = (id, data) => api.put(`/holidays/${id}`, data);
export const deleteHoliday = (id) => api.delete(`/holidays/${id}`);
export const completeAssessment = (data) => api.post('/assessments/complete', data);
export const getAttemptDetails = (asid) => api.get(`/assessments/attempt/${asid}/details`);

// Reports
export const generateWeeklyReport = (planId) => api.post('/reports/weekly', { plan_id: planId });
export const generateFinalReport = (planId) => api.post('/reports/final', { plan_id: planId });
export const getReports = () => api.get('/reports/');
export const viewReport = (id) => api.get(`/reports/view/${id}`);
export const updateReportStatus = (id, status) => api.put(`/reports/${id}/status`, { status });

// Chatbot
export const askChatbot = (sessionId, question, userId, contextId, planId = null) =>
  api.post('/chat/ask', { session_id: sessionId, question, user_id: userId, context_id: contextId, ...(planId ? { plan_id: planId } : {}) });
export const getChatHistory = (userId, contextId) => api.get(`/chat/history?user_id=${encodeURIComponent(userId)}&context_id=${encodeURIComponent(contextId)}`);

// Knowledge Base
export const uploadKnowledgeDocument = (formData) => api.post('/knowledge/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getKnowledgeDocuments = (planId) => api.get(`/knowledge/plan/${planId}`);
export const uploadSudDocument = (formData) => api.post('/sud/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getSudDocuments = (planId) => api.get(`/sud/plan/${planId}`);
export const extractVideoTranscript = (data) => api.post('/knowledge/extract-transcript', data);
export const uploadTranscript = (data) => api.post('/knowledge/upload-transcript', data);

// Guardrails
export const getGuardrailLogs = () => api.get('/guardrails/');

// Orchestrator / Full Workflow
export const runFullWorkflow = (data) => api.post('/plans/workflow', data);

// Leadership
export const getLeadershipCompletionSummary = () => api.get('/leadership/completion-summary');
export const getLeadershipTrackingSummary = () => api.get('/leadership/tracking-summary');
export const getLeadershipRiskSummary = () => api.get('/leadership/risk-summary');
export const getLeadershipGiverSummary = () => api.get('/leadership/giver-summary');

export const askChatbot2 = (
  sessionId,
  question,
  userId,
  contextId,
  planId = null,
  conversationMode = 'auto',
  scopeName = null
) =>
  api.post('/chatbot3/ask', {
    session_id: sessionId,
    question,
    user_id: userId,
    context_id: contextId,
    conversation_mode: conversationMode,
    ...(scopeName ? { scope_name: scopeName } : {}),
    ...(planId ? { plan_id: planId } : {})
  });

export const getChatHistory2 = (userId, contextId) =>
  api.get(`/chatbot2/history?user_id=${encodeURIComponent(userId)}&context_id=${encodeURIComponent(contextId)}`);

// Jira Integration
export const connectJiraAccount = (data) => api.post('/jira/connect', data);
export const getJiraProjects = (data) => api.post('/jira/projects', data);
export const getJiraTickets = (data) => api.post('/jira/tickets', data);
export const importJiraTicketsToSchedule = (data) => api.post('/jira/import-schedule', data);

export default api;
