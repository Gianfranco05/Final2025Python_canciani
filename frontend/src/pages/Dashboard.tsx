import { useQuery } from '@tanstack/react-query';
import { healthService } from '../services';
import { Card } from '../components/Card';
import { Layout } from '../layouts/Layout';
import { Activity, Database, Server, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

const StatusBadge = ({ status }: { status: string }) => {
  const isHealthy = status === 'up' || status === 'healthy';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      isHealthy
        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    }`}>
      {isHealthy ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
      {status.toUpperCase()}
    </span>
  );
};

export const Dashboard = () => {
  const { data: health, isLoading, error } = useQuery({
    queryKey: ['health'],
    queryFn: healthService.check,
    refetchInterval: 30000,
  });

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  if (isLoading) {
    return (
        <Layout>
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        </Layout>
    )
  }

  if (error || !health) {
      return (
          <Layout>
              <div className="text-red-500">Error loading dashboard data. Backend might be down.</div>
          </Layout>
      )
  }

  return (
    <Layout>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div variants={item}>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Overview</h1>
            <p className="text-gray-500 dark:text-gray-400">Real-time monitoring of system health and performance.</p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <motion.div variants={item}>
            <Card className="relative overflow-hidden">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Database Status</p>
                        <div className="mt-2 flex items-center gap-2">
                             <StatusBadge status={health.data.checks.database.status} />
                             {health.data.checks.database.latency_ms && (
                                 <span className="text-xs text-gray-400">{health.data.checks.database.latency_ms}ms</span>
                             )}
                        </div>
                    </div>
                    <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
                        <Database className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                </div>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="relative overflow-hidden">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Redis Status</p>
                        <div className="mt-2">
                             <StatusBadge status={health.data.checks.redis.status} />
                        </div>
                    </div>
                    <div className="rounded-full bg-red-100 p-3 dark:bg-red-900/30">
                        <Server className="h-6 w-6 text-red-600 dark:text-red-400" />
                    </div>
                </div>
            </Card>
          </motion.div>

           <motion.div variants={item}>
            <Card className="relative overflow-hidden">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">DB Pool Utilization</p>
                        <div className="mt-2 flex items-end gap-2">
                             <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                {health.data.checks.db_pool.utilization_percent.toFixed(1)}%
                             </span>
                             <span className="text-sm text-gray-500 mb-1">
                                ({health.data.checks.db_pool.checked_out}/{health.data.checks.db_pool.total_capacity})
                             </span>
                        </div>
                    </div>
                    <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
                        <Activity className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                </div>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </Layout>
  );
};
