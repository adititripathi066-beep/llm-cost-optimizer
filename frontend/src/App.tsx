
import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Calculator,
  GitCompareArrows,
  FileText,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  DollarSign,
  Activity,
  Menu,
  X,
  Sparkles,
  Cpu,
  CircleHelp,
  Trash2,
  Eye,
  Save
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts'

import './App.css'

const API_URL = 'https://meterline-backend-a7v1.onrender.com'

const chartData = [
  { month: 'Jul', cost: 420 },
  { month: 'Aug', cost: 520 },
  { month: 'Sep', cost: 480 },
  { month: 'Oct', cost: 650 },
  { month: 'Nov', cost: 580 },
  { month: 'Dec', cost: 720 }
]

type Provider = {
  id: string
  name: string
  model: string
  input_price: number
  output_price: number
  speed: string
  quality: string
}

type AnalysisResult = {
  success: boolean
  workload: string
  monthly_input_tokens: number
  analysis_status: string
  recommendations: string[]
}

type CostResult = {
  success: boolean
  input_tokens: number
  output_tokens: number
  input_cost: number
  output_cost: number
  total_cost: number
  currency: string
  message: string
}

type OptimizationResult = {
  success: boolean
  recommended_model: string
  recommended_provider: string
  lowest_cost: number
  highest_cost: number
  potential_savings: number
  savings_comparison: string
  model_comparisons: {
    provider: string
    model: string
    estimated_cost: number
  }[]
}

type SavedReport = {
  id: number
  title: string
  workload: string
  tokens: number
  recommendations: string[]
  analysisStatus: string
  createdAt: string
}

type OptimizationReport = {
  id: number
  title: string
  input_tokens: number
  output_tokens: number
  recommended_model: string
  recommended_provider: string
  lowest_cost: number
  highest_cost: number
  potential_savings: number
  model_comparisons: {
    provider: string
    model: string
    estimated_cost: number
  }[]
  created_at: string
}

function App() {
  const [activeTab, setActiveTab] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Workload Analyzer states
  const [workload, setWorkload] = useState('')
  const [tokens, setTokens] = useState('1000000')
  const [loading, setLoading] = useState(false)
  const [analysisResult, setAnalysisResult] =
    useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  // Saved Reports states - SQLite database
  const [savedReports, setSavedReports] = useState<SavedReport[]>([])
  const [reportsLoading, setReportsLoading] = useState(false)
  const [reportsError, setReportsError] = useState('')
  const [selectedReport, setSelectedReport] =
    useState<SavedReport | null>(null)
  const [optimizationReports, setOptimizationReports] = useState<OptimizationReport[]>([])
  const [selectedOptimizationReport, setSelectedOptimizationReport] =
    useState<OptimizationReport | null>(null)

  // Provider API states
  const [providers, setProviders] = useState<Provider[]>([])
  const [providersLoading, setProvidersLoading] = useState(false)
  const [providersError, setProvidersError] = useState('')

  // Cost Calculator states
  const [inputTokens, setInputTokens] = useState('1000000')
  const [outputTokens, setOutputTokens] = useState('500000')
  const [inputPrice, setInputPrice] = useState('2')
  const [outputPrice, setOutputPrice] = useState('8')
  const [costLoading, setCostLoading] = useState(false)
  const [costResult, setCostResult] =
    useState<CostResult | null>(null)
  const [costError, setCostError] = useState('')

  // Cost optimization states
  const [optimizeLoading, setOptimizeLoading] = useState(false)
  const [optimizeError, setOptimizeError] = useState('')
  const [optimizationResult, setOptimizationResult] =
    useState<OptimizationResult | null>(null)
  const [optimizationSaveMessage, setOptimizationSaveMessage] = useState('')
  const [optimizationSaveLoading, setOptimizationSaveLoading] = useState(false)

  const navItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Workload Analyzer', icon: Calculator },
    { name: 'Cost Calculator', icon: DollarSign },
    { name: 'Model Comparison', icon: GitCompareArrows },
    { name: 'Cost Optimization', icon: Zap },
    { name: 'Saved Reports', icon: FileText },
    { name: 'Settings', icon: Settings }
  ]

  // Fetch workload and optimization reports from the SQLite database
  const fetchReports = async () => {
    setReportsLoading(true)
    setReportsError('')

    try {
      const [workloadResponse, optimizationResponse] = await Promise.all([
        fetch(`${API_URL}/reports`),
        fetch(`${API_URL}/optimization-reports`)
      ])

      if (!workloadResponse.ok || !optimizationResponse.ok) {
        throw new Error('Unable to fetch saved reports.')
      }

      const workloadData: SavedReport[] = await workloadResponse.json()
      const optimizationData: OptimizationReport[] = await optimizationResponse.json()

      setSavedReports(workloadData)
      setOptimizationReports(optimizationData)

      setSelectedReport(current => {
        if (!current) return null
        return workloadData.find(report => report.id === current.id) || null
      })

      setSelectedOptimizationReport(current => {
        if (!current) return null
        return optimizationData.find(report => report.id === current.id) || null
      })
    } catch (err) {
      console.error('Fetch reports error:', err)

      setReportsError(
        err instanceof Error
          ? err.message.includes('Failed to fetch')
            ? 'Cannot connect to backend. Please check whether FastAPI is running.'
            : err.message
          : 'Unable to load reports.'
      )
    } finally {
      setReportsLoading(false)
    }
  }

  // Fetch providers from backend API
  const fetchProviders = async () => {
    setProvidersLoading(true)
    setProvidersError('')

    try {
      const response = await fetch(`${API_URL}/providers`)

      if (!response.ok) {
        throw new Error('Unable to fetch providers.')
      }

      const data = await response.json()

      if (!data.success || !Array.isArray(data.providers)) {
        throw new Error('Invalid provider data received.')
      }

      setProviders(data.providers)
    } catch (err) {
      console.error('Fetch providers error:', err)

      setProvidersError(
        err instanceof Error
          ? err.message.includes('Failed to fetch')
            ? 'Cannot connect to backend. Please check FastAPI.'
            : err.message
          : 'Unable to load providers.'
      )
    } finally {
      setProvidersLoading(false)
    }
  }

  // Load data when application starts
  useEffect(() => {
    fetchReports()
    fetchProviders()
  }, [])

  // Workload Analyzer API
  const handleAnalyze = async () => {
    if (!workload.trim()) {
      setError('Please describe your AI workload first.')
      return
    }

    const monthlyTokens = Number(tokens)

    if (!Number.isSafeInteger(monthlyTokens) || monthlyTokens <= 0) {
      setError('Please enter a valid monthly token amount greater than zero.')
      return
    }

    setLoading(true)
    setError('')
    setSaveMessage('')
    setAnalysisResult(null)

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: workload.trim(),
          monthly_input_tokens: monthlyTokens
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg || 'Unable to analyze workload.'
        )
      }

      setAnalysisResult(data)
    } catch (err) {
      console.error('API Error:', err)

      setError(
        err instanceof Error
          ? err.message.includes('Failed to fetch')
            ? 'Cannot connect to backend. Please check whether FastAPI is running.'
            : err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Save report to SQLite database
  const handleSaveReport = async () => {
    if (!analysisResult) return

    setSaveMessage('Saving report...')

    try {
      const response = await fetch(`${API_URL}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: analysisResult.workload,
          monthly_input_tokens: analysisResult.monthly_input_tokens
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg || 'Unable to save report.'
        )
      }

      await fetchReports()
      setSaveMessage('Report saved successfully!')
    } catch (err) {
      console.error('Save report error:', err)

      setSaveMessage(
        err instanceof Error
          ? err.message
          : 'Unable to save report.'
      )
    }
  }

  // Delete one report from SQLite database
  const handleDeleteReport = async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/reports/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete report.')
      }

      if (selectedReport?.id === id) {
        setSelectedReport(null)
      }

      await fetchReports()
    } catch (err) {
      console.error('Delete report error:', err)

      alert(
        err instanceof Error
          ? err.message
          : 'Unable to delete report.'
      )
    }
  }

  // Delete one optimization report from SQLite database
  const handleDeleteOptimizationReport = async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/optimization-reports/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete optimization report.')
      }

      if (selectedOptimizationReport?.id === id) {
        setSelectedOptimizationReport(null)
      }

      await fetchReports()
    } catch (err) {
      console.error('Delete optimization report error:', err)
      alert(
        err instanceof Error
          ? err.message
          : 'Unable to delete optimization report.'
      )
    }
  }

  // Delete all reports from SQLite database
  const handleClearReports = async () => {
    if (savedReports.length === 0) return

    const confirmed = window.confirm(
      'Are you sure you want to delete all saved reports?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}/reports`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to clear reports.')
      }

      setSelectedReport(null)
      await fetchReports()
    } catch (err) {
      console.error('Clear reports error:', err)

      alert(
        err instanceof Error
          ? err.message
          : 'Unable to clear reports.'
      )
    }
  }

  // Cost Calculator API
  const handleCalculateCost = async () => {
    const input = Number(inputTokens)
    const output = Number(outputTokens)
    const inPrice = Number(inputPrice)
    const outPrice = Number(outputPrice)

    if (
      !inputTokens.trim() ||
      !outputTokens.trim() ||
      !inputPrice.trim() ||
      !outputPrice.trim()
    ) {
      setCostError('Please fill in all calculator fields.')
      setCostResult(null)
      return
    }

    if (
      !Number.isSafeInteger(input) ||
      !Number.isSafeInteger(output) ||
      input < 0 ||
      output < 0 ||
      !Number.isFinite(inPrice) ||
      !Number.isFinite(outPrice) ||
      inPrice < 0 ||
      outPrice < 0
    ) {
      setCostError(
        'Please enter valid non-negative token counts and prices.'
      )
      setCostResult(null)
      return
    }

    setCostLoading(true)
    setCostError('')
    setCostResult(null)

    try {
      const response = await fetch(`${API_URL}/calculate-cost`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          input_tokens: input,
          output_tokens: output,
          input_price: inPrice,
          output_price: outPrice
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg || 'Cost calculation failed.'
        )
      }

      setCostResult(data)
    } catch (err) {
      console.error('Cost Calculator API Error:', err)

      setCostError(
        err instanceof Error
          ? err.message.includes('Failed to fetch')
            ? 'Cannot connect to backend. Please check whether FastAPI is running.'
            : err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setCostLoading(false)
    }
  }

  // Compare all configured providers through the backend optimizer
  const handleOptimize = async () => {
    const input = Number(inputTokens)
    const output = Number(outputTokens)

    if (
      !inputTokens.trim() ||
      !outputTokens.trim() ||
      !Number.isSafeInteger(input) ||
      !Number.isSafeInteger(output) ||
      input < 0 ||
      output < 0
    ) {
      setOptimizeError('Enter valid non-negative whole-number token counts.')
      setOptimizationResult(null)
      return
    }

    setOptimizeLoading(true)
    setOptimizeError('')
    setOptimizationResult(null)

    try {
      const response = await fetch(`${API_URL}/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input_tokens: input,
          output_tokens: output,
          input_price: 0,
          output_price: 0
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg || 'Unable to optimize workload.'
        )
      }

      setOptimizationResult(data)
    } catch (err) {
      console.error('Optimization API error:', err)
      setOptimizeError(
        err instanceof Error
          ? err.message.includes('Failed to fetch')
            ? 'Cannot connect to backend. Please check whether FastAPI is running.'
            : err.message
          : 'Optimization failed. Please try again.'
      )
    } finally {
      setOptimizeLoading(false)
    }
  }

  // Save optimization result to SQLite database
  const handleSaveOptimizationReport = async () => {
    if (!optimizationResult) return

    setOptimizationSaveLoading(true)
    setOptimizationSaveMessage('Saving optimization report...')

    try {
      const response = await fetch(`${API_URL}/optimization-reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input_tokens: Number(inputTokens),
          output_tokens: Number(outputTokens),
          recommended_model: optimizationResult.recommended_model,
          recommended_provider: optimizationResult.recommended_provider,
          lowest_cost: optimizationResult.lowest_cost,
          highest_cost: optimizationResult.highest_cost,
          potential_savings: optimizationResult.potential_savings,
          model_comparisons: optimizationResult.model_comparisons
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg || data.detail || 'Unable to save optimization report.'
        )
      }

      setOptimizationSaveMessage(
        `Optimization report saved successfully! Report ID: ${data.report_id}`
      )
    } catch (err) {
      console.error('Save optimization report error:', err)
      setOptimizationSaveMessage(
        err instanceof Error
          ? err.message.includes('Failed to fetch')
            ? 'Cannot connect to backend. Please check whether FastAPI is running.'
            : err.message
          : 'Unable to save optimization report.'
      )
    } finally {
      setOptimizationSaveLoading(false)
    }
  }

  const navTo = (tab: string) => {
    setActiveTab(tab)
    setSidebarOpen(false)

    if (tab === 'Saved Reports') {
      fetchReports()
    }

    if (tab === 'Model Comparison') {
      fetchProviders()
    }
  }

  // Model comparison calculations
  const validInputTokens =
    inputTokens.trim() !== '' &&
    Number.isSafeInteger(Number(inputTokens)) &&
    Number(inputTokens) >= 0

  const validOutputTokens =
    outputTokens.trim() !== '' &&
    Number.isSafeInteger(Number(outputTokens)) &&
    Number(outputTokens) >= 0

  const modelComparisonValid =
    validInputTokens && validOutputTokens

  const modelCosts = providers.map(model => {
    const totalCost =
      (Number(inputTokens || 0) / 1000000) * model.input_price +
      (Number(outputTokens || 0) / 1000000) * model.output_price

    return {
      ...model,
      totalCost
    }
  })

  const cheapestModel =
    modelCosts.length > 0
      ? modelCosts.reduce((cheapest, model) =>
          model.totalCost < cheapest.totalCost ? model : cheapest
        )
      : null

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>

        <div className="brand">
          <div className="brand-icon">
            <Zap size={23} />
          </div>

          <span>
            meterline<span className="brand-dot">.</span>
          </span>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">M</div>

          <div>
            <strong>My Workspace</strong>
            <small>Free Plan</small>
          </div>

          <ChevronDown size={16} />
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav className="navigation">
          {navItems.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${activeTab === item.name ? 'active' : ''}`}
                onClick={() => navTo(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <CircleHelp size={21} />
            <strong>Need some help?</strong>

            <p>
              Explore our guides to optimize your AI costs.
            </p>

            <button onClick={() => navTo('Settings')}>
              View guides ↗
            </button>
          </div>

          <div className="profile">
            <div className="profile-avatar">A</div>

            <div>
              <strong>Admin User</strong>
              <small>admin@meterline.ai</small>
            </div>

            <Settings size={17} />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> {activeTab}
          </div>

          <div className="top-actions">
            <button className="icon-button">
              <Search size={19} />
            </button>

            <button className="icon-button notification">
              <Bell size={19} />
              <span />
            </button>

            <div className="top-avatar">A</div>
          </div>
        </header>

        {/* OVERVIEW */}
        {activeTab === 'Overview' && (
          <div className="page-content">

            <div className="page-heading">
              <div>
                <p className="eyebrow">MONITOR YOUR AI SPENDING</p>
                <h1>Overview</h1>
                <p className="subtitle">
                  Track, analyze, and optimize your LLM costs.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => navTo('Workload Analyzer')}
              >
                <Sparkles size={17} />
                Analyze workload
              </button>
            </div>

            <div className="welcome-banner">
              <div>
                <span className="welcome-tag">
                  <Sparkles size={14} />
                  AI COST INTELLIGENCE
                </span>

                <h2>Make every AI token count.</h2>

                <p>
                  Understand your usage. Discover smarter models.
                  Reduce unnecessary spending.
                </p>

                <button onClick={() => navTo('Workload Analyzer')}>
                  Start optimizing <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="banner-art">
                <Cpu size={100} strokeWidth={1} />
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Cost overview</h2>
                <p>Your illustrative dashboard metrics</p>
              </div>

              <span className="period-label">
                Last 6 months <ChevronDown size={15} />
              </span>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total AI spend</span>
                  <DollarSign />
                </div>

                <h3>$3,370.00</h3>

                <p className="stat-note">
                  <ArrowUpRight size={15} />
                  12.5%
                  <span>vs previous period</span>
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Potential savings</span>
                  <Zap />
                </div>

                <h3>$842.50</h3>

                <p className="stat-note positive">
                  <ArrowDownRight size={15} />
                  25%
                  <span>estimated opportunity</span>
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total requests</span>
                  <Activity />
                </div>

                <h3>1.24M</h3>

                <p className="stat-note positive">
                  <ArrowUpRight size={15} />
                  8.2%
                  <span>vs previous period</span>
                </p>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending trends</h3>
                    <p>Illustrative monthly spending (USD)</p>
                  </div>

                  <span className="chart-legend">
                    <i /> AI spending
                  </span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient
                          id="costGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#18b99a"
                            stopOpacity={0.25}
                          />

                          <stop
                            offset="95%"
                            stopColor="#18b99a"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#edf0f3"
                      />

                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#929aa5', fontSize: 12 }}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#929aa5', fontSize: 12 }}
                      />

                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="cost"
                        stroke="#18b99a"
                        strokeWidth={2.5}
                        fill="url(#costGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel insight-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Optimization insight</h3>
                    <p>Potential opportunity</p>
                  </div>

                  <Sparkles color="#18b99a" />
                </div>

                <div className="insight-icon">
                  <Zap size={25} />
                </div>

                <h2>Reduce your AI costs</h2>

                <p>
                  Explore lower-cost models for suitable workloads and
                  compare their capabilities before switching.
                </p>

                <button onClick={() => navTo('Model Comparison')}>
                  Compare models <ArrowUpRight size={16} />
                </button>
              </div>
            </div>

            <div className="panel models-panel">
              <div className="panel-heading">
                <div>
                  <h3>Popular AI models</h3>
                  <p>
                    Illustrative reference prices — verify current
                    provider pricing before use.
                  </p>
                </div>

                <button
                  className="text-button"
                  onClick={() => navTo('Model Comparison')}
                >
                  View comparison <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>MODEL</th>
                      <th>PROVIDER</th>
                      <th>REFERENCE INPUT PRICE / 1M TOKENS</th>
                      <th>SPEED</th>
                      <th>QUALITY</th>
                    </tr>
                  </thead>

                  <tbody>
                    {providersLoading ? (
                      <tr>
                        <td colSpan={5}>Loading providers...</td>
                      </tr>
                    ) : providersError ? (
                      <tr>
                        <td colSpan={5}>{providersError}</td>
                      </tr>
                    ) : (
                      providers.slice(0, 3).map(model => (
                        <tr key={model.id}>
                          <td><strong>{model.model}</strong></td>
                          <td>{model.name}</td>
                          <td>${model.input_price.toFixed(2)}</td>
                          <td>
                            <span className="status-pill">
                              {model.speed}
                            </span>
                          </td>
                          <td>{model.quality}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="disclaimer">
              Demo workspace · Dashboard figures and model prices are
              illustrative, not live billing data.
            </p>
          </div>
        )}

        {/* WORKLOAD ANALYZER */}
        {activeTab === 'Workload Analyzer' && (
          <div className="page-content">

            <div className="page-heading">
              <div>
                <p className="eyebrow">SMART COST ESTIMATION</p>
                <h1>Workload Analyzer</h1>
                <p className="subtitle">
                  Describe your AI workload to explore optimization opportunities.
                </p>
              </div>
            </div>

            <div className="panel analyzer-panel">
              <div className="analyzer-title">
                <Sparkles color="#18b99a" />
                <h2>Tell us about your workload</h2>
              </div>

              <label>Workload description</label>

              <textarea
                value={workload}
                onChange={e => {
                  setWorkload(e.target.value)
                  setAnalysisResult(null)
                  setError('')
                  setSaveMessage('')
                }}
                placeholder="Example: We use an AI chatbot for customer support. It handles around 10,000 requests per month..."
              />

              <label>Estimated monthly input tokens</label>

              <input
                type="number"
                min="1"
                value={tokens}
                onChange={e => {
                  setTokens(e.target.value)
                  setAnalysisResult(null)
                  setError('')
                  setSaveMessage('')
                }}
              />

              <button
                className="primary-button"
                onClick={handleAnalyze}
                disabled={loading}
              >
                <Sparkles size={17} />
                {loading ? 'Analyzing...' : 'Analyze workload'}
              </button>

              {loading && (
                <div className="result-box">
                  <Activity size={20} />
                  <p>Connecting to Meterline backend...</p>
                </div>
              )}

              {error && (
                <div className="result-box">
                  <h3>Analysis failed</h3>
                  <p>{error}</p>
                </div>
              )}

              {analysisResult && (
                <div className="result-box">
                  <h3>
                    <Activity size={19} />
                    Analysis successful!
                  </h3>

                  <p>{analysisResult.analysis_status}</p>

                  <p>
                    <strong>Monthly input tokens:</strong>{' '}
                    {analysisResult.monthly_input_tokens.toLocaleString()}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    {analysisResult.analysis_status}
                  </p>

                  <div>
                    <h3>Optimization recommendations</h3>

                    <ul>
                      {analysisResult.recommendations.map(
                        (recommendation, index) => (
                          <li key={index}>{recommendation}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <p>
                    <strong>Submitted workload:</strong>{' '}
                    {analysisResult.workload}
                  </p>

                  <button
                    className="primary-button"
                    onClick={handleSaveReport}
                    disabled={saveMessage === 'Saving report...'}
                  >
                    <Save size={17} />
                    {saveMessage === 'Saving report...'
                      ? 'Saving...'
                      : 'Save Report'}
                  </button>

                  {saveMessage && (
                    <p role="status">{saveMessage}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* COST CALCULATOR */}
        {activeTab === 'Cost Calculator' && (
          <div className="page-content">

            <div className="page-heading">
              <div>
                <p className="eyebrow">SMART COST ESTIMATION</p>
                <h1>Cost Calculator</h1>
                <p className="subtitle">
                  Calculate estimated LLM API costs using token usage and pricing.
                </p>
              </div>
            </div>

            <div className="panel analyzer-panel">
              <div className="analyzer-title">
                <Calculator color="#18b99a" />
                <h2>Calculate your API cost</h2>
              </div>

              <label>Input tokens</label>

              <input
                type="number"
                min="0"
                value={inputTokens}
                onChange={e => {
                  setInputTokens(e.target.value)
                  setCostResult(null)
                  setCostError('')
                }}
              />

              <label>Output tokens</label>

              <input
                type="number"
                min="0"
                value={outputTokens}
                onChange={e => {
                  setOutputTokens(e.target.value)
                  setCostResult(null)
                  setCostError('')
                }}
              />

              <label>Input price per 1 million tokens (USD)</label>

              <input
                type="number"
                min="0"
                step="any"
                value={inputPrice}
                onChange={e => {
                  setInputPrice(e.target.value)
                  setCostResult(null)
                  setCostError('')
                }}
              />

              <label>Output price per 1 million tokens (USD)</label>

              <input
                type="number"
                min="0"
                step="any"
                value={outputPrice}
                onChange={e => {
                  setOutputPrice(e.target.value)
                  setCostResult(null)
                  setCostError('')
                }}
              />

              <button
                className="primary-button"
                onClick={handleCalculateCost}
                disabled={costLoading}
              >
                <Calculator size={17} />
                {costLoading ? 'Calculating...' : 'Calculate Cost'}
              </button>

              {costLoading && (
                <div className="result-box">
                  <Activity size={20} />
                  <p>Calculating your estimated API cost...</p>
                </div>
              )}

              {costError && (
                <div className="result-box">
                  <h3>Calculation failed</h3>
                  <p>{costError}</p>
                </div>
              )}

              {costResult && (
                <div className="result-box">
                  <h3>
                    <Activity size={19} />
                    Cost calculated successfully!
                  </h3>

                  <p>{costResult.message}</p>

                  <p>
                    <strong>Input tokens:</strong>{' '}
                    {costResult.input_tokens.toLocaleString()}
                  </p>

                  <p>
                    <strong>Output tokens:</strong>{' '}
                    {costResult.output_tokens.toLocaleString()}
                  </p>

                  <p>
                    <strong>Input cost:</strong>{' '}
                    ${costResult.input_cost.toFixed(6)}
                  </p>

                  <p>
                    <strong>Output cost:</strong>{' '}
                    ${costResult.output_cost.toFixed(6)}
                  </p>

                  <h2>
                    Total estimated cost: $
                    {costResult.total_cost.toFixed(6)}
                  </h2>

                  <p>
                    <strong>Currency:</strong> {costResult.currency}
                  </p>
                </div>
              )}

              <p className="disclaimer">
                Enter the pricing published by your selected provider.
                Results are estimates, not live billing data.
              </p>
            </div>
          </div>
        )}

        {/* COST OPTIMIZATION */}
        {activeTab === 'Cost Optimization' && (
          <div className="page-content">
            <div className="page-heading">
              <div>
                <p className="eyebrow">SMART COST OPTIMIZATION</p>
                <h1>Cost Optimization</h1>
                <p className="subtitle">
                  Compare configured model prices and find the lowest estimated cost.
                </p>
              </div>
            </div>

            <div className="panel analyzer-panel">
              <div className="analyzer-title">
                <Zap color="#18b99a" />
                <h2>Optimize your workload</h2>
              </div>

              <label>Input tokens</label>
              <input
                type="number"
                min="0"
                step="1"
                value={inputTokens}
                onChange={e => {
                  setInputTokens(e.target.value)
                  setOptimizationResult(null)
                  setOptimizeError('')
                }}
              />

              <label>Output tokens</label>
              <input
                type="number"
                min="0"
                step="1"
                value={outputTokens}
                onChange={e => {
                  setOutputTokens(e.target.value)
                  setOptimizationResult(null)
                  setOptimizeError('')
                }}
              />

              <button
                className="primary-button"
                onClick={handleOptimize}
                disabled={optimizeLoading}
              >
                <Sparkles size={17} />
                {optimizeLoading ? 'Optimizing...' : 'Optimize Workload'}
              </button>

              {optimizeError && (
                <div className="result-box">
                  <h3>Optimization failed</h3>
                  <p>{optimizeError}</p>
                </div>
              )}

              {optimizationResult && (
                <div className="result-box">
                  <h3>
                    <Zap size={19} />
                    Optimization completed
                  </h3>
                  <p>
                    <strong>Recommended model:</strong>{' '}
                    {optimizationResult.recommended_model}
                  </p>
                  <p>
                    <strong>Provider:</strong>{' '}
                    {optimizationResult.recommended_provider}
                  </p>
                  <p>
                    <strong>Lowest estimated cost:</strong>{' '}
                    ${optimizationResult.lowest_cost.toFixed(6)}
                  </p>
                  <p>
                    <strong>Highest estimated cost:</strong>{' '}
                    ${optimizationResult.highest_cost.toFixed(6)}
                  </p>
                  <h2>
                    Potential difference: $
                    {optimizationResult.potential_savings.toFixed(6)}
                  </h2>
                  <p>{optimizationResult.savings_comparison}</p>

                  <button
                    className="primary-button"
                    onClick={handleSaveOptimizationReport}
                    disabled={optimizationSaveLoading}
                  >
                    <Save size={17} />
                    {optimizationSaveLoading
                      ? 'Saving...'
                      : 'Save Optimization Report'}
                  </button>

                  {optimizationSaveMessage && (
                    <p role="status">{optimizationSaveMessage}</p>
                  )}
                </div>
              )}
            </div>

            {optimizationResult && (
              <div className="panel models-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Model cost comparison</h3>
                    <p>Sorted from lowest to highest estimated cost.</p>
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>MODEL</th>
                        <th>PROVIDER</th>
                        <th>ESTIMATED COST</th>
                      </tr>
                    </thead>
                    <tbody>
                      {optimizationResult.model_comparisons.map((model, index) => (
                        <tr key={`${model.provider}-${model.model}`}>
                          <td><strong>{model.model}</strong></td>
                          <td>{model.provider}</td>
                          <td>
                            <strong>${model.estimated_cost.toFixed(6)}</strong>
                            {index === 0 && (
                              <span className="status-pill">Cheapest</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="disclaimer">
              Estimates use the reference prices configured in this demo.
              The potential difference compares the highest-cost listed model
              with the lowest-cost listed model; it is not a guaranteed saving.
            </p>
          </div>
        )}

        {/* MODEL COMPARISON */}
        {activeTab === 'Model Comparison' && (
          <div className="page-content">

            <div className="page-heading">
              <div>
                <p className="eyebrow">SMART MODEL SELECTION</p>
                <h1>Model Comparison</h1>
                <p className="subtitle">
                  Compare six AI providers and find a cost-effective model.
                </p>
              </div>
            </div>

            <div className="panel analyzer-panel">
              <div className="analyzer-title">
                <GitCompareArrows color="#18b99a" />
                <h2>Configure token usage</h2>
              </div>

              <label>Input tokens</label>

              <input
                type="number"
                min="0"
                value={inputTokens}
                onChange={e => setInputTokens(e.target.value)}
              />

              <label>Output tokens</label>

              <input
                type="number"
                min="0"
                value={outputTokens}
                onChange={e => setOutputTokens(e.target.value)}
              />
            </div>

            <div className="panel insight-panel">
              <div className="panel-heading">
                <div>
                  <h3>Lowest estimated cost</h3>
                  <p>Based on your entered token usage</p>
                </div>

                <Zap color="#18b99a" />
              </div>

              {providersLoading ? (
                <p>Loading provider data...</p>
              ) : providersError ? (
                <p>{providersError}</p>
              ) : modelComparisonValid && cheapestModel ? (
                <>
                  <div className="insight-icon">
                    <DollarSign size={25} />
                  </div>

                  <h2>{cheapestModel.model}</h2>

                  <p>Provider: {cheapestModel.name}</p>

                  <h2>${cheapestModel.totalCost.toFixed(6)}</h2>

                  <p>
                    Estimated total API cost for the selected token usage.
                  </p>
                </>
              ) : (
                <p>
                  Please enter valid non-negative whole-number token counts.
                </p>
              )}
            </div>

            <div className="panel models-panel">
              <div className="panel-heading">
                <div>
                  <h3>Compare AI models</h3>
                  <p>
                    Six providers · Illustrative reference pricing in USD
                  </p>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>MODEL</th>
                      <th>PROVIDER</th>
                      <th>INPUT / 1M</th>
                      <th>OUTPUT / 1M</th>
                      <th>SPEED</th>
                      <th>QUALITY</th>
                      <th>ESTIMATED COST</th>
                    </tr>
                  </thead>

                  <tbody>
                    {providersLoading ? (
                      <tr>
                        <td colSpan={7}>Loading providers...</td>
                      </tr>
                    ) : providersError ? (
                      <tr>
                        <td colSpan={7}>{providersError}</td>
                      </tr>
                    ) : providers.length === 0 ? (
                      <tr>
                        <td colSpan={7}>No providers available.</td>
                      </tr>
                    ) : (
                      modelCosts.map(model => (
                        <tr key={model.id}>
                          <td><strong>{model.model}</strong></td>
                          <td>{model.name}</td>
                          <td>${model.input_price.toFixed(2)}</td>
                          <td>${model.output_price.toFixed(2)}</td>

                          <td>
                            <span className="status-pill">
                              {model.speed}
                            </span>
                          </td>

                          <td>{model.quality}</td>

                          <td>
                            <strong>
                              {modelComparisonValid
                                ? `$${model.totalCost.toFixed(6)}`
                                : 'Invalid input'}
                            </strong>

                            {modelComparisonValid &&
                              cheapestModel?.id === model.id && (
                                <span className="status-pill">
                                  Cheapest
                                </span>
                              )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="disclaimer">
              Important: All model prices in this demo are illustrative
              placeholders, not verified live provider prices. Actual
              pricing varies by model, provider, region and API terms.
              Verify official pricing before making decisions.
            </p>
          </div>
        )}

        {/* SAVED REPORTS */}
        {activeTab === 'Saved Reports' && (
          <div className="page-content">

            <div className="page-heading">
              <div>
                <p className="eyebrow">YOUR WORKSPACE</p>
                <h1>Saved Reports</h1>
                <p className="subtitle">
                  View and manage your saved workload analysis reports.
                </p>
              </div>

              {savedReports.length > 0 && (
                <button
                  className="primary-button"
                  onClick={handleClearReports}
                >
                  <Trash2 size={17} />
                  Clear all
                </button>
              )}
            </div>

            {/* Report details */}
            {selectedReport && (
              <div className="panel analyzer-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Report details</h3>
                    <p>Full workload analysis information</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setSelectedReport(null)}
                  >
                    <X size={16} /> Close
                  </button>
                </div>

                <h2>{selectedReport.title}</h2>

                <p>
                  <strong>Workload:</strong> {selectedReport.workload}
                </p>

                <p>
                  <strong>Monthly input tokens:</strong>{' '}
                  {selectedReport.tokens.toLocaleString()}
                </p>

                <p>
                  <strong>Analysis status:</strong>{' '}
                  {selectedReport.analysisStatus}
                </p>

                <p>
                  <strong>Created:</strong> {selectedReport.createdAt}
                </p>

                <h3>Optimization recommendations</h3>

                <ul>
                  {selectedReport.recommendations.map(
                    (recommendation, index) => (
                      <li key={index}>{recommendation}</li>
                    )
                  )}
                </ul>
              </div>
            )}

            {/* Saved report list */}
            {reportsLoading && (
              <div className="panel empty-state">
                <Activity size={25} />
                <p>Loading reports from database...</p>
              </div>
            )}

            {reportsError && (
              <div className="result-box">
                <h3>Unable to load reports</h3>
                <p>{reportsError}</p>

                <button
                  className="primary-button"
                  onClick={fetchReports}
                >
                  Retry
                </button>
              </div>
            )}

            {!reportsLoading && !reportsError && savedReports.length === 0 && optimizationReports.length === 0 ? (
              <div className="panel empty-state">
                <FileText size={40} />

                <h3>No reports yet</h3>

                <p>
                  Analyze a workload and save the result to see your
                  reports here.
                </p>

                <button
                  className="primary-button"
                  onClick={() => navTo('Workload Analyzer')}
                >
                  Create your first report
                </button>
              </div>
            ) : (
              !reportsLoading &&
              !reportsError &&
              savedReports.length > 0 && (
                <div className="panel models-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Your saved reports</h3>
                      <p>
                        {savedReports.length}{' '}
                        {savedReports.length === 1 ? 'report' : 'reports'} saved
                      </p>
                    </div>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>REPORT</th>
                          <th>MONTHLY TOKENS</th>
                          <th>DATE CREATED</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>

                      <tbody>
                        {savedReports.map(report => (
                          <tr key={report.id}>
                            <td>
                              <strong>{report.title}</strong>
                            </td>

                            <td>
                              {report.tokens.toLocaleString()}
                            </td>

                            <td>
                              {new Date(report.createdAt).toLocaleString()}
                            </td>

                            <td>
                              <button
                                className="text-button"
                                onClick={() => setSelectedReport(report)}
                                title="View report"
                              >
                                <Eye size={17} />
                                View
                              </button>

                              <button
                                className="text-button"
                                onClick={() => handleDeleteReport(report.id)}
                                title="Delete report"
                              >
                                <Trash2 size={17} />
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            )}

            {/* Optimization report details */}
            {selectedOptimizationReport && (
              <div className="panel analyzer-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Optimization report details</h3>
                    <p>Saved model and cost comparison</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setSelectedOptimizationReport(null)}
                  >
                    <X size={16} /> Close
                  </button>
                </div>

                <h2>{selectedOptimizationReport.title}</h2>
                <p><strong>Recommended model:</strong> {selectedOptimizationReport.recommended_model}</p>
                <p><strong>Provider:</strong> {selectedOptimizationReport.recommended_provider}</p>
                <p><strong>Input tokens:</strong> {selectedOptimizationReport.input_tokens.toLocaleString()}</p>
                <p><strong>Output tokens:</strong> {selectedOptimizationReport.output_tokens.toLocaleString()}</p>
                <p><strong>Lowest estimated cost:</strong> ${selectedOptimizationReport.lowest_cost.toFixed(6)}</p>
                <p><strong>Highest estimated cost:</strong> ${selectedOptimizationReport.highest_cost.toFixed(6)}</p>
                <h3>Potential difference: ${selectedOptimizationReport.potential_savings.toFixed(6)}</h3>
                <p><strong>Created:</strong> {new Date(selectedOptimizationReport.created_at).toLocaleString()}</p>

                <h3>Model cost comparison</h3>
                <ul>
                  {selectedOptimizationReport.model_comparisons.map((model, index) => (
                    <li key={`${model.provider}-${model.model}-${index}`}>
                      {model.model} ({model.provider}): ${model.estimated_cost.toFixed(6)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Saved optimization reports */}
            {!reportsLoading && !reportsError && optimizationReports.length > 0 && (
              <div className="panel models-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Your saved optimization reports</h3>
                    <p>{optimizationReports.length} {optimizationReports.length === 1 ? 'report' : 'reports'} saved</p>
                  </div>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>REPORT</th>
                        <th>RECOMMENDED MODEL</th>
                        <th>LOWEST COST</th>
                        <th>DATE CREATED</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {optimizationReports.map(report => (
                        <tr key={`optimization-${report.id}`}>
                          <td><strong>{report.title}</strong></td>
                          <td>{report.recommended_model}</td>
                          <td>${report.lowest_cost.toFixed(6)}</td>
                          <td>{new Date(report.created_at).toLocaleString()}</td>
                          <td>
                            <button
                              className="text-button"
                              onClick={() => setSelectedOptimizationReport(report)}
                              title="View optimization report"
                            >
                              <Eye size={17} /> View
                            </button>
                            <button
                              className="text-button"
                              onClick={() => handleDeleteOptimizationReport(report.id)}
                              title="Delete optimization report"
                            >
                              <Trash2 size={17} /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === 'Settings' && (
          <div className="page-content">

            <div className="page-heading">
              <div>
                <p className="eyebrow">PREFERENCES</p>
                <h1>Settings</h1>
                <p className="subtitle">
                  Manage your Meterline workspace.
                </p>
              </div>
            </div>

            <div className="panel empty-state">
              <Settings size={40} />

              <h3>Workspace settings</h3>

              <p>
                Provider connections and account preferences will be configured here.
              </p>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

export default App
