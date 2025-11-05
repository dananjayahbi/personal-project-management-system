'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { TimeEntry, Project, Task } from '@/lib/types';
import { Play, Square, Clock, Calendar } from 'lucide-react';

export default function TimeTrackingPage() {
  const { user } = useAuth();
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [runningEntry, setRunningEntry] = useState<TimeEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [description, setDescription] = useState('');
  const [manualHours, setManualHours] = useState('');

  useEffect(() => {
    if (user) {
      loadTimeEntries();
      loadProjects();
      checkRunningTimer();
    }
  }, [user]);

  async function loadTimeEntries() {
    try {
      const { data, error } = await supabase
        .from('time_entries')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setTimeEntries(data || []);
    } catch (error) {
      console.error('Error loading time entries:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadProjects() {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('owner_id', user!.id)
        .eq('is_archived', false)
        .order('title');

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  }

  async function loadTasksForProject(projectId: string) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', projectId)
        .order('title');

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  }

  async function checkRunningTimer() {
    try {
      const { data } = await supabase
        .from('time_entries')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_running', true)
        .maybeSingle();

      if (data) {
        setRunningEntry(data);
      }
    } catch (error) {
      console.error('Error checking running timer:', error);
    }
  }

  async function startTimer() {
    if (!selectedProject) {
      alert('Please select a project');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('time_entries')
        .insert({
          user_id: user!.id,
          project_id: selectedProject || null,
          task_id: selectedTask || null,
          description: description || null,
          hours: 0,
          is_running: true,
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      setRunningEntry(data);
      setDescription('');
    } catch (error: any) {
      console.error('Error starting timer:', error);
      alert(error.message || 'Failed to start timer');
    }
  }

  async function stopTimer() {
    if (!runningEntry) return;

    try {
      const startTime = new Date(runningEntry.started_at!);
      const endTime = new Date();
      const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);

      const { error } = await supabase
        .from('time_entries')
        .update({
          is_running: false,
          ended_at: endTime.toISOString(),
          hours: Math.round(hours * 100) / 100,
        })
        .eq('id', runningEntry.id);

      if (error) throw error;
      setRunningEntry(null);
      loadTimeEntries();
    } catch (error: any) {
      console.error('Error stopping timer:', error);
      alert(error.message || 'Failed to stop timer');
    }
  }

  async function addManualEntry() {
    if (!selectedProject || !manualHours) {
      alert('Please select a project and enter hours');
      return;
    }

    try {
      const { error } = await supabase
        .from('time_entries')
        .insert({
          user_id: user!.id,
          project_id: selectedProject || null,
          task_id: selectedTask || null,
          description: description || null,
          hours: parseFloat(manualHours),
          is_running: false,
        });

      if (error) throw error;
      setManualHours('');
      setDescription('');
      setSelectedProject('');
      setSelectedTask('');
      loadTimeEntries();
    } catch (error: any) {
      console.error('Error adding manual entry:', error);
      alert(error.message || 'Failed to add time entry');
    }
  }

  useEffect(() => {
    if (selectedProject) {
      loadTasksForProject(selectedProject);
    } else {
      setTasks([]);
      setSelectedTask('');
    }
  }, [selectedProject]);

  const totalHoursToday = timeEntries
    .filter((entry) => {
      const today = new Date().toDateString();
      return new Date(entry.created_at).toDateString() === today;
    })
    .reduce((sum, entry) => sum + entry.hours, 0);

  const totalHoursWeek = timeEntries
    .filter((entry) => {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(entry.created_at) >= weekAgo;
    })
    .reduce((sum, entry) => sum + entry.hours, 0);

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

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Time Tracking</h1>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Today</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {Math.round(totalHoursToday * 10) / 10}h
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">This Week</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {Math.round(totalHoursWeek * 10) / 10}h
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Entries</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{timeEntries.length}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Time Tracker</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project *
                </label>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  disabled={!!runningEntry}
                >
                  <option value="">Select a project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Task (Optional)
                </label>
                <select
                  value={selectedTask}
                  onChange={(e) => setSelectedTask(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  disabled={!!runningEntry || !selectedProject}
                >
                  <option value="">Select a task</option>
                  {tasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="What are you working on?"
                disabled={!!runningEntry}
              />
            </div>
            <div className="flex items-center gap-4">
              {runningEntry ? (
                <button
                  onClick={stopTimer}
                  className="inline-flex items-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  <Square className="w-5 h-5 mr-2" />
                  Stop Timer
                </button>
              ) : (
                <>
                  <button
                    onClick={startTimer}
                    className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Start Timer
                  </button>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.25"
                      value={manualHours}
                      onChange={(e) => setManualHours(e.target.value)}
                      className="w-24 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="Hours"
                    />
                    <button
                      onClick={addManualEntry}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                      Add Manual Entry
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Time Entries List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Recent Time Entries</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Hours
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {timeEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {entry.description || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {Math.round(entry.hours * 100) / 100}h
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            entry.is_running
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {entry.is_running ? 'Running' : 'Completed'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
