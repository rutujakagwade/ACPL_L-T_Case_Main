module.exports = {
  apps: [{
    name: 'fieldx-api',
    script: 'packages/server/src/server.js',
    cwd: '/root/fieldx-deploy',
    instances: 2, // Use 2 instances for VPS (adjust based on CPU cores)
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 5000,
      HOST: '0.0.0.0'
    },
    env_file: '.env.production',
    log_file: './logs/pm2-combined.log',
    out_file: './logs/pm2-out.log',
    error_file: './logs/pm2-error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    kill_timeout: 5000,
    listen_timeout: 8000,
    shutdown_with_message: true,
    restart_delay: 4000,
    max_restarts: 10,
    min_uptime: '10s',

    // Health monitoring
    health_check_grace_period: 3000,
    health_check_fatal_exceptions: true,

    // Performance optimization
    node_args: '--max-old-space-size=1024',

    // Additional configurations
    time: true,
    cron_restart: '0 3 * * *', // Restart daily at 3 AM

    // Error handling
    exp_backoff_restart_delay: 100,

    // Monitoring
    disable_trace: true,
    disable_debug: true
  }]
}