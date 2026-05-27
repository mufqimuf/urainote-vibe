/**
 * @file useSchedule.ts
 * @description Hook to manage schedules, tasks cascade recalculation, and persistent storage of sessions.
 * @module hooks/useSchedule
 */

import { useState, useEffect } from 'react';
import { Task, UraiSession } from '../lib/types';
import { recalculateCascade, formatTime } from '../lib/utils';

export function useSchedule() {
  const [activeSession, setActiveSession] = useState<UraiSession | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [startTime, setStartTime] = useState<string>('08:00');
  const [sessionsHistory, setSessionsHistory] = useState<UraiSession[]>([]);

  // On mount, load sessions and active daily state from localStorage
  useEffect(() => {
    try {
      const historyJson = localStorage.getItem('urainote_sessions');
      const activeJson = localStorage.getItem('urainote_active_session');
      const savedStartTime = localStorage.getItem('urainote_start_time') || '08:00';

      setStartTime(savedStartTime);

      if (historyJson) {
        setSessionsHistory(JSON.parse(historyJson));
      }

      if (activeJson) {
        const parsedActive = JSON.parse(activeJson) as UraiSession;
        setActiveSession(parsedActive);
        if (parsedActive.tasks) {
          setTasks(parsedActive.tasks);
        }
      }
    } catch (e) {
      console.error('Failed to load session details to local storage client.', e);
    }
  }, []);

  /**
   * Save the current active session state into persistent lists.
   */
  const saveSessionState = (updatedSession: UraiSession, updatedTasks: Task[]) => {
    setActiveSession(updatedSession);
    setTasks(updatedTasks);
    localStorage.setItem('urainote_active_session', JSON.stringify({
      ...updatedSession,
      tasks: updatedTasks
    }));
  };

  /**
   * Initialize a new session loaded from AI.
   * If today's active session already exists, we edit/update its details and merge the new tasks
   * while preserving the completed status of any tasks with similar/matching names.
   * @param rawTasks - Parsed tasks returned from AI
   * @param baseStartTime - User selected baseline schedule start time
   * @param inputDump - Raw brain dump text for memory recall
   * @param forceNewSession - Explicitly bypass today's active session and start a fresh stage
   */
  const createNewUISession = (rawTasks: Task[], baseStartTime: string, inputDump: string, forceNewSession: boolean = false) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    const isTodaySession = !forceNewSession && activeSession && activeSession.session_date === todayStr;

    // Calculate dynamic stage numbering for today's sessions
    const todaySessionsInHistory = sessionsHistory.filter(s => s.session_date === todayStr).length;
    // Account for active session that hasn't been committed to history yet if we are forcing a new one
    const totalTodaySessions = todaySessionsInHistory + (activeSession && activeSession.session_date === todayStr && forceNewSession ? 1 : 0);
    
    const sessionSuffix = totalTodaySessions > 0 ? ` (Sesi ${totalTodaySessions + 1})` : '';
    const defaultTitle = `Uraian Tugas${sessionSuffix} - ${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}`;
    
    const initialTasks: Task[] = rawTasks.map((t, idx) => {
      // Smart merger: search for an exact/similar name match in existing tasks to preserve progress
      let wasCompleted = false;
      let existingId = `task-${Date.now()}-${idx}`;

      if (isTodaySession && tasks.length > 0) {
        const match = tasks.find(
          oldT => oldT.name.trim().toLowerCase() === t.name.trim().toLowerCase()
        );
        if (match) {
          wasCompleted = match.is_completed;
          existingId = match.id;
        }
      }

      return {
        ...t,
        id: existingId,
        session_id: activeSession?.id || 'active',
        order_index: idx,
        is_completed: wasCompleted
      };
    });

    const calculatedTasks = recalculateCascade(initialTasks, baseStartTime);

    const updatedSession: UraiSession = isTodaySession ? {
      ...activeSession!,
      brain_dump_text: inputDump,
    } : {
      id: `session-${Date.now()}`,
      title: defaultTitle,
      brain_dump_text: inputDump,
      session_date: todayStr,
      created_at: new Date().toISOString()
    };

    setStartTime(baseStartTime);
    localStorage.setItem('urainote_start_time', baseStartTime);
    saveSessionState(updatedSession, calculatedTasks);
  };

  /**
   * Update task name or duration. Durations trigger immediate cascade update for all subsequent tasks.
   */
  const updateTaskDetails = (taskId: string, updates: Partial<Task>) => {
    let list = [...tasks];
    const index = list.findIndex(t => t.id === taskId);
    if (index === -1) return;

    list[index] = { ...list[index], ...updates };

    // If duration was updated, cascade recalculate everything
    if ('duration_minutes' in updates) {
      list = recalculateCascade(list, startTime);
    }

    if (activeSession) {
      saveSessionState(activeSession, list);
    }
  };

  /**
   * Reorder items ▲ or ▼. Recalculates times immediately.
   */
  const reorderTask = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === tasks.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const list = [...tasks];
    
    // Swap elements
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    // Correct indexes & recalculate cascade
    const reorderedList = list.map((item, idx) => ({
      ...item,
      order_index: idx
    }));

    const finalTasks = recalculateCascade(reorderedList, startTime);
    if (activeSession) {
      saveSessionState(activeSession, finalTasks);
    }
  };

  /**
   * Delete specific task.
   */
  const deleteTask = (taskId: string) => {
    const filtered = tasks.filter(t => t.id !== taskId);
    const updated = filtered.map((item, idx) => ({
      ...item,
      order_index: idx
    }));

    const finalTasks = recalculateCascade(updated, startTime);
    if (activeSession) {
      saveSessionState(activeSession, finalTasks);
    }
  };

  /**
   * Add a new task manually to the bottom of the current list.
   */
  const addNewTaskManually = (name: string, duration: number, category: string = 'lainnya') => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      session_id: activeSession?.id || 'active',
      name: name || 'Tugas Baru',
      duration_minutes: duration || 30,
      start_time: '',
      end_time: '',
      category: category as any,
      is_rest: category === 'istirahat',
      order_index: tasks.length,
      is_completed: false
    };

    const combined = [...tasks, newTask];
    const finalTasks = recalculateCascade(combined, startTime);
    if (activeSession) {
      saveSessionState(activeSession, finalTasks);
    } else {
      // Create empty mock session to hold this
      const mockSession: UraiSession = {
        id: `session-man-${Date.now()}`,
        title: 'Manually Created Session',
        brain_dump_text: 'Tugas yang ditambahkan secara manual',
        session_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      };
      saveSessionState(mockSession, finalTasks);
    }
  };

  /**
   * Toggle completed state.
   */
  const toggleTaskCompleted = (taskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, is_completed: !t.is_completed };
      }
      return t;
    });

    if (activeSession) {
      saveSessionState(activeSession, updated);
    }
  };

  /**
   * Commit active session to permanent history array and clear text field.
   */
  const commitSessionToHistory = (customTitle?: string) => {
    if (!activeSession) return;

    const committedSession: UraiSession = {
      ...activeSession,
      title: customTitle || activeSession.title,
      tasks: [...tasks]
    };

    const newHistory = [committedSession, ...sessionsHistory.filter(s => s.id !== committedSession.id)];
    setSessionsHistory(newHistory);
    localStorage.setItem('urainote_sessions', JSON.stringify(newHistory));
    
    // Also save as active
    saveSessionState(committedSession, tasks);
  };

  /**
   * Load previous session from history into current active working view.
   */
  const loadSessionFromHistory = (session: UraiSession) => {
    if (session.tasks) {
      setStartTime(session.tasks[0]?.start_time || '08:00');
      saveSessionState(session, session.tasks);
    }
  };

  /**
   * Completely clear/reset current session.
   */
  const resetWorkingSession = () => {
    setActiveSession(null);
    setTasks([]);
    localStorage.removeItem('urainote_active_session');
    localStorage.removeItem('urainote_draft_text');
  };

  return {
    activeSession,
    tasks,
    startTime,
    setStartTime,
    sessionsHistory,
    createNewUISession,
    updateTaskDetails,
    reorderTask,
    deleteTask,
    addNewTaskManually,
    toggleTaskCompleted,
    commitSessionToHistory,
    loadSessionFromHistory,
    resetWorkingSession,
    setSessionsHistory
  };
}
