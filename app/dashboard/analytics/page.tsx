'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { BarChart3, TrendingUp, Clock, CheckSquare } from 'lucide-react';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    completedProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    totalHours: 0,
    avgTaskCompletionTime: 0,
  });

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  async function loadAnalytics() {
    try {
      const { data: projects } = await supabase
        .from('projects')
        .select('id, status')
        .eq('owner_id', user!.id);

      const projectIds = (projects || []).map(p => p.id);

      const { data: tasks } = await supabase
        .from('tasks')
        .select('id, status, created_at, completed_at')
        .in('project_id', projectIds);

      const { data: timeEntries } = await supabase
        .from('time_entries')
        .select('hours')
        .eq('user_id', user!.id);

      const completedTasks = (tasks || []).filter(t => t.status === 'completed');
      const avgTime = completedTasks.length > 0
        ? completedTasks.reduce((sum, task) => {
            if (task.completed_at) {
              const created = new Date(task.created_at).getTime();
              const completed = new Date(task.completed_at).getTime();
              return sum + (completed - created) / (1000 * 60 * 60 * 24); // days
            }
            return sum;
          }, 0) / completedTasks.length
        : 0;

      setStats({
        totalProjects: projects?.length || 0,
        completedProjects: projects?.filter(p => p.status === 'completed').length || 0,
        totalTasks: tasks?.length || 0,
        completedTasks: completedTasks.length,
        totalHours: (timeEntries || []).reduce((sum, e) => sum + e.hours, 0),
        avgTaskCompletionTime: Math.round(avgTime * 10) / 10,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  const projectCompletionRate = stats.totalProjects > 0
    ? Math.round((stats.completedProjects / stats.totalProjects) * 100)
    : 0;

  const taskCompletionRate = stats.totalTasks > 0
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0;

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Analytics</h1>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-indigo-600" />
                </div>
                <span className="text-2xl font-bold text-indigo-600">
                  {projectCompletionRate}%
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Project Completion</h3>
              <p className="text-xs text-gray-500 mt-1">
                {stats.completedProjects} of {stats.totalProjects} projects
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckSquare className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {taskCompletionRate}%
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Task Completion</h3>
              <p className="text-xs text-gray-500 mt-1">
                {stats.completedTasks} of {stats.totalTasks} tasks
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <span className="text-2xl font-bold text-purple-600">
                  {Math.round(stats.totalHours)}h
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Total Hours Tracked</h3>
              <p className="text-xs text-gray-500 mt-1">All time</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-2xl font-bold text-blue-600">
                  {stats.avgTaskCompletionTime}d
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Avg Task Time</h3>
              <p className="text-xs text-gray-500 mt-1">Days to complete</p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Project Overview</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Completed</span>
                    <span className="text-sm font-medium text-gray-900">
                      {stats.completedProjects}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-500 h-3 rounded-full"
                      style={{ width: `${projectCompletionRate}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">In Progress</span>
                    <span className="text-sm font-medium text-gray-900">
                      {stats.totalProjects - stats.completedProjects}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-500 h-3 rounded-full"
                      style={{ width: `${100 - projectCompletionRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Task Overview</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Completed</span>
                    <span className="text-sm font-medium text-gray-900">
                      {stats.completedTasks}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-500 h-3 rounded-full"
                      style={{ width: `${taskCompletionRate}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">In Progress</span>
                    <span className="text-sm font-medium text-gray-900">
                      {stats.totalTasks - stats.completedTasks}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-500 h-3 rounded-full"
                      style={{ width: `${100 - taskCompletionRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Summary */}
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Performance Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Productivity Score</p>
                <p className="text-3xl font-bold text-gray-900">
                  {Math.round((taskCompletionRate + projectCompletionRate) / 2)}%
                </p>
                <p className="text-xs text-gray-500 mt-1">Based on completion rates</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Projects</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalProjects - stats.completedProjects}
                </p>
                <p className="text-xs text-gray-500 mt-1">Currently in progress</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Tasks</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalTasks - stats.completedTasks}
                </p>
                <p className="text-xs text-gray-500 mt-1">Tasks to complete</p>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
