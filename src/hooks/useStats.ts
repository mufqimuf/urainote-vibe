/**
 * @file useStats.ts
 * @description Hook to compute task completions, active streaks, weekly analytics, and 30-days grid indicators.
 * @module hooks/useStats
 */

import { useMemo } from 'react';
import { UraiSession, Task } from '../lib/types';

export function useStats(sessionsHistory: UraiSession[], activeTasks: Task[]) {
  // Compute analytics in a single memoization block for performance
  const stats = useMemo(() => {
    // 1. Current daily task parameters
    const totalToday = activeTasks.length;
    const completedToday = activeTasks.filter(t => t.is_completed).length;
    const remainingToday = totalToday - completedToday;
    const progressToday = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

    // 2. Active consecutive streak calculation based on sessionsHistory dates
    let currentStreak = 0;
    const completedSessionDates = new Set(
      sessionsHistory
        .filter(s => {
          const total = s.tasks?.length || 0;
          const completed = s.tasks?.filter(t => t.is_completed).length || 0;
          return total > 0 && completed > 0;
        })
        .map(s => s.session_date)
    );

    const sortedDates = Array.from(completedSessionDates).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    if (sortedDates.length > 0) {
      // Check if streak is active starting today or yesterday
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const startWithToday = sortedDates.includes(todayStr);
      const startWithYesterday = sortedDates.includes(yesterdayStr);

      if (startWithToday || startWithYesterday) {
        let checkDate = startWithToday ? new Date() : yesterday;
        let active = true;

        while (active) {
          const dateStr = checkDate.toISOString().split('T')[0];
          if (completedSessionDates.has(dateStr)) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            active = false;
          }
        }
      }
    }

    // 3. Historical totals
    let totalAllTime = 0;
    let completedAllTime = 0;
    const monthlyCompletions: Record<string, { total: number; completed: number }> = {};

    sessionsHistory.forEach((session) => {
      const sesTotal = session.tasks?.length || 0;
      const sesCompleted = session.tasks?.filter(t => t.is_completed).length || 0;

      totalAllTime += sesTotal;
      completedAllTime += sesCompleted;

      // Group by month YYYY-MM
      if (session.session_date) {
        const monthKey = session.session_date.substring(0, 7);
        if (!monthlyCompletions[monthKey]) {
          monthlyCompletions[monthKey] = { total: 0, completed: 0 };
        }
        monthlyCompletions[monthKey].total += sesTotal;
        monthlyCompletions[monthKey].completed += sesCompleted;
      }
    });

    const averageCompletionRate = totalAllTime > 0 ? Math.round((completedAllTime / totalAllTime) * 100) : 0;

    // 4. Heatmap generator (past 30 days)
    const heatmap30days = Array.from({ length: 30 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      const dateStr = d.toISOString().split('T')[0];

      // Find if we have matching sessions for this date
      const matchedSessions = sessionsHistory.filter(s => s.session_date === dateStr);
      
      let rate = 0;
      let tasksCount = 0;
      let completedCount = 0;

      if (matchedSessions.length > 0) {
        matchedSessions.forEach(s => {
          tasksCount += s.tasks?.length || 0;
          completedCount += s.tasks?.filter(t => t.is_completed).length || 0;
        });
        if (tasksCount > 0) {
          rate = Math.round((completedCount / tasksCount) * 100);
        }
      }

      return {
        date: dateStr,
        label: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        rate,
        tasksCount,
        completedCount
      };
    });

    // 5. Category breakdown
    const categoryStats: Record<string, { total: number; completed: number }> = {
      coding: { total: 0, completed: 0 },
      belajar: { total: 0, completed: 0 },
      istirahat: { total: 0, completed: 0 },
      meeting: { total: 0, completed: 0 },
      lainnya: { total: 0, completed: 0 }
    };

    sessionsHistory.forEach(s => {
      s.tasks?.forEach((t) => {
        const cat = t.category || 'lainnya';
        if (categoryStats[cat]) {
          categoryStats[cat].total += 1;
          if (t.is_completed) {
            categoryStats[cat].completed += 1;
          }
        }
      });
    });

    // Also factor current loaded tasks in today's calculation block if not saved yet
    activeTasks.forEach((t) => {
      const cat = t.category || 'lainnya';
      if (categoryStats[cat]) {
        categoryStats[cat].total += 1;
        if (t.is_completed) {
          categoryStats[cat].completed += 1;
        }
      }
    });

    return {
      totalToday,
      completedToday,
      remainingToday,
      progressToday,
      currentStreak,
      averageCompletionRate,
      heatmap30days,
      categoryStats,
      totalSessions: sessionsHistory.length
    };
  }, [sessionsHistory, activeTasks]);

  return stats;
}
