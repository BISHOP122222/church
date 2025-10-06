import { useState } from 'react'

export default function LiveStream() {
  const [isLive, setIsLive] = useState(false)
  const [viewers, setViewers] = useState(1247)
  const [chatMessages, setChatMessages] = useState([
    { id: 1, user: 'John S.', message: 'Beautiful service today!', time: '2 min ago' },
    { id: 2, user: 'Sarah M.', message: 'Amen! 🙏', time: '1 min ago' },
    { id: 3, user: 'Mike D.', message: 'Great message from Pastor Johnson', time: '30 sec ago' },
  ])
  const [newMessage, setNewMessage] = useState('')

  const streamStats = {
    currentViewers: viewers,
    peakViewers: 1456,
    totalViews: 8920,
    chatMessages: chatMessages.length,
    streamDuration: '1:23:45'
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (newMessage.trim()) {
      setChatMessages([
        ...chatMessages,
        {
          id: chatMessages.length + 1,
          user: 'You',
          message: newMessage,
          time: 'Just now'
        }
      ])
      setNewMessage('')
    }
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Live Streaming</h1>
        <p className="text-gray-600">Broadcast services live and engage with your congregation online.</p>
      </div>

      {/* Stream Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Stream Status</p>
              <p className={`text-2xl font-bold ${isLive ? 'text-red-600' : 'text-gray-600'}`}>
                {isLive ? 'LIVE' : 'Offline'}
              </p>
            </div>
            <div className={`w-4 h-4 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}></div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Viewers</p>
              <p className="text-2xl font-bold text-blue-600">{streamStats.currentViewers.toLocaleString()}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Views</p>
              <p className="text-2xl font-bold text-green-600">{streamStats.totalViews.toLocaleString()}</p>
            </div>
            <div className="text-3xl">👁️</div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Duration</p>
              <p className="text-2xl font-bold text-purple-600">{streamStats.streamDuration}</p>
            </div>
            <div className="text-3xl">⏱️</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center mb-4">
              {isLive ? (
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">📺</div>
                  <p className="text-xl font-semibold">Live Stream Active</p>
                  <p className="text-gray-400">{viewers.toLocaleString()} watching</p>
                </div>
              ) : (
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">📹</div>
                  <p className="text-xl font-semibold">Stream Offline</p>
                  <p className="text-gray-400">Click "Go Live" to start broadcasting</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Sunday Service</h3>
                <p className="text-sm text-gray-600">Pastor Johnson - Walking in Faith</p>
              </div>
              <button
                onClick={() => setIsLive(!isLive)}
                className={`px-6 py-2 rounded-lg font-medium ${
                  isLive 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isLive ? 'End Stream' : 'Go Live'}
              </button>
            </div>
          </div>

          {/* Stream Controls */}
          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Stream Controls</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="btn-secondary">
                <span className="text-lg mr-2">🎥</span>
                Camera
              </button>
              <button className="btn-secondary">
                <span className="text-lg mr-2">🎤</span>
                Microphone
              </button>
              <button className="btn-secondary">
                <span className="text-lg mr-2">📊</span>
                Analytics
              </button>
              <button className="btn-secondary">
                <span className="text-lg mr-2">⚙️</span>
                Settings
              </button>
            </div>
          </div>
        </div>

        {/* Live Chat */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Live Chat</h3>
            <span className="text-sm text-gray-500">{chatMessages.length} messages</span>
          </div>
          
          <div className="h-96 overflow-y-auto mb-4 space-y-3">
            {chatMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-8">
                <div className="text-4xl mb-3">💬</div>
                <div className="text-sm font-medium text-gray-900 mb-1">No messages yet</div>
                <div className="text-xs text-gray-500 text-center">Be the first to start the conversation!</div>
              </div>
            ) : (
              chatMessages.map((message) => (
                <div key={message.id} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {message.user.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900">{message.user}</span>
                      <span className="text-xs text-gray-500">{message.time}</span>
                    </div>
                    <p className="text-sm text-gray-700">{message.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 input-field"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Stream Analytics */}
      <div className="card mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Stream Analytics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Viewer Engagement</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Average Watch Time</span>
                <span className="text-sm font-medium">23:45</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Chat Participation</span>
                <span className="text-sm font-medium">15%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Peak Concurrent</span>
                <span className="text-sm font-medium">{streamStats.peakViewers.toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Geographic Distribution</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Local</span>
                <span className="text-sm font-medium">65%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">National</span>
                <span className="text-sm font-medium">25%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">International</span>
                <span className="text-sm font-medium">10%</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Device Types</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Mobile</span>
                <span className="text-sm font-medium">45%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Desktop</span>
                <span className="text-sm font-medium">35%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Tablet</span>
                <span className="text-sm font-medium">20%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 