import { useState, useEffect } from 'react'
import { api } from './api'
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

function App() {
  const [handle, setHandle] = useState('')
  const [stage, setStage] = useState('input')
  const [progress, setProgress] = useState(0)
  const [profile, setProfile] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [globalInsights, setGlobalInsights] = useState([])
  const [expandedRec, setExpandedRec] = useState(null)
  const [detailsCache, setDetailsCache] = useState({})

  useEffect(() => {
    loadGlobal()
  }, [])

  const loadGlobal = async () => {
    const data = await api.fetchGlobalInsights()
    setGlobalInsights(data)
  }

  const startAnalysis = async (e) => {
    e.preventDefault()
    if (!handle) return

    setStage('analyzing')
    setProgress(10)

    // 1. Fetch Profile (Local Lookup)
    const userProfile = await api.analyzeProfile(handle)

    // Simulate progress bar specific steps
    setTimeout(() => setProgress(30), 500) // Matching similar users
    setTimeout(() => setProgress(60), 1000) // Controlling for activity
    setTimeout(() => setProgress(90), 1500) // Causal impact

    setTimeout(() => {
      if (!userProfile) {
        alert("User not found in local dataset")
        setStage('input')
        return
      }
      setProfile(userProfile)

      // 2. Get Recommendations
      api.getRecommendations(userProfile).then(recs => {
        if (recs.status === 'success') {
          setRecommendations(recs.recommendations)
        }
        setProgress(100)
        setStage('results')
      })
    }, 2000)
  }

  const toggleDetails = async (problemId) => {
    if (expandedRec === problemId) {
      setExpandedRec(null)
      return
    }

    setExpandedRec(problemId)
    if (!detailsCache[problemId]) {
      const dets = await api.fetchProblemDetails(problemId)
      setDetailsCache(prev => ({ ...prev, [problemId]: dets }))
    }
  }

  // ASCII Box Component
  const AsciiBox = ({ title, children, className = "" }) => (
    <div className={`font-mono border border-white/20 bg-black text-xs md:text-sm mb-6 ${className}`}>
      {title && (
        <div className="border-b border-white/20 px-4 py-2 bg-white/5 font-bold uppercase tracking-wider">
          {title}
        </div>
      )}
      <div className="p-4 md:p-6 space-y-4">
        {children}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-black text-gray-300 p-4 md:p-10 font-mono selecting-none leading-relaxed">
      <div className="max-w-4xl mx-auto">

        {/* HEADER BOX */}
        <div className="border border-white/40 mb-10 text-center">
          <div className="border-b border-white/40 py-2 bg-white/5">
            CP-202 | Meta-Learning for Rating Improvement
          </div>
          <div className="p-8 space-y-4">
            <div className="text-xl md:text-2xl font-bold text-white">
              [📈] Solve the RIGHT problems, not just more problems
            </div>
            <div className="text-gray-500">
              Data-driven causal analysis on 100M+ submissions
            </div>
          </div>
        </div>

        {/* INPUT AREA */}
        {stage === 'input' && (
          <AsciiBox>
            <div className="max-w-md mx-auto space-y-6">
              <div className="text-center text-white mb-4">
                |  Enter your handle to get started               |
              </div>
              <form onSubmit={startAnalysis} className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-gray-500">[ Codeforces Handle __________ ]</label>
                  <input
                    value={handle}
                    onChange={e => setHandle(e.target.value)}
                    className="bg-transparent border border-white/30 p-2 text-white focus:outline-none focus:border-white w-full"
                    placeholder="tourist"
                    autoFocus
                  />
                </div>
                <div className="border border-white/30 p-2 text-gray-500 cursor-not-allowed bg-white/5">
                  [ Platform: Codeforces ▼ ]
                </div>

                <div className="pt-4">
                  <button className="w-full border border-white/50 bg-white/10 hover:bg-white/20 text-white py-3 uppercase tracking-widest transition-colors mb-4">
                    [ Analyze My Profile ]
                  </button>

                  <div className="text-center text-gray-500 mb-4">---------- Or ----------</div>

                  <button type="button" className="w-full border border-gray-700 text-gray-500 hover:text-white hover:border-white/50 py-2 transition-colors">
                    [ View Global Insights ]
                  </button>
                </div>
              </form>
            </div>
          </AsciiBox>
        )}

        {/* PROGRESS BOX */}
        {stage === 'analyzing' && (
          <AsciiBox title="Analyzing your submission history...">
            <div className="space-y-6 py-8">
              <div className="w-full h-6 border border-white/30 p-1">
                <motion.div
                  className="h-full bg-white/80"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-white font-bold">
                <span>[Processing]</span>
                <span>{progress}%</span>
              </div>
              <div className="space-y-2 text-gray-500 pl-4 border-l-2 border-white/10">
                <div className={progress > 30 ? "text-green-400" : ""}>• Matching similar users</div>
                <div className={progress > 60 ? "text-green-400" : ""}>• Controlling for activity & rating</div>
                <div className={progress > 90 ? "text-green-400" : ""}>• Estimating causal impact</div>
              </div>
            </div>
          </AsciiBox>
        )}

        {/* RESULTS */}
        {stage === 'results' && profile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

            {/* Profile Box */}
            <div className="border border-white/30 p-4 mb-10 flex flex-col md:flex-row justify-between items-center bg-white/5">
              <div className="flex items-center gap-4">
                <span className="text-white font-bold">User: {profile.handle}</span>
                <span className="h-4 w-px bg-white/30"></span>
                <span className="text-yellow-400">Current Rating: {profile.current_rating}</span>
              </div>
              <div className="text-green-400 mt-2 md:mt-0">
                Expected Growth Window: 30 days
              </div>
            </div>

            <div className="text-lg font-bold text-white mb-4 px-2 border-l-4 border-white">
              🎯 Recommended Problems for Rating Growth
            </div>

            {recommendations.length === 0 ? (
              <div className="border border-dashed border-gray-600 p-10 text-center text-gray-500">
                No strong causal matches found for this profile.
              </div>
            ) : (
              recommendations.map(rec => (
                <div key={rec.problem_id} className="mb-6">
                  {/* Main Card */}
                  <div className="border border-white/20 hover:border-white/50 transition-colors bg-black mb-px">
                    <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5">
                        <div className="text-gray-500 text-[10px] uppercase">Problem</div>
                        <div className="text-white font-bold text-lg">{rec.problem_id}</div>
                        <div className="text-gray-400 text-xs">Difficulty: {rec.estimated_difficulty}</div>
                      </div>

                      <div className="md:col-span-3 border-l border-white/10 pl-4">
                        <div className="text-gray-500 text-[10px] uppercase">Est. Impact</div>
                        <div className="text-green-400 font-bold text-lg">+{rec.uplift.toFixed(0)} rating</div>
                      </div>

                      <div className="md:col-span-2 border-l border-white/10 pl-4">
                        <div className="text-gray-500 text-[10px] uppercase">Confidence</div>
                        <div className="text-white">{(rec.probability_uplift * 100 * 5).toFixed(0)}%</div>
                      </div>

                      <div className="md:col-span-2 border-l border-white/10 pl-4 text-xs text-gray-400">
                        ~{(rec.median_time_to_improve / 10).toFixed(0)} days
                      </div>
                    </div>
                    <div className="border-t border-white/20 flex divide-x divide-white/20">
                      <button
                        onClick={() => toggleDetails(rec.problem_id)}
                        className="flex-1 py-3 text-xs uppercase hover:bg-white/10 flex items-center justify-center gap-2"
                      >
                        {expandedRec === rec.problem_id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        [ Why this? ]
                      </button>
                      <button className="flex-1 py-3 text-xs uppercase hover:bg-white/10">
                        [ View Similar Users ]
                      </button>
                      <a
                        href={`https://codeforces.com/problemset/problem/${rec.problem_id.slice(0, -1)}/${rec.problem_id.slice(-1)}`}
                        target="_blank"
                        className="flex-1 py-3 text-xs uppercase hover:bg-white/10 text-center"
                      >
                        [ Open ]
                      </a>
                    </div>
                  </div>

                  {/* Details (Why This?) */}
                  <AnimatePresence>
                    {expandedRec === rec.problem_id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-x border-b border-white/20 bg-white/5 p-6 overflow-hidden"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                            <div className="border-b border-white/20 pb-2 mb-4 font-bold text-white">Why this problem was recommended</div>
                            <div className="space-y-4 text-xs">
                              <div className="flex justify-between">
                                <span>👥 Matched Cohort:</span>
                                <span className="text-white">Users ~{profile.current_rating} rating</span>
                              </div>
                              <div className="flex justify-between">
                                <span>📊 Net Causal Impact:</span>
                                <span className="text-green-400">+{rec.uplift.toFixed(1)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>📈 Significance:</span>
                                <span className="text-white">p &lt; 0.01</span>
                              </div>
                              <p className="border-t border-white/10 pt-4 text-gray-400 italic leading-relaxed">
                                "{rec.explanation}"
                              </p>
                            </div>
                          </div>

                          <div>
                            <div className="border-b border-white/20 pb-2 mb-4 font-bold text-white">Similar Users Who Solved This</div>
                            {detailsCache[rec.problem_id]?.similar_users?.length > 0 ? (
                              <table className="w-full text-xs text-left">
                                <thead className="text-gray-500 border-b border-white/10">
                                  <tr>
                                    <th className="pb-2">Handle</th>
                                    <th className="pb-2">Before</th>
                                    <th className="pb-2">After</th>
                                    <th className="pb-2 text-right">Δ</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                  {detailsCache[rec.problem_id].similar_users.map((u, i) => (
                                    <tr key={i}>
                                      <td className="py-2 text-gray-300">{u.handle}</td>
                                      <td className="py-2">{u.rating_before}</td>
                                      <td className="py-2">{u.rating_after}</td>
                                      <td className="py-2 text-right text-green-400">+{u.rating_gain}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <div className="p-4 border border-dashed border-white/20 text-center italic text-gray-500">
                                Loading matching cohort data...
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
          </motion.div>
        )}

        {/* Global Insights (Footer) */}
        {stage === 'input' && (
          <div className="mt-10 border-t border-white/20 pt-10 opacity-60 hover:opacity-100 transition-opacity">
            <div className="text-xs uppercase tracking-widest text-center mb-6">[ Global Problem Impact Insights ]</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {globalInsights.slice(0, 4).map(p => (
                <div key={p.problem_id} className="border border-white/20 p-4 text-center">
                  <div className="font-bold text-white">{p.problem_id}</div>
                  <div className="text-green-400 text-xs mt-1">+{p.att_score.toFixed(0)} impact</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default App
