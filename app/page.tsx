'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FolderKanban, CheckSquare, Clock, BarChart3, Users, Zap } from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">ProjectHub</h1>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-gray-700 hover:text-indigo-600 font-medium transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Manage Projects with <span className="text-indigo-600">Confidence</span>
        </h2>
        <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
          A comprehensive project management system designed to help you track tasks, 
          manage time, collaborate with teams, and achieve your goals efficiently.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="px-8 py-4 bg-indigo-600 text-white text-lg font-semibold rounded-lg hover:bg-indigo-700 transition shadow-lg hover:shadow-xl"
          >
            Start Free Trial
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 bg-white text-indigo-600 text-lg font-semibold rounded-lg hover:bg-gray-50 transition border-2 border-indigo-600"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Everything You Need to Succeed
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: FolderKanban,
              title: 'Project Management',
              description: 'Organize multiple projects with categories, tags, and custom workflows.'
            },
            {
              icon: CheckSquare,
              title: 'Advanced Task Tracking',
              description: 'Create tasks with dependencies, priorities, and subtasks for detailed planning.'
            },
            {
              icon: Clock,
              title: 'Time Tracking',
              description: 'Built-in timer to track time spent on projects and tasks with detailed reports.'
            },
            {
              icon: Users,
              title: 'Team Collaboration',
              description: 'Invite team members, assign tasks, share files, and communicate effectively.'
            },
            {
              icon: BarChart3,
              title: 'Analytics Dashboard',
              description: 'Visualize progress, productivity metrics, and project performance with charts.'
            },
            {
              icon: Zap,
              title: 'Real-time Updates',
              description: 'Stay synchronized with instant notifications and live activity feeds.'
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 hover:shadow-md transition"
            >
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-indigo-600" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h4>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-indigo-600 rounded-2xl p-12 text-center text-white">
          <h3 className="text-4xl font-bold mb-4">Ready to Get Started?</h3>
          <p className="text-xl mb-8 text-indigo-100">
            Join thousands of teams already managing their projects more effectively.
          </p>
          <Link
            href="/signup"
            className="inline-block px-8 py-4 bg-white text-indigo-600 text-lg font-semibold rounded-lg hover:bg-gray-100 transition shadow-lg"
          >
            Create Your Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-gray-200 text-center text-gray-600">
        <p>2024 ProjectHub. Built with Next.js and Supabase.</p>
      </footer>
    </div>
  );
}
