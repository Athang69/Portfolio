import {
  Activity, ArrowUpRight, BarChart3, Database, FileKey, FileText, FolderOpen,
  Gauge, Globe, KeyRound, Link2, ListOrdered, Monitor, Receipt, Search,
  Server, ShieldCheck, Terminal, Workflow, type LucideIcon,
} from 'lucide-react'
import type { DiagramId } from '@/lib/ide-data'

type Step = {
  title: string
  subtitle: string
  icon: LucideIcon
  column: 0 | 1 | 2
  row: 0 | 0.5 | 1
  source: string
  detail: string
}

// Endpoints use the same one-based numbers shown on the component cards.
type Diagram = {
  title: string
  steps: Step[]
  edges: [from: number, to: number, label: string][]
}

export const diagrams: Record<DiagramId, Diagram> = {
  fleet: {
    title: 'Distributed Linux Fleet',
    steps: [
      {
        title: 'Linux agent', subtitle: 'C++ · systemd', icon: Monitor, column: 0, row: 0.5,
        source: 'agent/src/MetricsCollector.cc',
        detail: 'Each managed host runs a C++ agent. It reads CPU, memory, disk and network counters from Linux and exposes them at /metrics for two independent collectors.',
      },
      {
        title: 'Fleet API', subtitle: 'Drogon · C++', icon: Server, column: 1, row: 0,
        source: 'backend/src/PrometheusPoller.cc',
        detail: 'The backend polls each agent every 15 seconds. It parses the metrics and writes a snapshot for the fleet dashboard without querying Prometheus.',
      },
      {
        title: 'PostgreSQL', subtitle: 'Metric storage', icon: Database, column: 2, row: 0,
        source: 'migrations/003_create_metric_snapshots.sql',
        detail: 'Each snapshot belongs to a node. An index on node ID and collection time lets the dashboard retrieve recent measurements for one host.',
      },
      {
        title: 'Prometheus', subtitle: 'Time series', icon: Activity, column: 1, row: 1,
        source: 'prometheus/prometheus.yml',
        detail: 'Prometheus refreshes its list of agents from the backend every 30 seconds. It scrapes the agents directly every 15 seconds and stores the samples as time series.',
      },
      {
        title: 'Grafana', subtitle: 'Fleet Overview', icon: BarChart3, column: 2, row: 1,
        source: 'grafana/provisioning/dashboards/fleet-overview.json',
        detail: 'The Fleet Overview dashboard uses PromQL queries to plot host metrics from Prometheus. This monitoring path works independently of the PostgreSQL snapshots.',
      },
    ],
    edges: [[1, 2, 'metrics'], [2, 3, 'snapshots'], [1, 4, 'metrics'], [4, 5, 'series']],
  },
  orderbook: {
    title: 'OrderBook Matching Engine',
    steps: [
      {
        title: 'Order ticket', subtitle: 'React · TypeScript', icon: Receipt, column: 0, row: 0,
        source: 'frontend/src/components/trading/OrderTicket.tsx',
        detail: 'The trader chooses a stock, side, quantity and order type. The client submits the paper order to POST /v1/orders. No order goes to a broker.',
      },
      {
        title: 'Risk checks', subtitle: 'Python', icon: ShieldCheck, column: 1, row: 0,
        source: 'backend/app/risk.py',
        detail: 'The backend checks quantity, tick size and price limits. It calculates how much cash, margin or stock the account needs to reserve for an accepted order.',
      },
      {
        title: 'Exchange', subtitle: 'FastAPI · Python', icon: Server, column: 2, row: 0,
        source: 'backend/app/exchange.py',
        detail: 'The exchange combines accepted orders with market updates. It sends commands to a separate C++ process over standard input and reads the resulting trades from standard output.',
      },
      {
        title: 'Market feed', subtitle: 'Yahoo Finance', icon: Activity, column: 2, row: 1,
        source: 'backend/app/yahoo.py',
        detail: 'A WebSocket streams traded prices and cumulative volume for NSE stocks. The backend uses changes in volume to estimate how many shares traded between updates.',
      },
      {
        title: 'Order book', subtitle: 'C++20 · FIFO', icon: ListOrdered, column: 1, row: 1,
        source: 'engine/src/order_book.cpp',
        detail: 'The engine matches the best available price first. At the same price, earlier orders fill first. Unfilled limit quantities wait in the book for a later match.',
      },
      {
        title: 'Account', subtitle: 'Virtual funds', icon: BarChart3, column: 0, row: 1,
        source: 'backend/app/accounts.py',
        detail: 'The exchange applies each fill to the virtual account. Delivery trades update holdings, intraday trades update positions, and charges reduce the cash balance.',
      },
    ],
    edges: [[1, 2, 'order'], [2, 3, 'approved'], [4, 3, 'ticks'], [3, 5, 'commands'], [5, 6, 'fills']],
  },
  files: {
    title: 'File Encrypter / Decrypter',
    steps: [
      {
        title: 'CLI input', subtitle: 'Path · action', icon: Terminal, column: 0, row: 0,
        source: 'main.cpp',
        detail: 'The CLI reads the directory path and action. It checks that the path exists and points to a directory before starting the scan.',
      },
      {
        title: 'Folder scan', subtitle: 'std::filesystem', icon: FolderOpen, column: 1, row: 0,
        source: 'main.cpp',
        detail: 'A recursive iterator visits subdirectories. For each regular file that opens successfully, the program transfers the stream into a task with its path and action.',
      },
      {
        title: 'Task queue', subtitle: 'FIFO · C++', icon: ListOrdered, column: 2, row: 0,
        source: 'src/app/processes/ProcessManagement.cpp',
        detail: 'After the scan finishes, the queue processes one task at a time. It passes the path and action to the file routine in the order they were discovered.',
      },
      {
        title: 'File stream', subtitle: 'RAII · fstream', icon: FileText, column: 2, row: 1,
        source: 'src/app/processes/Task.hpp',
        detail: 'Task::fromString recovers the path and action, reopens the file and moves the stream into a new task for processing.',
      },
      {
        title: 'Key input', subtitle: 'Environment', icon: KeyRound, column: 0, row: 1,
        source: 'src/app/fileHandling/ReadEnv.cpp',
        detail: 'The program reads the configured key for each task. The transform reduces the supplied key material to a single byte.',
      },
      {
        title: 'Byte shift', subtitle: 'In-place write', icon: FileKey, column: 1, row: 1,
        source: 'src/app/encryptDecrypt/Cryption.cpp',
        detail: 'The routine adds or subtracts the key modulo 256 and writes each byte back to the same file. This is an educational transform and is unsuitable for sensitive data.',
      },
    ],
    edges: [[1, 2, 'path'], [2, 3, 'tasks'], [3, 4, 'next task'], [4, 6, 'bytes'], [5, 6, 'key']],
  },
  shortener: {
    title: 'URL Shortener API',
    steps: [
      {
        title: 'Create link', subtitle: 'POST /api/v1', icon: Link2, column: 0, row: 0,
        source: 'api/main.go',
        detail: 'Fiber routes creation requests to ShortenURL. The JSON payload includes a destination URL, an optional custom alias and an optional expiry in hours.',
      },
      {
        title: 'IP quota', subtitle: 'Redis · DB 1', icon: Gauge, column: 1, row: 0,
        source: 'api/routes/shorten.go',
        detail: 'The handler checks the caller’s IP quota in a 30-minute window. It returns HTTP 429 when exhausted and decrements the quota only after saving a link.',
      },
      {
        title: 'Link store', subtitle: 'Redis · DB 0', icon: Database, column: 2, row: 0,
        source: 'api/routes/shorten.go',
        detail: 'After URL and domain checks, the handler uses a custom alias or six characters from a UUID. It rejects existing aliases and stores the URL with a default lifetime of 24 hours.',
      },
      {
        title: 'Visit link', subtitle: 'GET /:url', icon: Globe, column: 0, row: 1,
        source: 'api/main.go',
        detail: 'Opening a short link enters a separate GET route. Fiber passes the path segment to the resolver as the lookup key.',
      },
      {
        title: 'Resolve', subtitle: 'Redis GET', icon: Search, column: 1, row: 1,
        source: 'api/routes/resolve.go',
        detail: 'The resolver reads the destination from DB 0. A missing or expired key returns HTTP 404. Other lookup errors return HTTP 500.',
      },
      {
        title: 'Redirect', subtitle: 'HTTP 301', icon: ArrowUpRight, column: 2, row: 1,
        source: 'api/routes/resolve.go',
        detail: 'On a hit, the handler increments the shared counter in DB 1 and sends a permanent redirect to the stored destination.',
      },
    ],
    edges: [[1, 2, 'request'], [2, 3, 'allowed'], [4, 5, 'alias'], [3, 5, 'URL'], [5, 6, 'hit']],
  },
  expenses: {
    title: 'Expense Tracker',
    steps: [
      {
        title: 'Entry form', subtitle: 'React · Axios', icon: Receipt, column: 0, row: 0,
        source: 'frontend/expense-tracker/src/pages/Dashboard/Expense.jsx',
        detail: 'React collects a category, amount and date. The shared Axios client sends the new expense to Express with the signed-in user’s token.',
      },
      {
        title: 'Auth check', subtitle: 'Express · JWT', icon: ShieldCheck, column: 1, row: 0,
        source: 'backend/middlewares/authMiddleware.js',
        detail: 'The middleware verifies the bearer token and loads the user without the password field. A missing or invalid token returns HTTP 401.',
      },
      {
        title: 'Controller', subtitle: 'Node.js', icon: Server, column: 2, row: 0,
        source: 'backend/controllers/expenseController.js',
        detail: 'The controller validates the required fields and attaches the user ID from the authenticated request. Income entries use a separate controller.',
      },
      {
        title: 'MongoDB', subtitle: 'Mongoose', icon: Database, column: 2, row: 1,
        source: 'backend/models/Expense.js',
        detail: 'Income and expense records live in separate collections. Each expense links to a user and stores the transaction details and date.',
      },
      {
        title: 'Aggregation', subtitle: 'Dashboard API', icon: Workflow, column: 1, row: 1,
        source: 'backend/controllers/dashboardController.js',
        detail: 'When the dashboard loads, the API calculates totals and balance for the user. It also fetches 30 days of expenses and 60 days of income.',
      },
      {
        title: 'Dashboard', subtitle: 'React · Recharts', icon: BarChart3, column: 0, row: 1,
        source: 'frontend/expense-tracker/src/pages/Dashboard/Home.jsx',
        detail: 'The dashboard requests the summary, displays balance cards and passes the results to chart components and a list of recent transactions.',
      },
    ],
    edges: [[1, 2, 'POST'], [2, 3, 'user ID'], [3, 4, 'save'], [4, 5, 'records'], [5, 6, 'summary']],
  },
}
