/**
 * @file utils.ts
 * @description Helper functions for time parsing, formatting, classes merging, and cascade schedule calculation.
 * @module lib/utils
 */

import { Task } from './types';

/**
 * Parses time string (e.g. "08:30") into minutes from midnight.
 * @param timeStr - Time in format "HH:MM"
 * @returns Number of minutes
 */
export function parseTime(timeStr: string): number {
  if (!timeStr || !timeStr.includes(':')) {
    return 480; // Default lock: 08:00
  }
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (isNaN(hours) ? 8 : hours) * 60 + (isNaN(minutes) ? 0 : minutes);
}

/**
 * Formats minutes from midnight into time string (e.g. "08:30").
 * @param totalMinutes - Minutes from midnight
 * @returns Time string in format "HH:MM"
 */
export function formatTime(totalMinutes: number): string {
  // Clamp within a 24h cycle
  const positiveMinutes = (totalMinutes % 1440 + 1440) % 1440;
  const hours = Math.floor(positiveMinutes / 60);
  const minutes = positiveMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Recalculates start and end times for all tasks in sequence, starting from a given base time.
 * When any task's duration or position changes, this cascade logic updates all subsequent items.
 * @param tasks - Array of active tasks
 * @param startTime - The starting time string (e.g. "09:00" or similar)
 * @returns Array of tasks with updated start_time and end_time properties
 */
export function recalculateCascade(tasks: Task[], startTime: string): Task[] {
  let currentTime = parseTime(startTime);
  
  return tasks.map((task) => {
    const start = formatTime(currentTime);
    currentTime += task.duration_minutes;
    const end = formatTime(currentTime);
    return {
      ...task,
      start_time: start,
      end_time: end,
    };
  });
}

/**
 * Class name merger standard helper.
 */
export function cn(...classes: (string | undefined | null | boolean | { [key: string]: boolean })[]): string {
  const result: string[] = [];
  
  for (const item of classes) {
    if (!item) continue;
    if (typeof item === 'string') {
      result.push(item);
    } else if (typeof item === 'object') {
      for (const [key, value] of Object.entries(item)) {
        if (value) result.push(key);
      }
    }
  }
  
  return result.join(' ');
}
